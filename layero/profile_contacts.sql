-- Apply after profile_public_fields.sql. Existing phone numbers are never copied to messengers.
alter table public.profiles
  add column if not exists telegram text check (length(telegram) <= 33),
  add column if not exists whatsapp text check (length(whatsapp) <= 24),
  add column if not exists max_url text check (length(max_url) <= 512);

grant select (telegram, whatsapp, max_url), update (telegram, whatsapp, max_url)
  on public.profiles to authenticated;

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
    'telegram', case when 'telegram' = any(public_fields) then telegram end,
    'whatsapp', case when 'whatsapp' = any(public_fields) then whatsapp end,
    'max_url', case when 'max_url' = any(public_fields) then max_url end,
    'email',   case when 'email'   = any(public_fields) then email   end,
    'website', case when 'website' = any(public_fields) then website end,
    'about',   case when 'about'   = any(public_fields) then about   end
  )
  from public.profiles
  where id = uid;
$$;

revoke all on function public.get_public_profile(uuid) from public;
grant execute on function public.get_public_profile(uuid) to anon, authenticated;
