-- Apply after profile_public_fields.sql, collector_features.sql and admin_users.sql.
create table if not exists public.chat_settings (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false
);
insert into public.chat_settings default values on conflict do nothing;

create table if not exists public.chat_messages (
  id bigint generated always as identity primary key,
  sender uuid not null references public.profiles(id) on delete cascade,
  recipient uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000 and body ~ '[^[:space:]]'),
  sent_at timestamptz not null default now(),
  seen boolean not null default false,
  check (sender <> recipient)
);
create index if not exists chat_outgoing on public.chat_messages(sender,recipient,id desc);
create index if not exists chat_incoming on public.chat_messages(recipient,sender,id desc);
create index if not exists chat_unread on public.chat_messages(recipient) where not seen;
create index if not exists chat_recent on public.chat_messages(sender,sent_at);
create table if not exists public.chat_blocks (
  owner_id uuid not null references public.profiles(id) on delete cascade,
  peer_id uuid not null references public.profiles(id) on delete cascade,
  primary key (owner_id,peer_id), check (owner_id <> peer_id)
);
create table if not exists public.chat_reports (
  message_id bigint primary key references public.chat_messages(id) on delete cascade,
  reason text not null check (char_length(reason) between 1 and 500 and reason ~ '[^[:space:]]'),
  reported_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewer uuid references public.profiles(id) on delete set null
);
create table if not exists public.chat_suspensions (
  user_id uuid primary key references public.profiles(id) on delete cascade
);

alter table public.chat_settings enable row level security;
alter table public.chat_messages enable row level security;
alter table public.chat_blocks enable row level security;
alter table public.chat_reports enable row level security;
alter table public.chat_suspensions enable row level security;
revoke all on public.chat_settings,public.chat_messages,public.chat_blocks,public.chat_reports,public.chat_suspensions
  from public,anon,authenticated;

-- Only the signed-in user can act. Never accept a sender or a reporter from the client.
create or replace function public.chat_api(operation text, payload jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  viewer uuid := auth.uid();
  peer uuid := (payload->>'peer')::uuid;
  mid bigint := (payload->>'message')::bigint;
  older bigint := (payload->>'before')::bigint;
  active boolean := coalesce((select enabled from public.chat_settings where singleton),false);
  blocked boolean;
  unavailable boolean;
  result jsonb;
  contact jsonb;
begin
  if viewer is null then raise insufficient_privilege; end if;
  if operation='status' then
    return jsonb_build_object('enabled',active,'unread',active and exists(
      select 1 from public.chat_messages where recipient=viewer and not seen));
  end if;

  if operation in ('reports','resolve','suspend','restore') then
    if not public.can_view_users() then raise insufficient_privilege; end if;
    if operation='reports' then
      select coalesce(jsonb_agg(r),'[]') into result from (
        select m.id, m.sender, m.recipient, m.body, m.sent_at, t.reason, t.reported_at, t.reviewed_at,
          exists(select 1 from public.chat_suspensions where user_id=m.sender) as suspended
        from public.chat_reports t join public.chat_messages m on m.id=t.message_id
        order by t.reviewed_at nulls first, t.reported_at desc, m.id desc
        limit 25 offset greatest(0,(payload->>'offset')::integer)
      ) r;
      return jsonb_build_object('reports',result);
    end if;
    select m.sender into strict peer from public.chat_reports r join public.chat_messages m on m.id=r.message_id where r.message_id=mid;
    if operation='suspend' then
      insert into public.chat_suspensions(user_id) values(peer) on conflict do nothing;
    elsif operation='restore' then
      delete from public.chat_suspensions where user_id=peer;
    end if;
    update public.chat_reports set reviewed_at=now(),reviewer=viewer where message_id=mid;
    return jsonb_build_object('ok',true);
  end if;

  if not active then return jsonb_build_object('error','disabled'); end if;
  if operation='dialogs' then
    with mine as (
      select case when sender=viewer then recipient else sender end as partner,
        id, body, sent_at, recipient=viewer and not seen as unread
      from public.chat_messages where viewer in (sender,recipient)
    ), latest as (
      select distinct on (partner) partner, id, body, sent_at,
        bool_or(unread) over (partition by partner) as unread
      from mine order by partner,id desc
    )
    select coalesce(jsonb_agg(jsonb_build_object(
      'id',partner,'name',public.get_public_profile(partner)->>'name','username',p.username,
      'preview',left(l.body,100),'sent_at',l.sent_at,'unread',l.unread
    ) order by l.id desc),'[]') into result from latest l join public.profiles p on p.id=partner;
    return jsonb_build_object('dialogs',result);
  end if;

  if peer is null or peer=viewer then raise invalid_parameter_value; end if;
  select jsonb_build_object('id',p.id,'username',p.username,'name',public.get_public_profile(p.id)->>'name')
    into contact from public.profiles p where p.id=peer;
  if contact is null then return jsonb_build_object('error','missing'); end if;

  if operation in ('block','unblock','send') then
    perform pg_advisory_xact_lock(hashtext(least(viewer,peer)::text),hashtext(greatest(viewer,peer)::text));
  end if;
  if operation='block' then
    insert into public.chat_blocks values(viewer,peer) on conflict do nothing;
    update public.chat_messages set seen=true where sender=peer and recipient=viewer and not seen;
  elsif operation='unblock' then
    delete from public.chat_blocks where owner_id=viewer and peer_id=peer;
  end if;
  blocked := exists(select 1 from public.chat_blocks where owner_id=viewer and peer_id=peer);
  unavailable := blocked or exists(select 1 from public.chat_blocks where owner_id=peer and peer_id=viewer)
    or exists(select 1 from public.chat_suspensions where user_id in (peer,viewer));

  if operation='send' then
    if unavailable then return jsonb_build_object('error','blocked'); end if;
    perform pg_advisory_xact_lock(hashtext(viewer::text)::bigint);
    if (select count(*) from public.chat_messages where sender=viewer and sent_at>now()-interval '1 minute')>=20 then
      return jsonb_build_object('error','limit');
    end if;
    insert into public.chat_messages(sender,recipient,body) values(viewer,peer,btrim(payload->>'body'));
  elsif operation='read' then
    update public.chat_messages set seen=true where sender=peer and recipient=viewer and id<=mid and not seen;
  elsif operation='report' then
    if not exists(select 1 from public.chat_messages where sender=peer and recipient=viewer and id=mid)
      then raise insufficient_privilege; end if;
    insert into public.chat_reports(message_id,reason) values(mid,btrim(payload->>'reason')) on conflict do nothing;
  elsif operation='history' then
    select coalesce(jsonb_agg(row_data order by row_data.id),'[]') into result from (
      select m.id, m.body, m.sent_at, m.sender=viewer as mine,
        m.recipient=viewer and not m.seen as unread,
        m.recipient=viewer and exists(select 1 from public.chat_reports where message_id=m.id) as reported
      from public.chat_messages m
      where ((m.sender=viewer and m.recipient=peer) or (m.sender=peer and m.recipient=viewer))
        and (older is null or m.id<older)
      order by m.id desc limit 50
    ) row_data;
    return jsonb_build_object('contact',contact,'messages',result,'blocked',blocked,'unavailable',unavailable);
  elsif operation not in ('block','unblock') then
    raise invalid_parameter_value;
  end if;
  return jsonb_build_object('ok',true);
end;
$$;
revoke all on function public.chat_api(text,jsonb) from public,anon;
grant execute on function public.chat_api(text,jsonb) to authenticated;
