# Customer booking management and automatic cancellation refunds

Local implementation, 9 December 2026. Production payments activation remains pending. No push, deployment, hosted schema change, email dispatch, booking cancellation or financial refund was performed during this implementation.

## Customer entry points

All seven active website templates now mount the shared `/manage-booking` page and include a footer entry. Gyms remains the deferred placeholder. The page reuses checkout styling and provides email-link recovery, a cancellation preview, explicit confirmation and date/available-time rescheduling. Preview tenant query parameters are preserved on the new footer link.

Initial appointment confirmations, salon visit confirmations (one link per appointment), class confirmations, resends and reschedule emails include signed management links when enabled. Links use a URL fragment and contain booking/site/customer identifiers, an expiry and a purpose-specific HMAC, without customer email. The server requires a configured signing secret of at least 32 characters; there is no fallback secret. Opening a link or loading status cannot cancel a booking. Only a confirmed POST can change it.

The recovery form gives the same response for unknown and known email addresses, scopes lookup to the business, escapes email pattern characters and limits requests using the existing per-instance client-IP approach. It sends to the stored booking email, never an arbitrary recipient.

Front Desk retains its existing enabled-site and verified-member boundaries. Verified customers see their policy refund before cancellation. A short-lived server-owned preview requires another confirmation if the amount changes or the server restarts. Unverified visitors receive a management-page button and verify ownership through email; the chatbot cannot cancel on the strength of a typed name/email alone.

## Automatic customer refunds

The canonical paid order and accepted policy snapshot determine the amount. At least 24 hours' notice gives 100%; late cancellation uses the agreed percentage (current Moderate 75%, Strict 50%). No-show rates remain separate (Moderate 50%, Strict 0%). Business cancellation and owner waivers retain their existing flows.

Cancellation status, the frozen policy decision and an automatic-refund outbox marker are saved together with a metadata/status comparison. A stable decision UUID becomes the queue approval key. Queue unavailability leaves a durable pending marker for recovery in the existing queue sweep. Repeated and concurrent cancellation requests reuse that decision, and cancellation notifications/audit entries are emitted only for the first transition. No business approval is required for these eligible customer decisions.

The queue works with a cumulative refund target, subtracting authoritative provider refunds before calculating what remains. Existing database order locking, unique approval keys, unique order/target pairs, one-active-request constraint, merchant/currency worker lease and adapter idempotency fences remain in place. An uncertain provider response is reconciled rather than blindly submitted again. Waiting for funds is distinct from a completed refund. Money is never marked refunded just because cancellation was accepted.

Historical paid bookings without a verifiable accepted policy fail closed to business review. Existing cancelled/manual obligations are not automatically enrolled retroactively. Old confirmation emails cannot be rewritten; customers can request a new link from the website.

## Owner refund dropdown

The existing custom CMS Select offers Full, Moderate, Strict and Custom. Only Custom reveals an amount entry. Full and percentage choices represent cumulative targets on the original payment; Custom is an additional amount capped by the remaining provider balance. The matching accepted policy percentage is preserved; the other preset comes from the server. No-show bookings use no-show percentages. The original payment currency remains authoritative. Owner overrides do not change the customer's automatic cancellation policy.

## Rescheduling

The existing member reschedule core is shared by email links and Front Desk. It now checks availability/working rules, includes payment holds in the conflict check, preserves booking duration and uses a status/start/metadata comparison before saving. A reschedule preserves the earliest cancellation reference time, so moving an appointment later cannot reopen a free-cancellation window. Class sessions require cancelling and booking a new class rather than shifting their clock.

This is not a new atomic database scheduler: the existing cross-booking check/write race is not claimed solved. A database scheduling concurrency review remains a release gate before broader rescheduling activation. No new schema was applied.

## Environment and activation

- `CUSTOMER_BOOKING_MANAGEMENT_ENABLED`: gates public management endpoints and email links.
- `CUSTOMER_AUTO_REFUNDS_ENABLED`: enables automatic customer obligations and outbox recovery.
- `BOOKING_MANAGE_TOKEN_SECRET`: server-only signing secret, at least 32 characters.
- `BOOKING_MANAGE_PUBLIC_ORIGIN`: optional configured origin override for isolated environments; otherwise use the tenant domain. Production rejects localhost/plain HTTP. Local override uses the configured localhost template origin.
- Existing tenant payment, sandbox, refund queue and worker switches still apply. Production examples default the two new capability switches to false.

The local API has self-service enabled with a private ignored signing secret. Operational background jobs, SMS, webhook queue and tenant reconciler remain disabled on that API. No forced refund sweep was run and the prior approved USD40 refund was left untouched. A separately running worker needs its own explicit configuration/restart before exercising the new automatic recovery path.

## Verification and remaining acceptance

Local isolated checks cover policy boundaries, accepted snapshot preservation, tampered/expired/cross-tenant/customer links, POST confirmation, concurrent/replayed cancellation, stable outbox retries, original-currency binding, cumulative targets, worker concurrency, existing refunds, timeout/crash recovery and Front Desk identity/changed-amount confirmation. Provider and mailer doubles perform no external operations.

Browser checked the custom owner menu, Moderate 75% producingUSD30 fromUSD40, Custom revealing the amount field, and the shared management page's email recovery UI. No Approve refund, Cancel appointment or Send booking link submission was made against hosted data. The local public endpoint rejected an invalid token. Full workspace typecheck, CMS recheck and Smart shared-page recheck passed; final check totals are recorded in the handoff.

Actual email delivery to a signed-link journey, a real cancellation/reschedule through that link, a funded automatic provider refund and its signed-event/report reconciliation remain acceptance gates. This local implementation and isolated duplicate tests do not prove a successful financial refund. Production activation remains pending.

Final evidence:45 focused cancellation/queue/Front Desk/token checks plus17 financial checks passed. The financial projection now compares/retries metadata so concurrent provider readback preserves a newly saved cancellation outbox. Full workspace typecheck and focused CMS/Smart rechecks passed.

## Signed-link browser preview, 9 December 2026

Opened the local customer view using the real confirmation-email link generator for the existing paid sandbox appointment on15December at09:00 NewYork. The initial page shows Reschedule and Cancel appointment. Cancel appointment only loads a preview; it displayedUSD40 (100%), the agreed-policy/timing guidance, Keep appointment and Confirm cancellation. The final confirmation was not clicked. No mail, booking update, queue entry or refund submission. Temporary localhost launcher closed after opening the page, without printing the bearer token or signing secret. Actual delivered-email and financial acceptance remain pending.

## Business website branding, 9 December 2026

The management page now uses the existing business website navbar/footer across all seven active templates. Six branded templates retain their Layout and configured logo/name display; Smart Site reuses its homepage header/footer JSX with normal navigation from management routes. The shared card receives the business name and contact destination, inherits website colours/fonts and uses business-coloured primary and outlined cancellation actions. Smart Site retains its established white/black/Arial design. No new generic navbar or independent brand settings were added. Business-local time is presented as a readable clock and city label.

Full workspace typecheck and diff checks passed. Browser verified the existing paid sandbox read-only cancellation preview, Argyle themed recovery screen and390px responsive sizing without horizontal overflow; viewport restored. No email, cancellation, refund, provider action or production activation. Browser checks exercise two template presentations; the remaining active templates are wired to the shared page and typechecked.

## Cancellation-card link simplification, 9 December 2026

At Peter's request, removed Back to website and Contact business from the management card because the website navigation/footer already provide those paths. Policy link moved into the refund explanation before the action buttons. Updated the shared component and removed unused contactHref props from all seven active template routes. Website footer links remain. Existing signed local cancellation preview browser-verified; no cancellation/refund confirmation or provider action. Production activation remains pending.

## Inline policy wording, 9 December 2026

The existing cancellation policy words inside the refund explanation are now linked in purple#6339e6. Removed the additional policy link after the paragraph. Shared across all seven active templates; existing website footer links remain. Browser verified the inline destination and computed colour. Full workspace typecheck passed for the preceding prop/link cleanup; final text/CSS-only refinement browser/diff checked. No financial or cancellation submission; production activation pending.

## Smart Site footer review, 9 December 2026

Survey only, requested by Peter. Reference: https://www.fresha.com/a/grand-central-new-york-230-park-avenue-wbtw1564 (browser redirected to en-GB). Inspected desktop footer visually: pale-grey band with Fresha/app identity, About, For business, Legal and Social columns; separate bottom language/copyright row. No booking or form actions.

Committed Smart footer had business name, copyright, social icons, attribution, Privacy and Terms. Current footer adds Manage booking and Cancellation/refund policy. Existing flex space-between/wrap and15px gap are unchanged. The management route now places the shared footer outside the homepage smart-container, measuring1583px/left0 versus homepage1376px/left104 in the same viewport. It also adds management-only bottom padding. This explains the particularly stretched management-screen footer; policy text alone is not the cause.

Suggested adaptation: preserve existing Smart identity and compact scale, restore container alignment, explicitly group identity/actions/social separately from legal/copyright/attribution. Do not copy Fresha app download/platform marketing columns into a local-business footer. Keep all required policy destinations; a shorter Cancellation policy label could reduce visual weight. Reuse one grouped footer across homepage and management routes with wrapping at narrow sizes. Candidate files are SmartSiteView.jsx and smart-site.css. No implementation approved or performed this turn; no source or financial changes.

## Two-row Smart Site footer, 9 December 2026

Peter approved the footer recommendation. SmartSiteView now uses one shared two-row footer for homepage and management routes. Business name, Manage booking and configured social icons occupy the first row. Copyright, grouped Privacy/Terms/Cancellation policy links and Powered by Stemfra occupy the second. Homepage footer moved outside its main content wrapper so both routes use one contained max-width1440px footer with32px inner desktop padding. Mobile groups stack with wrapping legal links. Existing destinations are retained, including optional omission of tenant-only links for other SmartSiteView consumers. Preview site query parameters are preserved on internal footer links.

Browser checked both desktop routes and matching footer geometry; homepage at390px had no horizontal overflow and showed the stacked groups. Viewport restored. Smart Site/Marketplace typechecks and diff checks passed. No cancellation/refund confirmation, email, provider/backend change, deployment or production activation.

## Rescheduling reuse review, 9 December 2026

Inspection only. Shared BookingForm has service-qualified professional selection, monthly calendar and time slots; it currently finishes by creating/charging a new booking, so rescheduling must reuse its selectors in an explicit edit mode instead. Current customer management changes day/time for existing staff only. CMS RescheduleDialog edits date/time with duration preservation, confirmed-booking conflicts, optional audit reason and group warning; separate ChangeStaffDialog and calendar drag support qualified staff swaps. Reminder handling/audit/email requests exist in the CMS mutation. None of these observations constitutes a fresh live reschedule acceptance.

Gaps: CMS conflict guards query confirmed bookings, not working rules/time off/payment holds; customer day availability checks working windows/time off and non-cancelled bookings, with a final confirmed/hold overlap check, but cannot change staff. No generic assigned-task input was found in this availability path, and scheduled-class occupancy is not a separately checked source. Original booking month availability is not reschedule-aware for excluding the existing booking or retaining its original duration. Cross-booking atomicity remains open.

The frozen original cancellation deadline is applied by the customer/member/Front Desk core, while CMS reschedule writes timestamps directly without preserving that reference. Its business rule needs alignment before simply removing its explanatory text. Proposed customer flow: current professional preselected, allow an explicit qualified replacement if desired, original calendar/day/time controls, before/after review, then update the existing booking without recollecting customer details or payment. No application changes approved or made during this review; production activation pending.

## Shared booking-widget rescheduling, 9 December 2026

Implemented customer team/date/time/review using selectors extracted from the original BookingForm. Current qualified staff is preselected, solo teams skip staff selection, and the monthly calendar/time controls are the same components used for initial booking. Service, customer, duration and payment are retained. All active templates inherit the shared BookingManagement flow and their existing business chrome. Before opening rescheduling, status is refreshed. Grouped appointments warn that only the selected booking moves.

Customer/member/Front Desk rescheduling core and CMS reschedule/staff/calendar mutations now share a server engine. It checks active qualified tenant staff, working windows, time off, existing appointments/payment holds, scheduled classes, original duration and stale starts. Availability excludes the booking being moved. Month queries fail closed on errors. CMS conflict-check errors also disable Save. The original cancellation reference is preserved by the prepared atomic database operation; no refund is triggered by rescheduling.

Validation: full platform workspace typecheck passed; 57 isolated scheduling/cancellation/refund/auth/financial tests passed together, plus the subsequently added explicit-reschedule-confirmation test (10 scheduling/route tests passed on rerun). Local Smart Site browser reached calendar, time and before/after review for original15 December2026 09:00 versus proposed16 December10:00, Peter Okeme. Confirm new appointment was NOT clicked. No appointment, cancellation, refund, email, provider or hosted database mutation was performed. Local API4059 restarted with background jobs/SMS disabled. Production payments activation remains pending; no push/deploy.

Remaining gate: `20261209160000_atomic_appointment_reschedule.sql` is a local migration ONLY. No local PostgreSQL/Docker executable was available to validate SQL/concurrent writes, and it was not applied to a hosted database. Save fails closed without this RPC. Validate schema compatibility, concurrent booking/class writes, deadlock/retry behaviour, accepted-policy reference preservation and permissions on an isolated database before enabling saves/release. Browser acceptance covers read-only single-staff desktop flow; multi-staff is unit checked, not exercised against a multi-staff browser tenant. CMS server checks are implemented/typechecked, but no CMS save was submitted. Generic task blocking remains unsupported because no task scheduling source exists in this path.


## Isolated database validation, 9 December 2026

The earlier local SQL-validation gate is complete:21 real PostgreSQL tests passed after fixing RLS visibility, snapshot and lock-order gaps, plus58 application regressions. See [database acceptance](RESCHEDULING_DATABASE_ACCEPTANCE_2026-12-09.md) for scope, repeat command, evidence and limitations. The shared Supabase migration remains unapplied and production activation pending. No shared appointment/refund was submitted.

## Hosted rescheduling verification, 9 December 2026

Peter authorized the shared migration and new test-booking save. Migration20261209155827 is applied; all four function bodies match local validation. Customer browser saves on the new labelled pay-at-venue fixture succeeded, original cancellation reference retained, stale retry rejected409, and stale success heading fixed across shared templates. See [hosted acceptance](RESCHEDULING_DATABASE_ACCEPTANCE_2026-12-09.md#hosted-migration-and-browser-verification-9-december-2026). Production payments activation remains pending. No charge/refund or application deployment.

## Follow-up acceptance, 9 December 2026

[CMS/mobile/email/Front Desk acceptance](BOOKING_FOLLOWUP_ACCEPTANCE_2026-12-09.md): actual CMS time/staff changes verified on QA booking, temporary staff removed, mobile preview and delivered email link verified. Stale CMS candidates and Front Desk legacy preview/prompt gaps fixed.68 isolated tests passed. No provider refund, production payments activation still pending.
