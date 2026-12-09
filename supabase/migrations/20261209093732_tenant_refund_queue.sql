-- Durable, server-only tenant refund approvals. No automatic enrollment of old refunds.
create table public.tenant_refund_groups (
 sandbox boolean not null, account_id text not null, currency text not null,
 next_run_at timestamptz not null default now(), lease_token uuid, lease_until timestamptz,
 primary key(sandbox,account_id,currency)
);
create table public.tenant_refund_requests (
 id uuid primary key default gen_random_uuid(), order_id uuid not null references public.tenant_payment_orders(id),
 site_id uuid not null references public.sites(id), sandbox boolean not null, account_id text not null,
 currency text not null, target_cents integer not null check(target_cents>0),
 approved_by text not null, approved_at timestamptz not null default now(),
 status text not null default 'queued' check(status in ('queued','waiting_for_funds','submitting','processing','succeeded','needs_review','cancelled')),
 attempt_id uuid, last_error text, updated_at timestamptz not null default now(),
 unique(order_id,target_cents)
);
create unique index tenant_refund_one_active on public.tenant_refund_requests(order_id) where status not in ('succeeded','cancelled');
create index tenant_refund_fifo on public.tenant_refund_requests(sandbox,account_id,currency,approved_at,id) where status not in ('succeeded','cancelled');
create table public.tenant_refund_events (
 id bigint generated always as identity primary key, request_id uuid not null references public.tenant_refund_requests(id),
 status text not null, attempt_id uuid, reason text, created_at timestamptz not null default now()
);
create index tenant_refund_events_request on public.tenant_refund_events(request_id,id);
alter table public.tenant_refund_groups enable row level security;
alter table public.tenant_refund_requests enable row level security;
alter table public.tenant_refund_events enable row level security;
revoke all on public.tenant_refund_groups, public.tenant_refund_requests, public.tenant_refund_events from public,anon,authenticated;
grant all on public.tenant_refund_groups, public.tenant_refund_requests, public.tenant_refund_events to service_role;
grant usage,select on sequence public.tenant_refund_events_id_seq to service_role;

create function public.enqueue_tenant_refund(p_order uuid,p_target integer,p_actor text) returns public.tenant_refund_requests
language plpgsql security invoker set search_path=public as $$
declare o public.tenant_payment_orders; r public.tenant_refund_requests;
begin
 select * into strict o from public.tenant_payment_orders where id=p_order for update;
 if o.state<>'paid' or p_target<=0 or p_target>(o.quote->>'totalCents')::integer then raise exception 'Invalid refund approval'; end if;
 select * into r from public.tenant_refund_requests where order_id=o.id and target_cents=p_target;
 if found then return r; end if;
 insert into public.tenant_refund_requests(order_id,site_id,sandbox,account_id,currency,target_cents,approved_by)
 values(o.id,o.site_id,o.sandbox,o.account_id,o.currency,p_target,p_actor) returning * into r;
 insert into public.tenant_refund_events(request_id,status) values(r.id,'queued');
 insert into public.tenant_refund_groups(sandbox,account_id,currency) values(o.sandbox,o.account_id,o.currency) on conflict do nothing;
 return r;
end $$;

create function public.claim_tenant_refund_group(p_sandbox boolean,p_account text,p_currency text,p_token uuid,p_force boolean default false) returns boolean
language plpgsql security invoker set search_path=public as $$
begin
 if p_force and not p_sandbox then raise exception 'Forced runs require sandbox'; end if;
 update public.tenant_refund_groups set lease_token=p_token,lease_until=now()+interval '5 minutes'
 where sandbox=p_sandbox and account_id=p_account and currency=p_currency
 and (lease_until is null or lease_until<now()) and (p_force or next_run_at<=now());
 return found;
end $$;
create function public.transition_tenant_refund(p_id uuid,p_token uuid,p_status text,p_attempt uuid,p_reason text) returns public.tenant_refund_requests
language plpgsql security invoker set search_path=public as $$
declare r public.tenant_refund_requests;
begin
 select q.* into strict r from public.tenant_refund_requests q join public.tenant_refund_groups g
 on g.sandbox=q.sandbox and g.account_id=q.account_id and g.currency=q.currency
 where q.id=p_id and g.lease_token=p_token and g.lease_until>now() for update of g,q;
 if r.status in ('succeeded','cancelled') then return r; end if;
 update public.tenant_refund_requests set status=p_status,attempt_id=p_attempt,last_error=p_reason,updated_at=now() where id=p_id returning * into r;
 insert into public.tenant_refund_events(request_id,status,attempt_id,reason) values(r.id,r.status,r.attempt_id,r.last_error);
 update public.tenant_refund_groups set lease_until=now()+interval '5 minutes' where sandbox=r.sandbox and account_id=r.account_id and currency=r.currency and lease_token=p_token;
 return r;
end $$;
create function public.finish_tenant_refund_group(p_sandbox boolean,p_account text,p_currency text,p_token uuid) returns void
language plpgsql security invoker set search_path=public as $$
begin
 update public.tenant_refund_groups set next_run_at=now()+interval '24 hours',lease_token=null,lease_until=null
 where sandbox=p_sandbox and account_id=p_account and currency=p_currency and lease_token=p_token;
end $$;
revoke all on function public.enqueue_tenant_refund(uuid,integer,text), public.claim_tenant_refund_group(boolean,text,text,uuid,boolean), public.transition_tenant_refund(uuid,uuid,text,uuid,text),public.finish_tenant_refund_group(boolean,text,text,uuid) from public,anon,authenticated;
grant execute on function public.enqueue_tenant_refund(uuid,integer,text), public.claim_tenant_refund_group(boolean,text,text,uuid,boolean), public.transition_tenant_refund(uuid,uuid,text,uuid,text),public.finish_tenant_refund_group(boolean,text,text,uuid) to service_role;
