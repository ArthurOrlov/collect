alter table public.profiles
  add column if not exists avatar_file text,
  add column if not exists public_fields text[] not null default '{}';

alter table public.profiles enable row level security;
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

create or replace function public.create_lil_collect_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.create_lil_collect_profile() from public, anon, authenticated;
create or replace trigger create_lil_collect_profile
  after insert on auth.users
  for each row execute function public.create_lil_collect_profile();

insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

create or replace function public.get_public_profile(uid uuid)
returns json
language sql
security definer
set search_path = ''
stable
as $$
  select json_build_object(
    'avatar_file', case when 'avatar_file' = any(public_fields) then avatar_file end,
    'name',    case when 'name'    = any(public_fields) then name    end,
    'phone',   case when 'phone'   = any(public_fields) then phone   end,
    'email',   case when 'email'   = any(public_fields) then email   end,
    'website', case when 'website' = any(public_fields) then website end,
    'about',   case when 'about'   = any(public_fields) then about   end
  )
  from public.profiles
  where id = uid;
$$;

revoke all on function public.get_public_profile(uuid) from public;
grant execute on function public.get_public_profile(uuid) to anon, authenticated;
