alter table public.visits
    add column email text check (char_length(email) between 3 and 320);

-- An email waits while claimed_at is empty. Whoever fills it sends the email, and empties it again if that fails.
create table public.visit_emails (
    id bigint generated always as identity primary key,
    entry_id bigint not null references public.visits (entry_id) on delete cascade,
    kind text not null check (kind in ('newRequest', 'received', 'confirmed', 'declined')),
    claimed_at timestamptz,
    sent_at timestamptz check (sent_at is null or claimed_at is not null),
    unique (entry_id, kind)
);

alter table public.visit_emails enable row level security;

grant select, insert, delete, update (claimed_at, sent_at) on public.visit_emails to service_role;

drop function public.request_visit;

create function public.request_visit(
    client uuid,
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
    entry bigint;
begin
    -- One request at a time, so that neither the limit nor the key can be raced.
    perform pg_advisory_xact_lock(hashtextextended('request_visit', 0));

    select visits.entry_id into entry
    from public.visits
    where visits.client_id = client and visits.request_key = key;

    if entry is null then
        if upcoming_limit <= (
            select count(*)
            from public.visits
            join public.calendar_entries as entries on entries.id = visits.entry_id
            where visits.client_id = client
                and entries.starts_at > sent_at
                and (
                    entries.status = 'confirmed'
                    or entries.status = 'requested' and entries.expires_at > sent_at
                )
        ) then
            return jsonb_build_object('problem', 'limitReached');
        end if;

        update public.calendar_entries as entries
        set status = 'expired'
        where entries.status = 'requested'
            and entries.expires_at <= sent_at
            and tstzrange(entries.starts_at, entries.ends_at, '[)')
                && tstzrange(visit_start, visit_end, '[)');

        insert into public.calendar_entries (status, starts_at, ends_at, expires_at)
        values (
            case when hold_until is null then 'confirmed' else 'requested' end,
            visit_start,
            visit_end,
            hold_until
        )
        returning id into entry;

        insert into public.visits (
            entry_id, client_id, request_key, requested_at, items, price, minutes,
            name, phone, email, message, language
        )
        values (
            entry, client, key, sent_at, chosen_items, total_price, visit_minutes,
            client_name, client_phone, client_email, client_message, client_language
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
                'minutes', visits.minutes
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

    update public.visits
    set minutes = visit_minutes
    where visits.entry_id = entry;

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

create or replace function public.decline_request(
    entry bigint,
    answered_at timestamptz,
    message_to_client text
)
returns jsonb
language plpgsql
set search_path = ''
as $$
begin
    update public.calendar_entries as entries
    set status = 'declined'
    where entries.id = entry
        and entries.status = 'requested'
        and entries.expires_at > answered_at;

    if not found then
        return jsonb_build_object('problem', 'notWaiting');
    end if;

    update public.visits
    set decline_message = message_to_client
    where visits.entry_id = entry;

    -- A client who has the answer no longer needs the email about waiting for it.
    delete from public.visit_emails as emails
    where emails.entry_id = entry and emails.kind = 'received' and emails.claimed_at is null;

    insert into public.visit_emails (entry_id, kind) values (entry, 'declined');

    return '{}';
end;
$$;
