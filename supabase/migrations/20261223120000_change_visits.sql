alter table public.visits
    add column cancel_message text check (char_length(cancel_message) between 1 and 500);

grant update (cancel_message) on public.visits to service_role;

alter table public.visit_emails
    drop constraint visit_emails_kind_check,
    add constraint visit_emails_kind_check check (
        kind in ('newRequest', 'received', 'confirmed', 'declined', 'moved', 'cancelled')
    );

create function public.expire_requests(seen_at timestamptz, period tstzrange)
returns void
language sql
set search_path = ''
as $$
    update public.calendar_entries as entries
    set status = 'expired'
    where entries.status = 'requested'
        and entries.expires_at <= seen_at
        and tstzrange(entries.starts_at, entries.ends_at, '[)') && period;
$$;

create function public.entries_in_the_way(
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
            'name', visits.name,
            'start', entries.starts_at,
            'minutes', extract(epoch from entries.ends_at - entries.starts_at) / 60
        )
        order by entries.starts_at
    ), '[]')
    from public.calendar_entries as entries
    left join public.visits on visits.entry_id = entries.id
    where entries.id is distinct from moved_entry
        and (
            entries.status in ('blocked', 'confirmed')
            or entries.status = 'requested' and entries.expires_at > seen_at
        )
        and tstzrange(entries.starts_at, entries.ends_at, '[)') && period;
$$;

create function public.add_visit(
    added_at timestamptz,
    visit_start timestamptz,
    visit_minutes integer,
    chosen_items jsonb,
    total_price numeric,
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
    entry bigint;
begin
    -- The same lock as in request_visit, so that a new request can't take the time meanwhile.
    perform pg_advisory_xact_lock(hashtextextended('request_visit', 0));
    perform public.expire_requests(added_at, period);

    insert into public.calendar_entries (status, starts_at, ends_at)
    values ('confirmed', visit_start, visit_end)
    returning id into entry;

    insert into public.visits (
        entry_id, requested_at, items, price, minutes, name, phone, email, language
    )
    values (
        entry, added_at, chosen_items, total_price, visit_minutes,
        client_name, client_phone, client_email, client_language
    );

    if client_email is not null then
        insert into public.visit_emails (entry_id, kind) values (entry, 'confirmed');
    end if;

    return jsonb_build_object('entry', entry);
exception
    when exclusion_violation then
        return jsonb_build_object(
            'problem', 'timeTaken',
            'inTheWay', public.entries_in_the_way(null, added_at, period)
        );
end;
$$;

create function public.move_visit(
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
    where visits.entry_id = entry and visits.email is not null;

    return '{}';
exception
    when exclusion_violation then
        return jsonb_build_object(
            'problem', 'timeTaken',
            'inTheWay', public.entries_in_the_way(entry, moved_at, period)
        );
end;
$$;

create function public.cancel_visit(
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
    where visits.entry_id = entry and visits.email is not null;

    return '{}';
end;
$$;

grant execute on function public.expire_requests to service_role;
grant execute on function public.entries_in_the_way to service_role;
grant execute on function public.add_visit to service_role;
grant execute on function public.move_visit to service_role;
grant execute on function public.cancel_visit to service_role;
