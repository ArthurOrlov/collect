alter table public.profiles
  add column if not exists public_fields text[] not null default '{}';

create or replace function public.get_public_profile(uid uuid)
returns json
language sql
security definer
set search_path = public
stable
as $$
  select json_build_object(
    'name',    case when 'name'    = any(public_fields) then name    end,
    'phone',   case when 'phone'   = any(public_fields) then phone   end,
    'email',   case when 'email'   = any(public_fields) then email   end,
    'website', case when 'website' = any(public_fields) then website end,
    'about',   case when 'about'   = any(public_fields) then about   end
  )
  from public.profiles
  where id = uid;
$$;

grant execute on function public.get_public_profile(uuid) to anon, authenticated;

drop policy if exists "owners update own collections" on public.collections;
create policy "owners update own collections"
  on public.collections for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
