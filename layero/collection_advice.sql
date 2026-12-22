create table if not exists public.collection_advice (
  collection_id uuid primary key references public.collections(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  advice text not null,
  source_version text not null,
  generated_at timestamptz not null default now()
);
alter table public.collection_advice enable row level security;
revoke all on public.collection_advice from public, anon, authenticated;

create or replace function public.get_collection_advice(target_id uuid, include_source boolean)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  source_data jsonb;
  saved public.collection_advice;
  version text;
begin
  select jsonb_build_object('title', c.title, 'description', c.description,
    'items', coalesce((select jsonb_agg(jsonb_build_object('title', i.title, 'description', i.description) order by i.id)
      from public.items i where i.collection_id = c.id), '[]'::jsonb))
  into source_data from public.collections c where c.id = target_id and c.user_id = auth.uid();
  if not found then raise exception 'Owner required' using errcode = '42501'; end if;
  version := md5(source_data::text);
  select * into saved from public.collection_advice where collection_id = target_id and owner_id = auth.uid();
  return jsonb_build_object('advice', saved.advice, 'generated_at', saved.generated_at,
    'stale', saved.source_version is not null and saved.source_version <> version,
    'version', version, 'source', case when include_source then source_data end);
end;
$$;

create or replace function public.save_collection_advice(target_id uuid, source_version text, result_text text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  current_version text;
  saved_at timestamptz;
begin
  current_version := public.get_collection_advice(target_id, false)->>'version';
  if source_version is distinct from current_version then return jsonb_build_object('stale', true); end if;
  if coalesce(length(btrim(result_text)), 0) not between 1 and 20000 then
    raise exception 'Invalid advice' using errcode = '22023';
  end if;
  insert into public.collection_advice (collection_id, owner_id, advice, source_version)
  values (target_id, auth.uid(), result_text, current_version)
  on conflict (collection_id) do update set owner_id = excluded.owner_id, advice = excluded.advice,
    source_version = excluded.source_version, generated_at = excluded.generated_at
  returning generated_at into saved_at;
  return jsonb_build_object('generated_at', saved_at, 'stale', false);
end;
$$;
revoke all on function public.get_collection_advice(uuid, boolean) from public, anon;
revoke all on function public.save_collection_advice(uuid, text, text) from public, anon;
grant execute on function public.get_collection_advice(uuid, boolean) to authenticated;
grant execute on function public.save_collection_advice(uuid, text, text) to authenticated;
