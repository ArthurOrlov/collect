create table if not exists public.collection_likes (
  collection_id uuid not null references public.collections(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (collection_id, user_id)
);

alter table public.collection_likes enable row level security;
revoke all on public.collection_likes from public, anon, authenticated;

-- Return counts and the caller's own selection without exposing voter IDs.
create or replace function public.get_collection_likes(ids jsonb)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_object_agg(s.id, jsonb_build_object('count', s.total, 'liked', s.liked)), '{}'::jsonb)
  from (
    select c.id, count(l.user_id) as total,
      coalesce(bool_or(l.user_id = (select auth.uid())), false) as liked
    from public.collections c
    left join public.collection_likes l on l.collection_id = c.id
    where c.is_public and c.id in (select value::uuid from jsonb_array_elements_text(ids))
    group by c.id
  ) s;
$$;

create or replace function public.set_collection_like(target_id uuid, desired boolean)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  viewer uuid := auth.uid();
begin
  if viewer is null or desired is null or not exists (
    select 1 from public.collections
    where id = target_id and is_public and user_id <> viewer
  ) then
    raise exception 'Collection unavailable' using errcode = '42501';
  end if;
  if desired then
    insert into public.collection_likes (collection_id, user_id)
    values (target_id, viewer) on conflict do nothing;
  else
    delete from public.collection_likes where collection_id = target_id and user_id = viewer;
  end if;
  return public.get_collection_likes(jsonb_build_array(target_id));
end;
$$;

revoke all on function public.get_collection_likes(jsonb) from public;
revoke all on function public.set_collection_like(uuid, boolean) from public, anon;
grant execute on function public.get_collection_likes(jsonb) to anon, authenticated;
grant execute on function public.set_collection_like(uuid, boolean) to authenticated;
