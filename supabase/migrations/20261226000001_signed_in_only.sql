-- Everyone signs in before seeing content, so the anon role needs nothing in
-- public. authenticated and service_role keep exactly what they had.
-- Way back: grant select on <table> to anon; grant execute on function <fn> to anon;
-- Safe to run twice.

revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;

-- New objects made by postgres (every migration here). supabase_admin has its
-- own defaults that postgres may not change.
alter default privileges for role postgres in schema public revoke all on tables from anon;
alter default privileges for role postgres in schema public revoke all on sequences from anon;
alter default privileges for role postgres in schema public revoke execute on functions from anon;

-- A function anon can run through PUBLIC needs PUBLIC revoked too, so first
-- give the signed-in roles their own grant for what they had that way.
-- New functions still get PUBLIC by default: revoke it where you create one
-- (tests/security checks this).
do $$
declare
  fn record;
begin
  for fn in
    select p.oid::regprocedure as sig,
           has_function_privilege('authenticated', p.oid, 'execute') as signed_in,
           has_function_privilege('service_role', p.oid, 'execute') as service
    from pg_proc p
    where p.pronamespace = 'public'::regnamespace
      and not exists (select 1 from pg_depend d where d.classid = 'pg_proc'::regclass and d.objid = p.oid and d.deptype = 'e')
  loop
    if fn.signed_in then
      execute format('grant execute on routine %s to authenticated', fn.sig);
    end if;
    if fn.service then
      execute format('grant execute on routine %s to service_role', fn.sig);
    end if;
    execute format('revoke execute on routine %s from public, anon', fn.sig);
  end loop;
end $$;
