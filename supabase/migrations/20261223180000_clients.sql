-- Contact details are kept only here, so that all visits of a client can be found together.
create table public.clients (
    id bigint generated always as identity primary key,
    account_id uuid unique references auth.users (id) on delete set null,
    name text check (char_length(name) between 1 and 100),
    phone text check (char_length(phone) between 1 and 30),
    email text check (char_length(email) between 3 and 320)
);

alter table public.clients enable row level security;

grant select, insert, update (account_id, name, phone, email) on public.clients to service_role;

alter table public.visits rename column client_id to account_id;
alter table public.visits add column client_id bigint;

-- Visits with the same email share a client, who gets the newest details.
update public.visits
set client_id = sources.entry_id
from (
    select
        visits.entry_id as visit,
        first_value(visits.entry_id) over (
            partition by coalesce(
                lower(visits.email),
                (select lower(users.email) from auth.users where users.id = visits.account_id),
                visits.entry_id::text
            )
            order by visits.requested_at desc, visits.entry_id desc
        ) as entry_id
    from public.visits
) as sources
where visits.entry_id = sources.visit;

insert into public.clients (id, account_id, name, phone, email)
overriding system value
select
    visits.entry_id,
    (
        select same_client.account_id
        from public.visits as same_client
        where same_client.client_id = visits.client_id and same_client.account_id is not null
        limit 1
    ),
    visits.name,
    visits.phone,
    visits.email
from public.visits
where visits.client_id = visits.entry_id;

select setval(
    pg_get_serial_sequence('public.clients', 'id'),
    (select coalesce(max(clients.id), 0) + 1 from public.clients),
    false
);

alter table public.visits
    alter column client_id set not null,
    add foreign key (client_id) references public.clients (id),
    add unique (client_id, request_key),
    drop column account_id,
    drop column name,
    drop column phone,
    drop column email,
    drop column minutes;

create function public.find_clients(client_phone text, client_email text)
returns table (id bigint, name text, phone text, email text, has_confirmed_email boolean)
language sql
stable
set search_path = ''
as $$
    select clients.id, clients.name, clients.phone, clients.email, clients.account_id is not null
    from public.clients
    where clients.name is not null
        and (
            lower(clients.email) = lower(client_email)
            -- The last digits are the same with and without a country code.
            or right(regexp_replace(clients.phone, '\D', '', 'g'), 9)
                = right(regexp_replace(client_phone, '\D', '', 'g'), 9)
        )
    order by clients.id desc
    limit 5;
$$;

grant execute on function public.find_clients to service_role;

create or replace function public.entries_in_the_way(
    moved_entry bigint,
    seen_at timestamptz,
    period tstzrange
)
returns jsonb
language sql
stable
set search_path = ''
as $$
    select coalesce(jsonb_agg(
        jsonb_build_object(
            'status', entries.status,
            'name', clients.name,
            'start', entries.starts_at,
            'minutes', extract(epoch from entries.ends_at - entries.starts_at) / 60
        )
        order by entries.starts_at
    ), '[]')
    from public.calendar_entries as entries
    left join public.visits on visits.entry_id = entries.id
    left join public.clients on clients.id = visits.client_id
    where entries.id is distinct from moved_entry
        and (
            entries.status in ('blocked', 'confirmed')
            or entries.status = 'requested' and entries.expires_at > seen_at
        )
        and tstzrange(entries.starts_at, entries.ends_at, '[)') && period;
$$;

drop function public.request_visit;

create function public.request_visit(
    account uuid,
    key uuid,
    sent_at timestamptz,
    visit_start timestamptz,
    visit_minutes integer,
    hold_until timestamptz,
    upcoming_limit integer,
    chosen_items jsonb,
    total_price numeric,
    client_name text,
    client_phone text,
    client_email text,
    client_message text,
    client_language text
)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
    visit_end constant timestamptz := visit_start + make_interval(mins => visit_minutes);
    client bigint;
    entry bigint;
begin
    -- One request at a time, so that neither the limit nor the key can be raced.
    perform pg_advisory_xact_lock(hashtextextended('request_visit', 0));

    select clients.id into client
    from public.clients
    where clients.account_id = account
        or lower(clients.email) = lower(client_email)
    order by clients.account_id is not distinct from account desc, clients.id desc
    limit 1;

    select visits.entry_id into entry
    from public.visits
    where visits.client_id = client and visits.request_key = key;

    if entry is null then
        if upcoming_limit <= (
            select count(*)
            from public.visits
            join public.calendar_entries as entries on entries.id = visits.entry_id
            where visits.client_id = client
                -- Visits added in the panel have no key and don't count.
                and visits.request_key is not null
                and entries.starts_at > sent_at
                and (
                    entries.status = 'confirmed'
                    or entries.status = 'requested' and entries.expires_at > sent_at
                )
        ) then
            return jsonb_build_object('problem', 'limitReached');
        end if;

        if client is null then
            insert into public.clients (account_id, name, phone, email)
            values (account, client_name, client_phone, client_email)
            returning id into client;
        else
            update public.clients
            set account_id = account, name = client_name, phone = client_phone, email = client_email
            where clients.id = client;
        end if;

        perform public.expire_requests(sent_at, tstzrange(visit_start, visit_end, '[)'));

        insert into public.calendar_entries (status, starts_at, ends_at, expires_at)
        values (
            case when hold_until is null then 'confirmed' else 'requested' end,
            visit_start,
            visit_end,
            hold_until
        )
        returning id into entry;

        insert into public.visits (
            entry_id, client_id, request_key, requested_at, items, price, message, language
        )
        values (
            entry, client, key, sent_at, chosen_items, total_price,
            client_message, client_language
        );

        insert into public.visit_emails (entry_id, kind)
        values
            (entry, 'newRequest'),
            (entry, case when hold_until is null then 'confirmed' else 'received' end);
    end if;

    return (
        select jsonb_build_object(
            'entry', entry,
            'visit', jsonb_build_object(
                'start', entries.starts_at,
                'expiresAt', entries.expires_at,
                'items', visits.items,
                'price', visits.price,
                'minutes', extract(epoch from entries.ends_at - entries.starts_at) / 60
            )
        )
        from public.visits
        join public.calendar_entries as entries on entries.id = visits.entry_id
        where visits.entry_id = entry
    );
exception
    when exclusion_violation then
        return jsonb_build_object('problem', 'timeTaken');
end;
$$;

grant execute on function public.request_visit to service_role;

create or replace function public.confirm_request(
    entry bigint,
    answered_at timestamptz,
    visit_minutes integer
)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
    visit_start timestamptz;
    visit_end timestamptz;
begin
    -- The same lock as in request_visit, so that a new request can't take the longer time meanwhile.
    perform pg_advisory_xact_lock(hashtextextended('request_visit', 0));

    select entries.starts_at into visit_start
    from public.calendar_entries as entries
    where entries.id = entry
        and entries.status = 'requested'
        and entries.expires_at > answered_at
    for update;

    if visit_start is null then
        return jsonb_build_object('problem', 'notWaiting');
    end if;

    visit_end := visit_start + make_interval(mins => visit_minutes);

    update public.calendar_entries as entries
    set status = 'expired'
    where entries.status = 'requested'
        and entries.expires_at <= answered_at
        and tstzrange(entries.starts_at, entries.ends_at, '[)')
            && tstzrange(visit_start, visit_end, '[)');

    update public.calendar_entries as entries
    set status = 'confirmed', ends_at = visit_end, expires_at = null
    where entries.id = entry;

    -- A client who has the answer no longer needs the email about waiting for it.
    delete from public.visit_emails as emails
    where emails.entry_id = entry and emails.kind = 'received' and emails.claimed_at is null;

    insert into public.visit_emails (entry_id, kind) values (entry, 'confirmed');

    return '{}';
exception
    when exclusion_violation then
        return jsonb_build_object('problem', 'timeTaken', 'takenFrom', (
            select min(entries.starts_at)
            from public.calendar_entries as entries
            where entries.id <> entry
                and (
                    entries.status in ('blocked', 'confirmed')
                    or entries.status = 'requested' and entries.expires_at > answered_at
                )
                and tstzrange(entries.starts_at, entries.ends_at, '[)')
                    && tstzrange(visit_start, visit_end, '[)')
        ));
end;
$$;

create or replace function public.save_block(
    entry bigint,
    saved_at timestamptz,
    block_start timestamptz,
    block_end timestamptz,
    block_note text
)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
    period constant tstzrange := tstzrange(block_start, block_end, '[)');
begin
    -- The same lock as in request_visit, so that a new request can't take the time meanwhile.
    perform pg_advisory_xact_lock(hashtextextended('request_visit', 0));

    perform public.expire_requests(saved_at, period);

    if entry is null then
        insert into public.calendar_entries (status, starts_at, ends_at, note)
        values ('blocked', block_start, block_end, block_note);
        return '{}';
    end if;

    update public.calendar_entries as entries
    set starts_at = block_start, ends_at = block_end, note = block_note
    where entries.id = entry and entries.status = 'blocked';

    if not found then
        return jsonb_build_object('problem', 'notFound');
    end if;
    return '{}';
exception
    when exclusion_violation then
        return jsonb_build_object(
            'problem', 'timeTaken',
            'inTheWay', public.entries_in_the_way(entry, saved_at, period)
        );
end;
$$;

drop function public.add_visit;

create function public.add_visit(
    added_at timestamptz,
    visit_start timestamptz,
    visit_minutes integer,
    chosen_items jsonb,
    total_price numeric,
    known_client bigint,
    client_name text,
    client_phone text,
    client_email text,
    client_language text
)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
    visit_end constant timestamptz := visit_start + make_interval(mins => visit_minutes);
    period constant tstzrange := tstzrange(visit_start, visit_end, '[)');
    client bigint;
    entry bigint;
begin
    -- The same lock as in request_visit, so that a new request can't take the time meanwhile.
    perform pg_advisory_xact_lock(hashtextextended('request_visit', 0));
    perform public.expire_requests(added_at, period);

    -- The same email means the same client, unless Klaudia picked one whose own email is confirmed.
    select clients.id into client
    from public.clients
    where clients.id = known_client and clients.account_id is not null
        or lower(clients.email) = lower(client_email)
    order by clients.id is not distinct from known_client desc, clients.id desc
    limit 1;

    client := coalesce(client, known_client);

    if client is null then
        insert into public.clients (name, phone, email)
        values (client_name, client_phone, client_email)
        returning id into client;
    else
        update public.clients
        set name = client_name,
            phone = client_phone,
            -- The address confirmed with a code also gets the emails about visits booked online.
            email = case when account_id is null then client_email else email end
        where clients.id = client
        returning id into client;
    end if;

    if client is null then
        return jsonb_build_object('problem', 'notFound');
    end if;

    insert into public.calendar_entries (status, starts_at, ends_at)
    values ('confirmed', visit_start, visit_end)
    returning id into entry;

    insert into public.visits (entry_id, client_id, requested_at, items, price, language)
    values (entry, client, added_at, chosen_items, total_price, client_language);

    insert into public.visit_emails (entry_id, kind)
    select entry, 'confirmed'
    from public.clients
    where clients.id = client and clients.email is not null;

    return jsonb_build_object('entry', entry);
exception
    when exclusion_violation then
        return jsonb_build_object(
            'problem', 'timeTaken',
            'inTheWay', public.entries_in_the_way(null, added_at, period)
        );
end;
$$;

grant execute on function public.add_visit to service_role;

create or replace function public.move_visit(
    entry bigint,
    moved_at timestamptz,
    new_start timestamptz
)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
    old_start timestamptz;
    new_end timestamptz;
    period tstzrange;
begin
    -- The same lock as in request_visit, so that a new request can't take the time meanwhile.
    perform pg_advisory_xact_lock(hashtextextended('request_visit', 0));

    select entries.starts_at, new_start + (entries.ends_at - entries.starts_at)
    into old_start, new_end
    from public.calendar_entries as entries
    where entries.id = entry
        and entries.status = 'confirmed'
        and entries.starts_at > moved_at
    for update;

    if old_start is null then
        return jsonb_build_object('problem', 'notFound');
    end if;
    -- A repeated move must not send a second email.
    if old_start = new_start then
        return '{}';
    end if;

    period := tstzrange(new_start, new_end, '[)');
    perform public.expire_requests(moved_at, period);

    update public.calendar_entries as entries
    set starts_at = new_start, ends_at = new_end
    where entries.id = entry;

    update public.visits
    set in_booksy = false
    where visits.entry_id = entry;

    -- Also those being sent, so that a failed one can't wait again with outdated news.
    delete from public.visit_emails as emails
    where emails.entry_id = entry and emails.kind in ('confirmed', 'moved');

    insert into public.visit_emails (entry_id, kind)
    select visits.entry_id, 'moved'
    from public.visits
    join public.clients on clients.id = visits.client_id
    where visits.entry_id = entry and clients.email is not null;

    return '{}';
exception
    when exclusion_violation then
        return jsonb_build_object(
            'problem', 'timeTaken',
            'inTheWay', public.entries_in_the_way(entry, moved_at, period)
        );
end;
$$;

create or replace function public.cancel_visit(
    entry bigint,
    cancelled_at timestamptz,
    message_to_client text
)
returns jsonb
language plpgsql
set search_path = ''
as $$
begin
    update public.calendar_entries as entries
    set status = 'cancelled'
    where entries.id = entry
        and entries.status = 'confirmed'
        and entries.starts_at > cancelled_at;

    if not found then
        return jsonb_build_object('problem', 'notFound');
    end if;

    update public.visits
    set cancel_message = message_to_client
    where visits.entry_id = entry;

    -- Also those being sent, so that a failed one can't wait again with outdated news.
    delete from public.visit_emails as emails
    where emails.entry_id = entry and emails.kind in ('confirmed', 'moved');

    insert into public.visit_emails (entry_id, kind)
    select visits.entry_id, 'cancelled'
    from public.visits
    join public.clients on clients.id = visits.client_id
    where visits.entry_id = entry and clients.email is not null;

    return '{}';
end;
$$;

create or replace function public.record_expired_email()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    insert into public.visit_emails (entry_id, kind)
    select visits.entry_id, 'expired'
    from public.visits
    join public.clients on clients.id = visits.client_id
    where visits.entry_id = new.id and clients.email is not null
    on conflict do nothing;
    return null;
end;
$$;

create or replace function public.start_hourly_job(
    seen_at timestamptz,
    unanswered_for interval,
    salon_zone text,
    remind_at time,
    most_emails integer
)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
    lost jsonb;
    waiting jsonb;
begin
    -- The same lock as in request_visit, because both expire requests.
    perform pg_advisory_xact_lock(hashtextextended('request_visit', 0));

    update public.calendar_entries as entries
    set status = 'expired'
    where entries.status = 'requested' and entries.expires_at <= seen_at;

    insert into public.visit_emails (entry_id, kind)
    select entries.id, 'unanswered'
    from public.calendar_entries as entries
    join public.visits on visits.entry_id = entries.id
    where entries.status = 'requested'
        and entries.expires_at > seen_at
        and visits.requested_at <= seen_at - unanswered_for
    on conflict do nothing;

    insert into public.visit_emails (entry_id, kind)
    select entries.id, 'reminder'
    from public.calendar_entries as entries
    join public.visits on visits.entry_id = entries.id
    join public.clients on clients.id = visits.client_id
    cross join lateral (
        select ((entries.starts_at at time zone salon_zone)::date - 1 + remind_at)
            at time zone salon_zone as due_at
    ) as reminders
    where entries.status = 'confirmed'
        and entries.starts_at > seen_at
        and reminders.due_at <= seen_at
        and clients.email is not null
        -- Who has just read about the visit needs no reminder.
        and not exists (
            select
            from public.visit_emails as news
            where news.entry_id = entries.id
                and news.kind in ('confirmed', 'moved')
                and news.sent_at >= reminders.due_at
        )
    on conflict do nothing;

    -- Whoever claimed these never said how it ended, so they may have arrived.
    with given_up as (
        update public.visit_emails as emails
        set gave_up_at = seen_at
        where emails.claimed_at <= seen_at - interval '30 minutes'
            and emails.sent_at is null
            and emails.gave_up_at is null
        returning emails.id, emails.kind
    )
    select coalesce(jsonb_agg(jsonb_build_object('id', given_up.id, 'kind', given_up.kind)), '[]')
    into lost
    from given_up;

    select coalesce(jsonb_agg(next.id order by next.attempts, next.id), '[]')
    into waiting
    from (
        select emails.id, emails.attempts
        from public.visit_emails as emails
        join public.calendar_entries as entries on entries.id = emails.entry_id
        join public.visits on visits.entry_id = emails.entry_id
        where emails.claimed_at is null
            and emails.gave_up_at is null
            and not public.is_outdated(emails.kind, entries, seen_at)
            -- Keeps tests, which run years apart in one database, out of each other's way.
            and visits.requested_at <= seen_at
        order by emails.attempts, emails.id
        limit most_emails
    ) as next;

    return jsonb_build_object('waiting', waiting, 'lost', lost);
end;
$$;
