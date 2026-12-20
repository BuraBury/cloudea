alter default privileges for role postgres in schema public
    revoke all on tables from anon, authenticated, service_role;

alter default privileges for role postgres in schema public
    revoke all on sequences from anon, authenticated, service_role;

alter default privileges for role postgres in schema public
    revoke all on functions from anon, authenticated, service_role;

alter default privileges for role postgres
    revoke execute on functions from public;

create or replace function public.rls_auto_enable()
returns event_trigger
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
    cmd record;
begin
    for cmd in
        select *
        from pg_event_trigger_ddl_commands()
        where object_type in ('table', 'partitioned table')
            and schema_name = 'public'
    loop
        execute format('alter table %s enable row level security', cmd.object_identity);
    end loop;
end;
$$;

drop event trigger if exists ensure_rls;
create event trigger ensure_rls
on ddl_command_end
when tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
execute function public.rls_auto_enable();

create function public.ping()
returns boolean
language sql
stable
set search_path = ''
return true;

grant execute on function public.ping() to service_role;
