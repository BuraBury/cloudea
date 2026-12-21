alter table public.calendar_entries
    add column expires_at timestamptz,
    add check (status <> 'requested' or expires_at <= starts_at);

create table public.visits (
    entry_id bigint primary key references public.calendar_entries (id) on delete cascade,
    client_id uuid references auth.users (id) on delete set null,
    request_key uuid,
    requested_at timestamptz not null,
    items jsonb not null check (jsonb_typeof(items) = 'array' and items <> '[]'),
    price numeric(8, 2) not null check (price >= 0),
    minutes integer not null check (minutes > 0),
    name text check (char_length(name) between 1 and 100),
    phone text check (char_length(phone) between 1 and 30),
    message text check (char_length(message) between 1 and 500),
    language text not null check (language in ('pl', 'de')),
    unique (client_id, request_key)
);

alter table public.visits enable row level security;

grant select, insert on public.visits to service_role;
grant insert (status, starts_at, ends_at, expires_at), update (status)
    on public.calendar_entries to service_role;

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
            name, phone, message, language
        )
        values (
            entry, client, key, sent_at, chosen_items, total_price, visit_minutes,
            client_name, client_phone, client_message, client_language
        );
    end if;

    return (
        select jsonb_build_object(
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
