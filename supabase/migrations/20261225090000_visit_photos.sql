insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('visit-photos', 'visit-photos', false, 2 * 1024 * 1024, array['image/jpeg'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- A photo is recorded before its upload link is given out, so that no file can be left without a record.
create table public.visit_photos (
    id uuid primary key,
    account_id uuid references auth.users (id) on delete set null,
    entry_id bigint references public.visits (entry_id) on delete set null,
    position smallint,
    added_at timestamptz not null
);

create index on public.visit_photos (account_id);
create index on public.visit_photos (entry_id);

alter table public.visit_photos enable row level security;

grant select, insert, update (account_id, entry_id, position), delete
    on public.visit_photos to service_role;

create function public.add_photos(
    account uuid,
    photos uuid[],
    requested_at timestamptz,
    most_unsent integer
)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
    -- One call of a client at a time, so that the limit can't be raced.
    perform pg_advisory_xact_lock(hashtextextended('add_photos ' || account, 0));

    insert into public.visit_photos (id, account_id, added_at)
    select unnest(photos), account, requested_at
    where most_unsent >= cardinality(photos) + (
        select count(*)
        from public.visit_photos as unsent
        where unsent.account_id = account and unsent.entry_id is null
    );
    return found;
end;
$$;

-- Taken photos lose their account, so that a late request can't use them while their files are removed.
create function public.take_unused_photos(most integer, unsent_since timestamptz default null)
returns setof uuid
language sql
set search_path = ''
as $$
    update public.visit_photos as photos
    set account_id = null
    where photos.id in (
        select unused.id
        from public.visit_photos as unused
        where unused.entry_id is null
            and (unused.account_id is null or unused.added_at <= unsent_since)
        order by unused.added_at
        limit most
        for update
    )
    returning photos.id;
$$;

grant execute on function public.add_photos to service_role;
grant execute on function public.take_unused_photos to service_role;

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
    client_language text,
    chosen_photos uuid[] default '{}'
)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
    visit_end constant timestamptz := visit_start + make_interval(mins => visit_minutes);
    client bigint;
    entry bigint;
    attached integer;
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
            visits.message, clients.name, clients.phone,
            array(
                select photos.id
                from public.visit_photos as photos
                where photos.entry_id = entries.id
                order by photos.position
            )
        ) is distinct from (
            visit_start, visit_end, chosen_items,
            client_message, client_name, client_phone,
            chosen_photos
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

        update public.visit_photos as photos
        set entry_id = entry, position = chosen.position
        from unnest(chosen_photos) with ordinality as chosen (id, position)
        where photos.id = chosen.id
            and photos.account_id = account
            and photos.entry_id is null
            and exists (
                select
                from storage.objects as files
                where files.bucket_id = 'visit-photos' and files.name = photos.id::text
            );
        get diagnostics attached = row_count;
        if attached <> cardinality(chosen_photos) then
            raise no_data_found;
        end if;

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
    when no_data_found then
        return jsonb_build_object('problem', 'photosMissing');
end;
$$;

grant execute on function public.request_visit to service_role;

create or replace function public.forget_clients(forgotten bigint[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    accounts uuid[];
begin
    select array_agg(users.id) into accounts
    from auth.users
    join public.clients
        on clients.account_id = users.id or lower(clients.email) = lower(users.email)
    where clients.id = any (forgotten);

    -- Supabase Auth also writes the address of whoever signs in to this log.
    delete from auth.audit_log_entries as entries
    where entries.payload ->> 'actor_id' = any (accounts::text[]);

    delete from auth.users where users.id = any (accounts);

    delete from public.visit_emails as emails
    using public.visits
    where visits.entry_id = emails.entry_id and visits.client_id = any (forgotten);

    update public.visits
    set message = null, decline_message = null, cancel_message = null
    where visits.client_id = any (forgotten);

    -- Without an account and a visit, the files are removed with take_unused_photos.
    update public.visit_photos as photos
    set account_id = null, entry_id = null
    from public.visits
    where visits.entry_id = photos.entry_id and visits.client_id = any (forgotten);

    delete from public.clients where clients.id = any (forgotten);
end;
$$;
