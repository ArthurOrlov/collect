create table if not exists public.collection_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  collection_id uuid not null references public.collections(id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (user_id, collection_id)
);

alter table public.collection_favorites enable row level security;
revoke all on public.collection_favorites from public, anon, authenticated;

create or replace function public.get_collection_favorites()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', c.id, 'user_id', c.user_id, 'title', c.title, 'description', c.description,
    'image_url', c.image_url, 'tags', c.tags, 'created_at', c.created_at, 'is_public', c.is_public
  ) order by f.saved_at desc, c.id), '[]'::jsonb)
  from public.collection_favorites f
  join public.collections c on c.id = f.collection_id
  where f.user_id = (select auth.uid()) and c.is_public and c.user_id <> f.user_id;
$$;

create or replace function public.set_collection_favorite(target_id uuid, desired boolean)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  viewer uuid := auth.uid();
begin
  if viewer is null or desired is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if desired then
    if not exists (select 1 from public.collections
                   where id = target_id and is_public and user_id <> viewer) then
      raise exception 'Collection unavailable' using errcode = '42501';
    end if;
    insert into public.collection_favorites (user_id, collection_id)
    values (viewer, target_id) on conflict do nothing;
  else
    delete from public.collection_favorites where user_id = viewer and collection_id = target_id;
  end if;
  return jsonb_build_object('saved', desired);
end;
$$;

revoke all on function public.get_collection_favorites() from public, anon;
revoke all on function public.set_collection_favorite(uuid, boolean) from public, anon;
grant execute on function public.get_collection_favorites() to authenticated;
grant execute on function public.set_collection_favorite(uuid, boolean) to authenticated;
