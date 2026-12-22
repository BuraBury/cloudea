-- Supabase can create this function with a new project, open to everyone, and replacing it kept that.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated, service_role;
