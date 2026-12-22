alter table public.calendar_entries
    add column note text check (char_length(note) between 1 and 200),
    add check (note is null or status = 'blocked');

grant insert (note), update (starts_at, note), delete on public.calendar_entries to service_role;

-- A day without opening hours is closed.
create table public.changed_days (
    day date primary key,
    opens numeric(3, 1),
    closes numeric(3, 1),
    check ((opens is null) = (closes is null)),
    check (opens >= 0 and opens < closes and closes <= 24)
);

alter table public.changed_days enable row level security;

grant select, insert, update, delete on public.changed_days to service_role;

create function public.save_block(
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
begin
    -- The same lock as in request_visit, so that a new request can't take the time meanwhile.
    perform pg_advisory_xact_lock(hashtextextended('request_visit', 0));

    update public.calendar_entries as entries
    set status = 'expired'
    where entries.status = 'requested'
        and entries.expires_at <= saved_at
        and tstzrange(entries.starts_at, entries.ends_at, '[)')
            && tstzrange(block_start, block_end, '[)');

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
        return jsonb_build_object('problem', 'timeTaken', 'inTheWay', (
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
            where entries.id is distinct from entry
                and (
                    entries.status in ('blocked', 'confirmed')
                    or entries.status = 'requested' and entries.expires_at > saved_at
                )
                and tstzrange(entries.starts_at, entries.ends_at, '[)')
                    && tstzrange(block_start, block_end, '[)')
        ));
end;
$$;

grant execute on function public.save_block to service_role;
