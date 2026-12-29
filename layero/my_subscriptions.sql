-- Apply after collector_features.sql.
create or replace function public.my_subscriptions()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', p.id, 'username', p.username,
    'name', case when 'name' = any(p.public_fields) then p.name end,
    'avatar', case when 'avatar_file' = any(p.public_fields) then p.avatar_file end
  ) order by p.username, p.id), '[]'::jsonb)
  from public.collector_follows f join public.profiles p on p.id=f.followed
  where f.follower=auth.uid();
$$;
revoke all on function public.my_subscriptions() from public, anon;
grant execute on function public.my_subscriptions() to authenticated;
