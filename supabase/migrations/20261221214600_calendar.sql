create table public.calendar_entries (
    id bigint generated always as identity primary key,
    status text not null
        check (status in ('blocked', 'requested', 'confirmed', 'declined', 'expired', 'cancelled')),
    starts_at timestamptz not null,
    ends_at timestamptz not null,
    check (starts_at < ends_at),
    constraint calendar_entries_no_overlap
        exclude using gist (tstzrange(starts_at, ends_at, '[)') with &&)
        where (status in ('blocked', 'requested', 'confirmed'))
);

alter table public.calendar_entries enable row level security;

grant select on public.calendar_entries to service_role;
