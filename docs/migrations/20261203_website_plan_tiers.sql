-- New purchase tiers coexist with all immutable legacy catalogue rows.
-- Inactive here means these do not replace the legacy currency-wide default.
-- New checkout availability additionally requires explicit provider bindings.
insert into public.managed_website_prices(sandbox,currency,monthly_cents,plan_key,active)
select s,'USD',cents,key,false from (values(true),(false)) environments(s)
cross join (values ('managed_website_basic',5000),('managed_website_standard',19900),('managed_website_business',29900)) plans(key,cents)
on conflict(sandbox,plan_key) do nothing;

-- Preserve all reconciliation guards, invoice snapshots and paid-through rules.
do $migration$
declare definition text; old_label text := $old$'plan_label','Managed website'$old$;
begin
 select pg_get_functiondef('public.whop_reconcile(text,text,jsonb,boolean)'::regprocedure) into definition;
 if position(old_label in definition)=0 then raise exception 'reconciliation_definition_changed'; end if;
 execute replace(definition,old_label,$new$'plan_label',case m->>'plan_key' when 'managed_website_basic' then 'Basic' when 'managed_website_standard' then 'Standard' when 'managed_website_business' then 'Business' else 'Managed website' end,'website_plan_key',m->>'plan_key'$new$);
end $migration$;
