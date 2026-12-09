# Front Desk checkout handoff, 9 December 2026

## Implemented locally

Paid appointment and class summaries offer Pay at venue unless the business explicitly requires prepayment, and Pay online now when the existing tenant Whop seller and collection gates allow it. Pay at venue uses the retained server booking selection and an explicit payment action; an ordinary model confirmation cannot accidentally book a paid service. Free booking behavior stays in chat.

Pay online now transfers the canonical service/staff/date/time or class-session selection, name, email, phone and notes through same-origin sessionStorage to `/checkout`. Only an opaque handoff ID and the existing tenant preview query appear in the URL. All seven business templates mount the route inside their existing branded layout. This includes multi-service templates: the handoff renders the existing TenantCardCheckout directly rather than using their legacy grouped payment route. Provider-controlled card fields, billing UI, policy acceptance, authentication return, reconciliation and shared confirmation design are reused. Expired/failed checkout restarts return to booking selection. StrictMode and refresh reuse the same order ID/key. No new hosted-checkout fallback.

Refund requests and paid-booking cancellations in chat point to the secure link in the booking confirmation email; customers can request a replacement email from Manage booking. No chat refund submission. Unpaid verified cancellation and the existing rescheduling rules remain. Legacy Stripe completion compatibility remains, but new chat summaries no longer create Stripe payment cards.

## Class holds and database guard

Tenant checkout validates the service is active/bookable and the selected class belongs to the same site/service and is scheduled in the future. It creates a pending_payment class seat with an expiry, without confirmation emails or a paid status. The core rechecks the expected service; the database checks canonical class time/staff/service and serializes capacity and duplicate-customer checks using the already installed scheduling mutex. Successful payment uses existing idempotent finalization and booking-management email links.

`supabase/migrations/20261209172556_class_checkout_seat_guard.sql` was generated with the installed Supabase CLI and validated ONLY on disposable local PostgreSQL17. It was subsequently applied to shared Supabase with explicit authorization; see Hosted migration below. Private RLS-visible guard functions have fixed pg_catalog search paths and no client EXECUTE; the readiness RPC is service-role-only. Front Desk only offers online class payment when this RPC confirms readiness; online class start also checks it and fails closed without the migration. Production payments activation remains pending.

## Fresh checks

- Full platform workspace typecheck passed; syntax and both repository diff checks passed.
- 72 isolated application regression tests passed, covering checkout/class holds, selection preservation, venue completion, refund referrals, cancellation, reconciliation and rescheduling. Follow-up handoff tests passed after carrying notes/currency through the summary.
- 24 real PostgreSQL tests passed. Last-seat race: one pending hold, one conflict; confirmation retained the seat, cancellation released it. Duplicate customer, cross-tenant and RLS-hidden seats were rejected. Guard/readiness privileges checked. Disposable clusters stopped.
- Actual shared FrontDeskChat and TenantCardCheckout components exercised at localhost5197 with isolated synthetic API responses outside the product source. Appointment and class online actions both reached the existing billing UI with UI Review and the supplied email prefilled. Class fixture returned CAD, appointment USD. Refresh retained details. Two flows and one refresh produced exactly two starts/two orders, proving StrictMode/reload did not submit extra starts. No Continue/Submit Payment action used.
- Actual Smart Site `/checkout?site=sandbox-review-barbershop` without a transfer showed the safe unavailable-link state inside its real navbar/footer.

The UI fixture is explicitly labelled synthetic and cannot submit payments, refunds or appointments. It is not an enabled-tenant integration acceptance. The shared test site's Front Desk remains disabled and its entitlement/payment flags were not changed. No real/shared appointment, customer, order, email, charge, cancellation or refund created in this work. No hosted schema mutation, push or deployment.

## Remaining acceptance gates

The migration rollout and enabled Business sandbox handoff checks are now complete; see Actual Business account acceptance below. An actual provider-paid appointment/class and resulting email delivery have not been exercised for this change. Production activation and provider transactions remain separate gates.

## Local review

Local API4059 runs with jobs, owner SMS, webhook queue and reconciler disabled. Smart Site5185 remains running. The temporary fixture server localhost5197 is outside the repositories at `/tmp/stemfra-frontdesk-preview/server.mjs`; its live browser tabs show appointment/class billing. It can be stopped after UI review without affecting product servers. No fixture route/control was added to a template.

## Hosted migration, 9 December 2026

Applied class_checkout_seat_guard to verified stemfra-ops project acxepovfklgthxmteqxr as20261209172556. Local migration/test reference renamed to match; SQL bytes unchanged. SHA2563bb45c5c36ba2ce102320342b3c624cb98a1e54c59aca98d2c642b2f0e440dda. Hosted/local guard body MD5 both7ffb5efe52a13853a4949962712132ba. Readiness true, trigger enabled, private fixed searchpath/no client EXECUTE, readiness service-only. Security advisor categories unchanged.

Actual enabled Business checkout acceptance is still pending: the only sandbox merchant is attached to the Basic, Front-Desk-disabled test site. Automatic approval review rejected temporarily changing its entitlement/enablement and inserting a test class; the transaction did not run. Explicit approval requested. Production payment flags unchanged; no appointments, orders, payments, refunds or emails created in this step. The external preview's yellow testing label was removed at Peter's request, verified in browser. The template source never contained that label; remaining synthetic preview is not evidence of actual-account checkout acceptance.

## Actual Business account acceptance

Peter explicitly approved temporary Business entitlement/Front Desk enablement and adding a test class after the initial approval-review rejection. The scoped transaction then succeeded. Used Sandbox Review Barbershop, existing sandbox merchant, actual local Business barbers template5174/API4059 and unchanged production customer components. Corrected only the ignored local VITE_SERVER_URL to4059 because5174 previously targeted4000; no source fallback or environment-specific copy added.

- Appointment: real chat summary for Men's haircut, Peter,22December2026 10AM NewYork; both payment choices shown. Online action carried Sandbox Customer/email to shared billing. Refresh preserved details; billing Continue returned real sandbox$40USD quote with$0tax and mounted card fields. Submit Payment remained disabled, no card data or acceptance submitted.
- Class: real calendar for one-seat Checkout QA class,21December10AM Peter; clicked session and Select this time, filled the existing details form, chose Pay online now. Shared billing prefilled name/email, refresh reused the order, Continue returned$25USD/$0tax and actual provider card fields. No payment submitted.
- URL query keys onlysite/handoff. Two flows plus refresh produced exactly2orders/2pending holds, no duplicate checkout. Both payment_id/attempt/confirmation_sent_at null. Temporary class seat genuinely held in Supabase.
- Order8535370c-70de-4a5b-8b34-2f762c436ade linked appointmenthold1f857746-5ac7-464f-a503-7e06b9dfbf7b. Classorder242517a8-b51f-490c-87d7-04366ac1aaa8 linked hold9cf5b79e-16f5-43b4-bdbf-953f60227540/session4efd1e1f-2e82-423e-87cb-355fe2aa6d9b/service575b9c1b-3fd4-42f1-858d-4b9f77661a0a.
- Expired only these2unused sandbox holds using the existing checkout expiry engine after checking sandboxtrue/paymentnull/attemptnull. Orders nowexpired, pending booking rows safelycanceled/failed, no refund path. Archived testclass/service, restored subscription planmanaged_website_basic and themefrontdeskfalse. Fresh browser homepage shows no Chatbutton or testclass. Site productionpayments_enabled remainsfalse; originalsandboxcollectiontrue binding unchanged. Existing15December paid booking and18December1PM pay-at-venue QA booking remainconfirmed at original times.

Re-ran all24 isolated PostgreSQL tests successfully with the hosted-matching migration filename. Actual-account appointment/class handoff acceptance COMPLETE. No provider payment, refund, confirmation email, existing appointment change, app deployment or push. Production activation remains pending. Kept checkout tabs for UI review; holds are expired, so the forms cannot submit against an active booking hold. Existing synthetic review at5197 is not used as acceptance evidence.
