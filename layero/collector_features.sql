-- Apply after profile_public_fields, collection_likes and news_editor.
alter table public.items
  add column if not exists extra_images text[] not null default '{}' check (cardinality(extra_images) <= 9),
  add column if not exists labels text[] not null default '{}'
    check (labels <@ array['Есть дубль','Ищу','Готов обменять']::text[]);
alter table public.collections add column if not exists item_order uuid[] not null default '{}';
alter table public.profiles
  add column if not exists username text check (username ~ '^[a-z0-9_]{3,30}$'),
  add column if not exists cover_url text check (cover_url ~ '^https://'),
  add column if not exists pinned_collection_id uuid references public.collections(id) on delete set null;
create unique index if not exists profile_username_unique on public.profiles(username);
grant select (username,cover_url,pinned_collection_id), update (username,cover_url,pinned_collection_id) on public.profiles to authenticated;

create table if not exists public.collector_follows (
  follower uuid not null references public.profiles(id) on delete cascade,
  followed uuid not null references public.profiles(id) on delete cascade,
  primary key (follower,followed),
  check (follower <> followed)
);
create index if not exists collector_follows_target on public.collector_follows(followed);
alter table public.collector_follows enable row level security;
revoke all on public.collector_follows from public, anon, authenticated;

create or replace function public.collector_summary(target_id uuid, handle text)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'id', p.id, 'username', p.username, 'cover_url', p.cover_url,
    'pinned_collection_id', (select c.id from public.collections c where c.id=p.pinned_collection_id and c.user_id=p.id and c.is_public),
    'followers', (select count(*) from public.collector_follows where followed=p.id),
    'following', (select count(*) from public.collector_follows where follower=p.id),
    'subscribed', exists(select 1 from public.collector_follows where follower=auth.uid() and followed=p.id),
    'items', (select count(*) from public.items i join public.collections c on c.id=i.collection_id where c.user_id=p.id and c.is_public),
    'likes', (select count(*) from public.collection_likes l join public.collections c on c.id=l.collection_id where c.user_id=p.id and c.is_public)
  ) from public.profiles p where p.id=target_id or (target_id is null and p.username=lower(handle));
$$;
revoke all on function public.collector_summary(uuid,text) from public;
grant execute on function public.collector_summary(uuid,text) to anon,authenticated;

create or replace function public.set_collector_follow(target_id uuid, desired boolean)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare viewer uuid := auth.uid();
begin
  if viewer is null or viewer=target_id or desired is null then
    raise exception 'Invalid subscription' using errcode='42501';
  end if;
  if desired then
    insert into public.collector_follows(follower, followed) values(viewer,target_id) on conflict do nothing;
  else
    delete from public.collector_follows where follower=viewer and followed=target_id;
  end if;
  return public.collector_summary(target_id,null);
end;
$$;
revoke all on function public.set_collector_follow(uuid,boolean) from public,anon;
grant execute on function public.set_collector_follow(uuid,boolean) to authenticated;
