alter table public.tenant_refund_requests add column approval_key uuid not null default gen_random_uuid() unique;
drop function public.enqueue_tenant_refund(uuid,integer,text);
create function public.enqueue_tenant_refund(p_order uuid,p_target integer,p_actor text,p_key uuid) returns public.tenant_refund_requests
language plpgsql security invoker set search_path=public as $$
declare o public.tenant_payment_orders; r public.tenant_refund_requests;
begin
 select * into strict o from public.tenant_payment_orders where id=p_order for update;
 select * into r from public.tenant_refund_requests where approval_key=p_key;
 if found then
  if r.order_id<>p_order then raise exception 'Approval key mismatch'; end if;
  return r;
 end if;
 if o.state<>'paid' or p_target<=0 or p_target>(o.quote->>'totalCents')::integer then raise exception 'Invalid refund approval'; end if;
 select * into r from public.tenant_refund_requests where order_id=o.id and target_cents=p_target;
 if found then return r; end if;
 if exists(select 1 from public.tenant_refund_requests where order_id=o.id and status not in ('succeeded','cancelled')) then raise exception 'A refund is already queued for this payment'; end if;
 insert into public.tenant_refund_requests(order_id,site_id,sandbox,account_id,currency,target_cents,approved_by,approval_key)
 values(o.id,o.site_id,o.sandbox,o.account_id,o.currency,p_target,p_actor,p_key) returning * into r;
 insert into public.tenant_refund_events(request_id,status) values(r.id,'queued');
 insert into public.tenant_refund_groups(sandbox,account_id,currency) values(o.sandbox,o.account_id,o.currency) on conflict do nothing;
 return r;
end $$;
revoke all on function public.enqueue_tenant_refund(uuid,integer,text,uuid) from public,anon,authenticated;
grant execute on function public.enqueue_tenant_refund(uuid,integer,text,uuid) to service_role;
