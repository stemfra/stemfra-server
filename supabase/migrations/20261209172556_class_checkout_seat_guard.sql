-- Same statement-level scheduling mutex as appointment writes. Private visibility
-- is required to count seats hidden by RLS, without granting read access to clients.
create function stemfra_private.guard_class_seat() returns trigger
language plpgsql security definer set search_path=pg_catalog as $$
declare c public.site_class_sessions;
begin
 if new.class_session_id is null or new.status not in ('confirmed','pending_payment') then return new; end if;
 if current_setting('transaction_isolation') not in ('read committed','read uncommitted') then raise exception 'Retry scheduling in a fresh read-committed transaction' using errcode='40001'; end if;
 perform pg_advisory_xact_lock(1835365484,1);
 select * into c from public.site_class_sessions where id=new.class_session_id and site_id=new.site_id;
 if not found or c.status<>'scheduled' or c.service_id is distinct from new.service_id or c.team_member_id is distinct from new.team_member_id or c.starts_at is distinct from new.starts_at or c.ends_at is distinct from new.ends_at then raise exception 'Class session changed' using errcode='23505'; end if;
 if (select count(*) from public.site_bookings b where b.class_session_id=c.id and b.id<>new.id and b.status<>'canceled')>=c.capacity then raise exception 'That class is full' using errcode='23505'; end if;
 if exists(select 1 from public.site_bookings b where b.class_session_id=c.id and b.customer_id=new.customer_id and b.id<>new.id and b.status<>'canceled') then raise exception 'You already have a booking or checkout for this class' using errcode='23505'; end if;
 return new;
end $$;
revoke all on function stemfra_private.guard_class_seat() from public,anon,authenticated,service_role;
create trigger guard_class_seat before insert or update of class_session_id,site_id,customer_id,service_id,team_member_id,starts_at,ends_at,status on public.site_bookings for each row execute function stemfra_private.guard_class_seat();
-- New class checkout fails closed until this guard migration is installed.
create function public.class_checkout_ready() returns boolean language sql security invoker set search_path=pg_catalog as $$ select true $$;
revoke all on function public.class_checkout_ready() from public,anon,authenticated;
grant execute on function public.class_checkout_ready() to service_role;
