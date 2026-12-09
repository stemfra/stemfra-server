-- Do not let a legacy cleanup job release a slot while a tenant charge outcome is unknown.
create function public.tenant_payment_pending_guard() returns trigger language plpgsql set search_path=public as $$
begin
 if old.status='pending_payment' and new.status='canceled' and exists(
  select 1 from public.tenant_payment_orders o where o.booking_id=old.id and o.state in ('processing','review')
 ) then
  raise exception 'Reconcile connected payment before releasing appointment' using errcode='23514';
 end if;
 return new;
end $$;
revoke all on function public.tenant_payment_pending_guard() from public,anon,authenticated;
grant execute on function public.tenant_payment_pending_guard() to service_role;
create trigger tenant_payment_pending_guard before update of status on public.site_bookings for each row execute function public.tenant_payment_pending_guard();
