-- Assign access separately using a verified auth.users.id, never a profile field.
create table if not exists public.user_directory_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.user_directory_admins enable row level security;
revoke all on public.user_directory_admins from public, anon, authenticated;

create or replace function public.can_view_users()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.user_directory_admins where user_id = auth.uid());
$$;
revoke all on function public.can_view_users() from public, anon;
grant execute on function public.can_view_users() to authenticated;

create or replace function public.admin_list_users(page_number integer, search_text text)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  term text := lower(btrim(coalesce(search_text, '')));
  result jsonb;
begin
  if not public.can_view_users() then
    raise exception 'Administrator required' using errcode = '42501';
  end if;
  if page_number is null or page_number not between 1 and 1000000 or length(term) > 160 then
    raise exception 'Invalid query' using errcode = '22023';
  end if;
  with matches as (
    select u.id, u.email, u.phone, u.created_at, u.last_sign_in_at, p.name,
      u.email_confirmed_at is not null as confirmed, coalesce(u.banned_until > now(), false) as blocked
    from auth.users u left join public.profiles p on p.id = u.id
    where term = '' or strpos(lower(concat_ws(' ', u.email, p.name, u.phone, u.id)), term) > 0
  ), batch as (
    select m.*, array(select distinct i.provider from auth.identities i where i.user_id = m.id order by i.provider) as providers
    from matches m order by m.created_at desc, m.id limit 25 offset (page_number - 1) * 25
  )
  select jsonb_build_object('total', (select count(*) from matches), 'users',
    coalesce(jsonb_agg(b order by b.created_at desc, b.id), '[]'::jsonb)) into result from batch b;
  return result;
end;
$$;
revoke all on function public.admin_list_users(integer, text) from public, anon;
grant execute on function public.admin_list_users(integer, text) to authenticated;
