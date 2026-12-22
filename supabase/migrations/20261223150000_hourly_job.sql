alter table public.visit_emails
    add column attempts integer not null default 0,
    add column gave_up_at timestamptz,
    drop constraint visit_emails_kind_check,
    add constraint visit_emails_kind_check check (
        kind in (
            'newRequest', 'unanswered',
            'received', 'confirmed', 'declined', 'expired', 'moved', 'cancelled', 'reminder'
        )
    );

grant update (attempts, gave_up_at) on public.visit_emails to service_role;

create function public.record_expired_email()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    insert into public.visit_emails (entry_id, kind)
    select visits.entry_id, 'expired'
    from public.visits
    where visits.entry_id = new.id and visits.email is not null
    on conflict do nothing;
    return null;
end;
$$;

-- A trigger, because every function that needs the time of an old request expires it.
create trigger record_expired_email
after update of status on public.calendar_entries
for each row
when (old.status = 'requested' and new.status = 'expired')
execute function public.record_expired_email();

create function public.forget_old_reminder()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    delete from public.visit_emails as emails
    where emails.entry_id = new.id and emails.kind = 'reminder';
    return null;
end;
$$;

create trigger forget_old_reminder
after update of starts_at on public.calendar_entries
for each row
when (old.starts_at <> new.starts_at)
execute function public.forget_old_reminder();

create function public.is_outdated(
    kind text,
    entry public.calendar_entries,
    seen_at timestamptz
)
returns boolean
language sql
immutable
set search_path = ''
as $$
    select case
        when kind in ('received', 'unanswered')
            then entry.status <> 'requested' or entry.expires_at <= seen_at
        when kind in ('confirmed', 'moved', 'reminder')
            then entry.status <> 'confirmed' or entry.starts_at <= seen_at
        else false
    end;
$$;

create function public.claim_visit_emails(
    seen_at timestamptz,
    only_entry bigint default null,
    only_email bigint default null
)
returns setof public.visit_emails
language sql
set search_path = ''
as $$
    update public.visit_emails as emails
    set claimed_at = seen_at, attempts = emails.attempts + 1
    from public.calendar_entries as entries
    where entries.id = emails.entry_id
        and (emails.entry_id = only_entry or emails.id = only_email)
        and emails.claimed_at is null
        and emails.gave_up_at is null
        and not public.is_outdated(emails.kind, entries, seen_at)
    returning emails.*;
$$;

create function public.start_hourly_job(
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
    cross join lateral (
        select ((entries.starts_at at time zone salon_zone)::date - 1 + remind_at)
            at time zone salon_zone as due_at
    ) as reminders
    where entries.status = 'confirmed'
        and entries.starts_at > seen_at
        and reminders.due_at <= seen_at
        and visits.email is not null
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

grant execute on function public.is_outdated to service_role;
grant execute on function public.claim_visit_emails to service_role;
grant execute on function public.start_hourly_job to service_role;
