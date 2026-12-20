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
        select ddl.object_identity
        from pg_event_trigger_ddl_commands() as ddl
        join pg_class on pg_class.oid = ddl.objid
        where ddl.object_type in ('table', 'partitioned table')
            and ddl.schema_name = 'public'
            and not pg_class.relrowsecurity
    loop
        execute format('alter table %s enable row level security', cmd.object_identity);
    end loop;
end;
$$;

drop event trigger if exists ensure_rls;
create event trigger ensure_rls
on ddl_command_end
when tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO', 'ALTER TABLE')
execute function public.rls_auto_enable();
