-- Assign editors separately by verified auth.users.id. No role data lives in editable profiles.
create table if not exists public.news_editors (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.news_editors enable row level security;
revoke all on public.news_editors from public, anon, authenticated;

create or replace function public.can_edit_news()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.news_editors where user_id = auth.uid());
$$;
revoke all on function public.can_edit_news() from public, anon;
grant execute on function public.can_edit_news() to authenticated;

alter table public.news enable row level security;
alter table public.news add column if not exists draft_publish_at timestamptz;
drop policy if exists "News are viewable by everyone" on public.news;
create policy "News are viewable by everyone" on public.news for select
  using (published and created_at <= now());
revoke insert, update, delete on public.news from public, anon, authenticated;
drop policy if exists news_editor_read on public.news;
create policy news_editor_read on public.news for select to authenticated
  using ((select public.can_edit_news()));

alter table public.news add column if not exists extra_images text[] not null default '{}'
  check (cardinality(extra_images) <= 9);

create or replace function public.save_news(article jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  target uuid;
  headline text := btrim(article->>'title');
  summary text := nullif(btrim(article->>'excerpt'), '');
  story text := nullif(btrim(article->>'content'), '');
  cover text := nullif(article->>'image_url', '');
  photos text[];
  publish boolean;
  publication timestamptz;
begin
  if not public.can_edit_news() then
    raise exception 'News editor required' using errcode = '42501';
  end if;
  if jsonb_typeof(article->'published') is distinct from 'boolean' or
     coalesce(headline, '') !~ '[^[:space:]]' or length(headline) > 160 or
     length(summary) > 400 or length(story) > 50000 or
     (cover is not null and cover !~ '^https://') then
    raise exception 'Invalid news fields' using errcode = '22023';
  end if;
  if article ? 'extra_images' then
    photos := array(select jsonb_array_elements_text(article->'extra_images'));
    if (cardinality(photos)>0 and cover is null) or
       exists(select 1 from unnest(photos) url where url is null or url !~ '^https://') then
      raise exception 'Invalid news photos' using errcode='22023';
    end if;
  end if;
  target := (article->>'id')::uuid;
  publish := (article->>'published')::boolean;
  publication := (article->>'publish_at')::timestamptz;
  if publication is not null and not isfinite(publication) then
    raise exception 'Invalid publication date' using errcode = '22023';
  end if;
  if publish and coalesce(story, '') !~ '[^[:space:]]' then
    raise exception 'Published news requires content' using errcode = '22023';
  end if;
  if target is null then
    insert into public.news (title, excerpt, content, image_url, extra_images, published, created_at, draft_publish_at)
    values (headline, summary, story, cover, coalesce(photos, '{}'), publish,
      case when publish then coalesce(publication, now()) else now() end,
      case when not publish then publication end) returning id into target;
  else
    update public.news set title = headline, excerpt = summary, content = story,
      image_url = cover, extra_images = coalesce(photos, extra_images), published = publish,
      draft_publish_at = case when not publish then publication end,
      created_at = case when not publish then created_at
        when publication is not null then publication
        when published is not true or article ? 'publish_at' then now() else created_at end
    where id = target;
    if not found then raise exception 'News not found' using errcode = 'P0002'; end if;
  end if;
  return jsonb_build_object('id', target, 'published', publish);
end;
$$;
revoke all on function public.save_news(jsonb) from public, anon;
grant execute on function public.save_news(jsonb) to authenticated;
