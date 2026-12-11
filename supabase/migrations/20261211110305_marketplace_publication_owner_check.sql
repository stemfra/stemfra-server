-- The service role may call this narrowly scoped publication function, but
-- must not gain SELECT on auth.users. Preserve its verified-owner checks and
-- service-only execution while the function owner performs the private join.
alter function public.attach_published_marketplace_claim(uuid) security definer;
alter function public.attach_published_marketplace_claim(uuid) set search_path = public, pg_temp;
revoke all on function public.attach_published_marketplace_claim(uuid) from public, anon, authenticated;
grant execute on function public.attach_published_marketplace_claim(uuid) to service_role;
