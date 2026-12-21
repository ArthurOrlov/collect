drop policy if exists "owners update own collections" on public.collections;
create policy "owners update own collections"
  on public.collections for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
