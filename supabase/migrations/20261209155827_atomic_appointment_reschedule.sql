-- Validated on isolated PostgreSQL 17 with synthetic records. Hosted application remains gated.
-- Private trigger functions need owner visibility solely for conflict checks across RLS rows.
-- They do not grant callers any new write/read access; normal table RLS still authorizes NEW/OLD.
create schema if not exists stemfra_private;
revoke all on schema stemfra_private from public,anon,authenticated,service_role;
-- Acquire one scheduling mutex BEFORE row locks or row trigger checks. A row-level
-- table-lock upgrade deadlocks when simultaneous INSERTs already hold RowExclusive.
-- Use the same mutex for metadata/status writes so they cannot invert RPC row locks.
-- This conservative global scheduling lock can be narrowed only with equivalent tests.
create function stemfra_private.lock_appointment_schedule() returns trigger
language plpgsql security invoker set search_path=pg_catalog as $$
begin
 perform pg_advisory_xact_lock(1835365484,1);
 return null;
end $$;
revoke all on function stemfra_private.lock_appointment_schedule() from public,anon,authenticated,service_role;
create trigger lock_appointment_schedule before insert or update or delete on public.site_bookings for each statement execute function stemfra_private.lock_appointment_schedule();
create trigger lock_class_schedule before insert or update or delete on public.site_class_sessions for each statement execute function stemfra_private.lock_appointment_schedule();

-- Serialize appointment writes and check overlaps at the actual write, not just UI preview.
create function stemfra_private.guard_appointment_slot() returns trigger language plpgsql security definer set search_path=pg_catalog as $$
begin
 if tg_op='UPDATE' and new.starts_at is not distinct from old.starts_at and new.ends_at is not distinct from old.ends_at and new.team_member_id is not distinct from old.team_member_id and new.status is not distinct from old.status and new.site_id is not distinct from old.site_id and new.class_session_id is not distinct from old.class_session_id then return new; end if;
 if new.class_session_id is not null or new.team_member_id is null or new.status not in ('confirmed','pending_payment') then return new; end if;
 if current_setting('transaction_isolation') not in ('read committed','read uncommitted') then raise exception 'Retry scheduling in a fresh read-committed transaction' using errcode='40001'; end if;
 perform pg_advisory_xact_lock(1835365484,1);
 if exists(select 1 from public.site_bookings b where b.site_id=new.site_id and b.team_member_id=new.team_member_id and b.id<>new.id and b.status<>'canceled' and b.starts_at<new.ends_at and b.ends_at>new.starts_at) then
  raise exception 'That appointment time is no longer available' using errcode='23505';
 end if;
 if exists(select 1 from public.site_class_sessions c where c.site_id=new.site_id and c.team_member_id=new.team_member_id and c.status<>'canceled' and c.starts_at<new.ends_at and c.ends_at>new.starts_at) then raise exception 'Team member is teaching a class' using errcode='23505'; end if;
 return new;
end $$;
create trigger guard_appointment_slot before insert or update of starts_at,ends_at,team_member_id,status,site_id,class_session_id on public.site_bookings for each row execute function stemfra_private.guard_appointment_slot();

create function public.reschedule_site_appointment(p_booking uuid,p_site uuid,p_expected_start timestamptz,p_expected_team uuid,p_expected_metadata jsonb,p_start timestamptz,p_team uuid) returns public.site_bookings
language plpgsql security invoker set search_path=public as $$
declare b public.site_bookings; z text; d integer; finish timestamptz; local_day date; reference_time timestamptz;
begin
 if current_setting('transaction_isolation') not in ('read committed','read uncommitted') then raise exception 'Retry scheduling in a fresh read-committed transaction' using errcode='40001'; end if;
 perform pg_advisory_xact_lock(1835365484,1);
 select * into strict b from public.site_bookings where id=p_booking and site_id=p_site for update;
 if b.status<>'confirmed' or b.class_session_id is not null or b.starts_at<=now() or p_start<=now() or b.starts_at is distinct from p_expected_start or b.team_member_id is distinct from p_expected_team or b.metadata is distinct from p_expected_metadata then raise exception 'The appointment changed'; end if;
 select coalesce(time_zone,'UTC') into strict z from public.sites where id=p_site;
 d=coalesce(b.duration_minutes,extract(epoch from (b.ends_at-b.starts_at))::integer/60);
 if d<=0 then raise exception 'Invalid appointment duration'; end if;
 finish=p_start+make_interval(mins=>d); local_day=(p_start at time zone z)::date;
 if p_team is not null then
  if not exists(select 1 from public.site_team_members m join public.site_team_service_links l on l.team_member_id=m.id where m.id=p_team and m.site_id=p_site and m.is_active and l.site_id=p_site and l.service_id=b.service_id) then raise exception 'Team member is not qualified'; end if;
  if exists(select 1 from public.site_availability_rules r where r.site_id=p_site and r.team_member_id=p_team and r.is_active and r.rule_type in ('time_off','date_override') and local_day between r.start_date and coalesce(r.end_date,r.start_date)) then raise exception 'Team member is unavailable'; end if;
  if not exists(select 1 from public.site_availability_rules r where r.site_id=p_site and r.team_member_id=p_team and r.is_active and r.rule_type='weekly_recurring' and r.day_of_week=extract(dow from local_day) and p_start>=((local_day+r.start_time::time) at time zone z) and finish<=((local_day+r.end_time::time) at time zone z)) then raise exception 'Outside working hours'; end if;
  if exists(select 1 from public.site_class_sessions c where c.site_id=p_site and c.team_member_id=p_team and c.status<>'canceled' and c.starts_at<finish and c.ends_at>p_start) then raise exception 'Team member is teaching a class'; end if;
 end if;
 reference_time=least(b.starts_at,p_start,coalesce((b.metadata->>'refund_policy_starts_at')::timestamptz,b.starts_at));
 update public.site_bookings set starts_at=p_start,ends_at=finish,team_member_id=p_team,
 metadata=coalesce(b.metadata,'{}'::jsonb)||jsonb_build_object('refund_policy_starts_at',reference_time),
 reminder_24h_sent_at=case when b.starts_at=p_start then b.reminder_24h_sent_at else null end,
 reminder_2h_sent_at=case when b.starts_at=p_start then b.reminder_2h_sent_at else null end
 where id=b.id returning * into b;
 return b;
end $$;
revoke all on function public.reschedule_site_appointment(uuid,uuid,timestamptz,uuid,jsonb,timestamptz,uuid) from public,anon,authenticated;
grant execute on function public.reschedule_site_appointment(uuid,uuid,timestamptz,uuid,jsonb,timestamptz,uuid) to service_role;
revoke all on function stemfra_private.guard_appointment_slot() from public,anon,authenticated,service_role;

-- Class creation/moves share the booking lock so they cannot race an appointment move.
create function stemfra_private.guard_class_appointment_slot() returns trigger language plpgsql security definer set search_path=pg_catalog as $$
begin
 if new.team_member_id is null or new.status='canceled' then return new; end if;
 if tg_op='UPDATE' and new.starts_at is not distinct from old.starts_at and new.ends_at is not distinct from old.ends_at and new.team_member_id is not distinct from old.team_member_id and new.status is not distinct from old.status and new.site_id is not distinct from old.site_id then return new; end if;
 if current_setting('transaction_isolation') not in ('read committed','read uncommitted') then raise exception 'Retry scheduling in a fresh read-committed transaction' using errcode='40001'; end if;
 perform pg_advisory_xact_lock(1835365484,1);
 if exists(select 1 from public.site_bookings b where b.site_id=new.site_id and b.team_member_id=new.team_member_id and b.class_session_id is null and b.status<>'canceled' and b.starts_at<new.ends_at and b.ends_at>new.starts_at) then raise exception 'Team member has an appointment at that time' using errcode='23505'; end if;
 return new;
end $$;
create trigger guard_class_appointment_slot before insert or update of starts_at,ends_at,team_member_id,status,site_id on public.site_class_sessions for each row execute function stemfra_private.guard_class_appointment_slot();
revoke all on function stemfra_private.guard_class_appointment_slot() from public,anon,authenticated,service_role;
