drop policy if exists "owners delete own collections" on public.collections;
create policy "owners delete own collections"
  on public.collections for delete
  using (auth.uid() = user_id);

drop policy if exists "owners delete own items" on public.items;
create policy "owners delete own items"
  on public.items for delete
  using (
    exists (
      select 1 from public.collections c
      where c.id = items.collection_id and c.user_id = auth.uid()
    )
  );
