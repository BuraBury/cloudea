alter table public.visits
    add column decline_message text check (char_length(decline_message) between 1 and 500);

grant update (ends_at, expires_at) on public.calendar_entries to service_role;
grant update (minutes, decline_message) on public.visits to service_role;

create function public.confirm_request(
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

create function public.decline_request(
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

    return '{}';
end;
$$;

grant execute on function public.confirm_request to service_role;
grant execute on function public.decline_request to service_role;
