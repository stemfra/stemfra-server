-- Marketplace uses Basic capabilities and the existing website billing ledger.
-- Dedicated immutable price rows do not change Basic's public $50 offer.
alter table public.marketplace_purchases add column if not exists checkout_id text;
insert into public.managed_website_prices(sandbox,currency,monthly_cents,plan_key,active)
select s,'USD',2000,'marketplace',false from (values(true),(false)) environments(s)
on conflict(sandbox,plan_key) do nothing;

do $migration$
declare definition text;
 old_label text := $old$'plan_label',case m->>'plan_key' when 'managed_website_basic' then 'Basic'$old$;
 old_metadata text := $old$'website_plan_key',m->>'plan_key'$old$;
begin
 select pg_get_functiondef('public.whop_reconcile(text,text,jsonb,boolean)'::regprocedure) into definition;
 if position(old_label in definition)=0 or position(old_metadata in definition)=0
   or position('public.managed_website_prices' in definition)=0 then raise exception 'reconciliation_definition_changed'; end if;
 definition := replace(definition,old_label,$new$'plan_label',case m->>'plan_key' when 'marketplace' then 'Marketplace' when 'managed_website_basic' then 'Basic'$new$);
 definition := replace(definition,old_metadata,$new$'website_plan_key',m->>'plan_key','acquisition_product',case when m->>'plan_key'='marketplace' then 'marketplace' else coalesce(sub.metadata->>'acquisition_product','website') end$new$);
 execute definition;
end $migration$;

create or replace function public.marketplace_provisioning_ready(p_source uuid)
returns boolean language sql stable security invoker set search_path=public,pg_temp as $$
 select exists(select 1 from public.sites s join public.templates t on t.id=s.template_id
   where s.id=p_source and (t.slug='smart-site' or t.slug like 'smart-site-%' or t.metadata->>'site_experience'='smart-site'))
 and to_regprocedure('public.provision_paid_marketplace(uuid,uuid,uuid,jsonb)') is not null
 and exists(select 1 from information_schema.columns where table_schema='public' and table_name='marketplace_purchases' and column_name='checkout_id')
 and (select count(*)=2 from public.managed_website_prices where plan_key='marketplace' and currency='USD' and monthly_cents=2000);
$$;
revoke all on function public.marketplace_provisioning_ready(uuid) from public,anon,authenticated;
grant execute on function public.marketplace_provisioning_ready(uuid) to service_role;
