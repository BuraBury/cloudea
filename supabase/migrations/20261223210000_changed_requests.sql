create or replace function public.request_visit(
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

    -- After a lost answer the client can change the request, which then replaces the unanswered one.
    delete from public.calendar_entries as entries
    using public.visits
    join public.clients on clients.id = visits.client_id
    where entries.id = entry
        and visits.entry_id = entries.id
        and entries.status = 'requested'
        and (
            entries.starts_at, entries.ends_at, visits.items,
            visits.message, clients.name, clients.phone
        ) is distinct from (
            visit_start, visit_end, chosen_items,
            client_message, client_name, client_phone
        );
    if found then
        entry := null;
    end if;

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
