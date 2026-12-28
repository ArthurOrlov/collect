alter table public.profiles
  add column if not exists interests text[] not null default '{}'
  check (cardinality(interests) <= 10);

grant select (interests), update (interests) on public.profiles to authenticated;
