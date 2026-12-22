-- A visit without a client stays as an anonymous record.
alter table public.visits
    alter column client_id drop not null,
    drop constraint visits_client_id_fkey,
    add foreign key (client_id) references public.clients (id) on delete set null;

-- Runs with the rights of its owner, because service_role can't delete accounts.
create function public.forget_clients(forgotten bigint[])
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

    delete from public.clients where clients.id = any (forgotten);
end;
$$;

create function public.remove_client(client bigint, removed_at timestamptz)
returns jsonb
language plpgsql
set search_path = ''
as $$
begin
    -- The same lock as in request_visit, so that a new request can't arrive meanwhile.
    perform pg_advisory_xact_lock(hashtextextended('request_visit', 0));

    if exists (
        select
        from public.visits
        join public.calendar_entries as entries on entries.id = visits.entry_id
        where visits.client_id = client
            and entries.ends_at > removed_at
            and (
                entries.status = 'confirmed'
                or entries.status = 'requested' and entries.expires_at > removed_at
            )
    ) then
        return jsonb_build_object('problem', 'upcomingVisit');
    end if;

    perform public.forget_clients(array[client]);
    return '{}';
end;
$$;

create function public.remove_old_clients(seen_at timestamptz, kept_for interval)
returns void
language plpgsql
set search_path = ''
as $$
declare
    old_clients bigint[];
begin
    -- The same lock as in request_visit, so that a new request can't arrive meanwhile.
    perform pg_advisory_xact_lock(hashtextextended('request_visit', 0));

    select array_agg(old.client_id) into old_clients
    from (
        select visits.client_id
        from public.visits
        join public.calendar_entries as entries on entries.id = visits.entry_id
        where visits.client_id is not null
        group by visits.client_id
        -- A visit that never took place counts from the day it was requested.
        having max(
            case
                when entries.status in ('requested', 'confirmed') then entries.ends_at
                else visits.requested_at
            end
        ) <= seen_at - kept_for
    ) as old;

    if old_clients is not null then
        perform public.forget_clients(old_clients);
    end if;
end;
$$;

grant execute on function public.forget_clients to service_role;
grant execute on function public.remove_client to service_role;
grant execute on function public.remove_old_clients to service_role;
