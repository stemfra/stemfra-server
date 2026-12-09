-- Isolated tenant checkout ledger. No browser can read buyer keys or mutate payment state.
alter table public.tenant_whop_accounts add column if not exists collection_enabled boolean not null default false;
create table public.tenant_payment_orders (
 id uuid primary key,
 site_id uuid not null references public.sites(id),
 sandbox boolean not null,
 account_id text not null,
 key_hash text not null,
 service_id uuid not null references public.site_services(id),
 service_name text not null,
 price_cents integer not null check(price_cents > 0),
 currency text not null,
 booking_id uuid unique references public.site_bookings(id),
 state text not null default 'starting' check(state in ('starting','held','processing','paid','failed','expired','review')),
 quote jsonb,
 attempt jsonb,
 payment_id text,
 return_url text not null,
 expires_at timestamptz not null default (now()+interval '20 minutes'),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(sandbox,payment_id)
);
alter table public.tenant_payment_orders enable row level security;
revoke all on public.tenant_payment_orders from anon,authenticated;
grant all on public.tenant_payment_orders to service_role;
create index tenant_payment_orders_pending on public.tenant_payment_orders(sandbox,state,created_at);
-- Serialize appointment inserts for connected-payment sites, including in-person
-- bookings, so a second request cannot sell a slot while checkout is holding it.
create function public.tenant_payment_slot_guard() returns trigger language plpgsql set search_path=public as $$
begin
 if new.class_session_id is not null or new.status not in ('pending_payment','confirmed') or new.team_member_id is null then return new; end if;
 if not exists(select 1 from public.tenant_whop_accounts where site_id=new.site_id and collection_enabled) then return new; end if;
 perform 1 from public.sites where id=new.site_id for update;
 if exists(select 1 from public.site_bookings b where b.site_id=new.site_id and b.team_member_id=new.team_member_id and b.id<>new.id and b.class_session_id is null and b.status in ('pending_payment','confirmed') and b.starts_at<new.ends_at and b.ends_at>new.starts_at) then
  raise exception 'Appointment time is unavailable' using errcode='23P01';
 end if;
 return new;
end $$;
revoke all on function public.tenant_payment_slot_guard() from public,anon,authenticated;
grant execute on function public.tenant_payment_slot_guard() to service_role;
create trigger tenant_payment_slot_guard before insert or update of starts_at,ends_at,status,team_member_id on public.site_bookings for each row execute function public.tenant_payment_slot_guard();
