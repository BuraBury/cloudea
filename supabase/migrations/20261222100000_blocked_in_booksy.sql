alter table public.visits
    add column in_booksy boolean not null default false;

grant update (in_booksy) on public.visits to service_role;
