-- These are internal row triggers, not callable RPCs. The parent booking
-- write remains subject to its existing RLS. Only the guarded private-table
-- lookups run as the function owner; browser roles receive no payment-table grants.
alter function public.tenant_payment_slot_guard() security definer;
alter function public.tenant_payment_slot_guard() set search_path='';
alter function public.tenant_payment_pending_guard() security definer;
alter function public.tenant_payment_pending_guard() set search_path='';
revoke all on function public.tenant_payment_slot_guard() from public,anon,authenticated;
revoke all on function public.tenant_payment_pending_guard() from public,anon,authenticated;
