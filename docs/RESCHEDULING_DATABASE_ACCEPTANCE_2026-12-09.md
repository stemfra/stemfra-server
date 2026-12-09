# Rescheduling database acceptance, 9 December 2026

## Scope and outcome

Validated the rescheduling migration against native PostgreSQL17.7 in disposable, Unix-socket-only local clusters. All21 real-database tests passed. The58 isolated application scheduling/cancellation/refund/auth/financial regression tests also passed. No hosted DDL/DML, existing appointment changes, emails, cancellations, refunds, deployment, or production activation occurred. Peter clarified existing bookings are test bookings; they were still preserved for UI review.

Read-only catalog inspection matched the server's configured Supabase project to the connected Stemfra Ops project. Copied column types, defaults, nullability and primary/check/unique constraints for the six referenced tables into a schema-only fixture. No hosted rows were copied. Fixture deliberately omits foreign keys to unrelated customer/company/service tables and full hosted policies/triggers. RLS tests add restrictive synthetic policies to prove hidden conflict detection and retained table authorization. This is not a full Supabase restoration or hosted integration acceptance.

## Failures found and fixed

Initial database run:10 passed,2 failed. Invoker-only conflict triggers could miss RLS-hidden bookings; repeatable-read snapshots could accept an overlapping insert. Guards now run as private, tightly scoped definer trigger functions so conflicts are visible, while table RLS still authorizes the caller's write. Functions have a pg_catalog-only search path, no direct role execution grants, and a private schema with no client/service-role USAGE. Public rescheduling RPC remains security invoker and service-role-only. Schedule writes with unsupported snapshot isolation fail closed with40001 instead of relying on a stale view.

Expanded burst exposed7 safely aborted deadlocks in12 simultaneous inserts, caused by row-level table-lock upgrades. Replaced table-lock upgrades with the same transaction-scoped advisory mutex acquired before statement row locks, on booking/class INSERT/UPDATE/DELETE and before RPC row selection. Final burst:1 commit,11 conflict errors23505,0 deadlocks. Retrying a failed insert is also rejected as a conflict. This is intentionally a conservative global scheduling mutex, serializing scheduling writes across tenants; do not narrow its scope without equivalent concurrency tests. It does not remain held across API mail/provider calls, since those occur after the RPC transaction finishes.

Added site/class identity changes to trigger columns and own-row skip checks. Qualification links also explicitly match tenant ID. Existing class enrollment can still share its class session.

## Verified cases

- Migration compiles using actual referenced column types/defaults and relevant constraints.
- Real service-role RPC saves and reads back; shared application rescheduling engine also calls the real local RPC successfully (availability preview is a test double in that integration case; SQL write guards are real).
- Duration, customer, amount, currency, paid status and accepted policy remain unchanged.
- Time moves clear reminder stamps; staff-only moves retain them; subsequent moves preserve the earliest cancellation reference.
- Inactive/foreign staff, outside hours, time off, stale start/metadata/site, existing appointments, pending-payment holds and scheduled classes reject; adjacent slots work.
- Two RPCs targeting one slot, repeated moves of the same booking, booking insert versus move, class insert/update versus move, and concurrent metadata edits cannot overwrite or overlap.
- Non-conflicting staff moves both commit.
- Hidden booking/class conflicts still reject under RLS; private functions cannot be called directly; privileged triggers do not bypass caller table-write authorization.
- Repeatable-read stale snapshots fail closed; transaction rollback restores the appointment and releases the mutex.
- A twelve-connection insertion burst produces one winner, eleven conflicts and zero deadlocks. Failed-request retry creates no duplicate.
- Class enrollment remains compatible and appointments remain blocked by the class.

## Repeat locally

Use a PostgreSQL17+ binary installation, then run from stemfra_server:

```sh
RESCHEDULE_PG_BIN=/path/to/postgresql/bin node scripts/test-reschedule-database.cjs
```

The runner never reads .env or hosted URLs. It creates a fresh private /tmp/stemfra-reschedule-* cluster/database, disables TCP listening, starts PostgreSQL only for the test, and stops it in finally. Test client requires that Unix-socket namespace and the fixed stemfra_reschedule_isolated database. Only synthetic fixture rows are inserted/moved. The SQL test file is explicit opt-in, outside the usual *.test.js regression selection. Do not point it at a shared database.

Homebrew installation failed on this Intel Mac. PostgreSQL17.7 official source archive was SHA256-verified and built into /tmp/stemfra-pg-build/install; no service/autostart was installed. Final stopped test cluster: /tmp/stemfra-reschedule-kg8Syo. Final local TAP logs: /tmp/stemfra-reschedule-db-final.txt and /tmp/stemfra-reschedule-regression.txt. Temporary artifacts are not required source dependencies.

## Remaining release gates

The local database-validation gate is complete. The originally prepared migration was20261209160000_atomic_appointment_reschedule.sql. Peter subsequently authorized hosted application; it is now applied as20261209155827_atomic_appointment_reschedule.sql, with the same SQL bytes. The shared migration/save gate is complete as recorded below. Production payments activation and application deployment remain separate and pending.

## Hosted migration and browser verification, 9 December 2026

Peter explicitly authorized applying the validated migration to Supabase and creating/rescheduling a new test booking, without refunds or production payments activation. Verified configured/connected project stemfra-ops (acxepovfklgthxmteqxr), existing trigger/schema compatibility and pre-change advisor baseline. Applied atomic_appointment_reschedule successfully as version20261209155827. Local SQL filename now matches that recorded version (was20261209160000); SQL bytes unchanged, SHA2565b9d64e5dc42220a3128a2b2b357414fb0d18bb10b89e8f7bff4dea951a06ad8. All four deployed function body hashes match local validated SQL. Four scheduling triggers enabled; RPC security-invoker, service-role EXECUTE only, private functions remain inaccessible to client roles. Post-change security advisor categories/counts unchanged, no new findings.

Created one labelled SQL fixture booking ed013d82-ad69-4e3c-92be-78d15a7dddf8 on Sandbox Review Barbershop, using its existing service/staff/customer. No customer fields changed. Initial17 December2026 10:00 New York,45 minutes,$40 USD pay at venue (payment_status none). Browser exercised actual customer management date/time/review/confirm against localhost5185/API4059 and hosted RPC, moving to18 December11:00. Caught and fixed shared UI stale success heading: callback now updates parent date/staff from saved response. Second move of the SAME new test booking to18 December12:00 verified updated heading without reload. Final DB17:00–17:45UTC, confirmed, same customer/service/staff,45 minutes,4000 cents, payment_status none, currencyUSD, collect_in_person true; original refund_policy_starts_at remains17 December15:00UTC. Two member-reschedule audit entries; zero tenant payment orders. Stale repeated request returned409. Existing paid booking33c66388-cd9e-4e16-b280-e180a1e5ff83 remains15 December14:00UTC, confirmed/paid. No cancellation/refund/charge actions; site payments_enabled remainsfalse. Normal reschedule notifications invoked for client/owner, both the approved test inbox; inbox delivery not checked. Local API owner SMS/background jobs remaindisabled.

All21 isolated PostgreSQL tests passed again using the renamed migration; full platform workspace typecheck and diff checks passed after the display fix. Browser tab25 retained on corrected success screen. Existing58 application regression acceptance from prior step reused (no backend source change this step). Supabase migration/shared test-save gate COMPLETE. Application code remains local, no push/application deployment; production payments activation remains pending. See [database acceptance](RESCHEDULING_DATABASE_ACCEPTANCE_2026-12-09.md#hosted-migration-and-browser-verification-9-december-2026).

Security advisors retained existing counts (17 RLS-without-policy,13 mutable search paths,17 anon-callable and17 authenticated-callable definer functions,1 leaked-password-protection finding). None were introduced by this migration; unrelated remediation was not attempted. [Supabase advisor reference](https://supabase.com/docs/guides/database/database-linter).
