## 2026-12-09 CMS cancellation policy and template coverage

Cancellation and refund policy is now in the CMS Legal group using the existing Privacy Policy section editor, Save/Discard controls, unsaved guard, SEO and live preview. An authenticated, site-scoped idempotent initialiser adds missing pages/sections without replacing owner edits; this avoids a bulk remote migration. Existing and future sites acquire the page when their CMS page list/editor is opened. Six full templates and Smart Site expose the policy route; their own legal-page design and footer are retained. Gyms remains an empty deferred placeholder. Marketplace directory profiles retain their existing separate legal links and do not gain a broken tenant-policy link.

Normal policy pages render the saved published CMS content. New appointment checkouts capture that wording with the numeric refund policy and a content-sensitive version; existing checkout links retain their accepted snapshot. Editing prose does not alter automatic refund percentages: the CMS reminder directs owners to keep wording aligned with Booking settings. No refund calculation, production activation, push or deployment changed.

Browser verified the fresh unpublished acceptance site's CMS editor, a saved text edit surviving reload and appearing in the Barbers tenant page/live preview, then restored the original wording. 32 focused policy/checkout checks passed and the new local CMS endpoint returned401 without authentication. Workspace typechecks passed: the full run found one optional footer-link type mismatch in Marketplace; it was corrected and that workspace passed on rerun. All other workspaces passed the full run. Return to the existing Smart booking payment popup for continued UI review. Full USD40 refund remains pending funds.

## 2026-12-09 Linked tenant cancellation policy

Tenant checkout now retains the required agreement checkbox with a Cancellation and refund policy link instead of the full policy paragraph. The link opens a separate page using each template's existing legal-page layout, preserving checkout progress. All seven booking templates expose /cancellation-policy. Booking links render the policy snapshot captured for that order; a page without an order renders the current business policy. The public endpoint returns legal text/version only, checks site visibility and order/site/environment ownership, and exposes no customer details or checkout credentials. Existing acceptance enforcement is unchanged.

Verified locally: Smart checkout link opened the correct Moderate policy in a separate tab; 15 focused policy tests and the full platform workspace typecheck passed. No card payment submitted, no push/deployment, and production payments activation remains pending. Full USD40 refund acceptance remains pending funds.

## 2026-12-09 Custom billing state/province dropdown

Peter requested no native dropdown in the tenant payment popup. State/province now uses the existing custom country-picker visual pattern: rounded trigger, searchable scrollable menu, selection marker, arrow/Enter selection, Escape dismissal and focus return. Opens upward to remain within the modal. Country remains custom; selecting Canada changes to province options and clears the prior US state. Required-state validation retained through a non-native validation proxy. Approved payment layout and carried name/email preserved. Browser checked state search/keyboard selection, Canadian province menu, country reset and final upward placement. Smart-site typecheck and diff checks passed. No payment submitted, no production activation. Popup retained for review.

## 2026-12-09 Booking customer details carried into payment

Peter requested the approved payment popup retain its design while reusing the first name, last name and email already collected by the booking widget. Shared BookingForm now carries those fields in the order-scoped checkout draft; billing fields initialise from that draft and remain editable. Draft is confined to the existing site/order-bound sessionStorage entry, preserving reload recovery without copying another booking's identity. No server billing/customer contract changed. Earlier checkout holds without this saved customer data cannot recover a prefill from the new code alone.

Payment choices now read exactly Pay online now and Pay at venue, without added descriptions or amounts. Online continuation reads Continue (Continuing… while preparing). Venue booking confirmation behaviour is unchanged. Browser verified a fresh15December09:00USD40hold, order6bc8b193-cfe8-46d5-8216-8bd3cfe2d568: UI/Review and the test inbox carried into billing and survived reload. SMS remained unchecked. No card entered or payment submitted. Smart-site typecheck and diff checks passed. The updated payment popup remains open for Peter's UI review. Local only; production activation remains held.

## 2026-12-09 Consolidated payment acceptance

**Local payment work is accepted within the tested scope. Full USD40 refund acceptance remains pending available funds. Production payments activation remains explicitly pending.** Basic/Standard/Business subscriptions, fresh-account CMS setup, account-correct login handoff, next-renewal plan changes, tenant booking payments, recovery/decline, policy flows, actual Moderate partial refund and daily FIFO queue acceptance are recorded in the consolidated status below. Setup validity is 10 minutes; template offers select Standard USD199. Discovery/demo calls may start.

The [current payment acceptance and release handoff](PAYMENTS_LOCAL_ACCEPTANCE_2026-12-09.md) is the status source of truth. Earlier entries below are historical checkpoints, not additional current blockers. It retains the exact full-refund next action, Strict monetary-variant coverage and external/natural-renewal/design-migration limits. Latest 39 focused checks, full platform typecheck, CMS and Websites builds passed; evidence is carried forward, not rerun for this documentation update. No transaction, balance check, push, deployment or activation occurred.

## 2026-12-09 Basic subscription accepted again; tenant popup uses checkout reference

Basic acceptance: local Pricing Subscribe selected /checkout?plan=basic and USD50 monthly, business type required, no AI inclusion. Started isolated Websites preview5196. API purchase route was disabled by its process configuration; restarted isolated4059 with MANAGED_WEBSITE_PURCHASE_ENABLED=true and WHOP_WEBSITE_CUSTOM_SANDBOX=true, keeping operational jobs/owner SMS/tenant worker in this process off. Separate tenant refund worker remains unchanged. Ignored local CMS_URL and Websites VITE_CMS_URL corrected from HTTP to HTTPSlocalhost5180 to match existing TLS CMS; production configuration untouched. API now session60258; Websites1831; existing CMS67605 and Smart4685.

Submitted one authorised public4242 sandbox subscription, purchase499da565-8190-4905-af99-fc75065959b3. Read-only Whop readback: pay_HhRusbqjglDjYv paid/succeeded USD50, plan_JZ1AoMDCL0M6k, membershipmem_LfLG5HUIGBWRQX. Peter supplied email verification code; verified through real UI, never documented code. Created Basic Checkout Acceptance site8f8db402-f650-46b2-a613-c2a3851d60fa for existing account. Existing signed-in CMS reached new site's setup, saved business contact/address/description, changed Men's haircut toUSD40, completed all four stages. Reloaded preview, content generation finished and site rendered. CMS Billing explicitly BasicUSD50/month, renewal8January2027. Invoice lists same provider payment PaidUSD50. No AI control in Basic setup/dashboard. Site remains unpublished. Initial HTTP handoff failed before the local origin correction; signed-in HTTPS continuation passed. Fresh-tab recovery without the session key correctly refused to resume. New-user password creation and production publishing not exercised this turn. Preview still inherits seed demonstration testimonials: do not present them as actual business reviews; customer-content cleanup remains a publication review item.

Tenant payment popup: Peter explicitly requested the Websites checkout screenshot/source as the component/design standard. Reused reference section cards, typography/spacing, rounded fields, step indicators, exact SVG brand paths, first/last name, searchable country selector, US states/Canadian provinces, reviewed address summary and Edit/Continue behaviour in the shared archetypes checkout. Scoped styles retain tenant accent; secure card tokenisation, exact-amount quote refresh, hold recovery and existing approval logic preserved. Appointment receipt copy and cancellation-policy agreement replace website-subscription wording. Manual address entry retained because tenant Google Places configuration is not established; address autocomplete is the remaining reference difference. The whole-page brand/header/order-summary layout is adapted to the existing appointment modal, not a new checkout route.

Browser acceptance: new sandbox holdc01463d8-b8e2-45c4-9f4a-9907f4d3b408,12December10AM, no payment submitted. Desktop screenshot reviewed; quoteUSD40/tax0 and provider-controlled card fields rendered, Moderate policy and disabled Submit before card/agreement shown. Edit restores entered billing values. Country search and Canada selection reset state/postcode and show provinces.390px mobile screenshot verified single-column fields; viewport reset. Tenant popup and Basic paid invoice retained.25focused Basic/purchase tests and28tenant quote/policy/flow checks passed. Smart typecheck and production build passed with bundle warnings; full workspace typecheck passed. No push/deployment, production flags, live payment, client outreach or refund submission.

Production Basic subscription and tenant payments activation both remain pending release/configuration/approval. Existing full sandbox refund queue approval still awaits funds, not rechecked in this task.

## 2026-12-09 Client-call readiness checked; production activation held

Fresh read-only public browser checks: homepage leads with Business US$299/month; pricing Basic US$50 and Standard US$199 Subscribe buttons are disabled, while enabled Business Subscribe points to /checkout?country=US. Discovery/demo calls can proceed; do not promise immediate Basic self-service subscription or route Basic buyers through Business checkout. Contact and setup-call availability render; no appointment submitted or notification delivery tested. Public design examples are demos, not customer evidence.

Completed independent readiness work: four isolated real-controller refund authorisation tests added (customer/staff denied, cross-tenant denied, owner ID accepted independently of billing email). All78 focused checks passed. CMS and Smart production builds passed with explicit public origins and bundle-size warnings. No product source changes, provider refund/charge, client contact, push/deployment or production activation this turn. Existing funded full-refund gate remains pending, not rechecked. See CLIENT_CALL_READINESS_2026-12-09.md for current checklist, call runbook and intake guidance. Existing CRM reused.

# Connected business payments blueprint

## 2026-12-08 Both actual policy cancellation flows accepted

Strict payment `pay_JxiImVXeKZLq5K` provider-readback paid/succeeded USD40, refunded0, child `biz_Rz3wbz8D799ZlJ`. Order `e38f6f6f-9b8a-467a-942c-a5085504d9c7`, booking `b3801ba9-600e-4354-9e41-504a61aaba36`, Dec8 15:00 New York. Browser website confirmed booked; CMS confirmed/paid. Customer cancellation preview USD20 due/USD20 retained, then saved through Confirm cancellation. CMS readback cancelled/stillpaid with Issue USD20 refund left untouched. Reports browser verified USD120 online, three USD40 transactions including original Dec7 and Moderate, no monetary refunds sent. Moderate actual case already accepted USD30due/USD10retained. Actual refund execution remains pending funds. Saved site policy restored Moderate and read back; Strict checkout retained its own agreed snapshot after settings change.

Peter explicitly authorised agent sandbox Submit clicks to avoid delays. Agent submitted only fresh sandbox/public-test-card payment after verifying old attempt expired/unpaid. Old replacement `ee9d5379-9e00-453e-b810-c77c75fc5a04` expired, payment_idnull; user click correctly refused before charge. Found UI recovery gap: pre-token409 left Submit available with inline hold-expiry error. Shared TenantCardCheckout now retains HTTP status and invokes existing status recovery on409, exposing Check payment/Start a new booking when expired; no sandbox-specific UI. Reloaded old checkout visibly offered expired recovery. Exact post409 catch branch not separately forced in browser; Smart typecheck passed and seven isolated policy flow tests passed again. Full platform workspace typecheck passed after the expiry recovery change; both repository diff checks passed. No provider refund, top-up, production change, commit or push. Browser11 reports and20 successful confirmation retained. Owner SMS remains disabled on both local payment services.

Next payment gate: when funds are available, perform explicitly authorised monetary refund and verify provider/refund history/booking/report reconciliation. Do not mark obligations refunded prematurely. Original legacy USD40 full-refund test remains separate from new USD30/USD20 policy obligations. Remaining signed-event/closed-browser recovery/issuer-challenge acceptance and production release gates remain; tomorrow's client calls should demonstrate verified features without promising payments/refunds already production-ready.


## 8 December 2026 acceptance update

Actual Moderate sandbox checkout/payment and CMS customer cancellation passed: USD40 paid, USD30 refund due, USD10 retained, booking cancelled while payment stays paid. Report remains USD80 across two actual payments until monetary refunds execute. Strict browser payment/cancellation remains pending customer policy agreement/submission. Seven isolated flow tests passed for both presets, business cancellation, no-shows, timely cancellations, policy snapshots and customer ownership. Actual refund execution remains pending available funds. See [dated evidence](TENANT_WHOP_PAYMENTS_2026-12-06.md#moderate-paid-cancellation-acceptance-8-december-2026).


Last reconciled: 8 December 2026. Implementation reference: Stemfra Websites/CMS/API with Whop sandbox. This is a reusable implementation guide and acceptance record, not production-release approval.

## Read this first

- [Approved Moderate/Strict policy, FAQ and implementation](APPOINTMENT_REFUND_POLICY.md).
- [Current progress and exact next action](../../SESSION_HANDOFF.md).
- [Competitor refund policies, Whop funding and pending policy decisions](research/APPOINTMENT_REFUND_POLICIES_2026-12-08.md).
- [Dated implementation and provider evidence](TENANT_WHOP_PAYMENTS_2026-12-06.md).
- [Billing reuse and inherited acceptance](TENANT_BILLING_REUSE_2026-12-06.md).
- [Permissions investigation](TENANT_WHOP_PERMISSION_REVIEW_2026-12-06.md).
- [Existing billing webhook acceptance](WHOP_SANDBOX_WEBHOOK_RUNBOOK.md).

Update this guide when a contract or reusable decision changes. Add each test result to the dated evidence record, then update this guide's acceptance table. A source implementation, local test, provider transaction and production release are separate statuses.

## Current acceptance

| Area | Verified result | Remaining work |
| --- | --- | --- |
| Merchant onboarding | One sandbox US single-member LLC connected. Hosted identity flow completed manually; provider individual verification approved, card and standard-payout capabilities active. Correct CMS return observed. | Personal route, other structures/countries and real bank settlement remain unverified. |
| Customer payment | Five USD40 payments succeeded, including issuer challenge and closed-checkout recovery. Both preset checkout/confirmation/CMS customer-cancellation flows verified: Moderate USD30 due, Strict USD20 due. Report for 1–9 December shows USD200 online; no monetary refund sent. | Broader tenant and environment acceptance. |
| Notifications | Peter received customer and owner emails, CMS notification and SMS for the appointment. | No separate local Twilio probes. Workspace Twilio operations remain production-server-only. |
| Fees | USD40 gross, USD2.37 provider deductions, USD37.63 merchant net. No application/platform fee; Stemfra parent ledger had no entry. Legacy commission dry-run excluded all 4,000 cents and returned 0. | Future fee schedules and refunded-payment deductions require provider readback. |
| CMS records | Operations -> Reports shows USD200 online/five successful payments for 1–9 December. Decline excluded; recovered booking confirmed/paid, declined booking cancelled/failed. Connection enable/disconnect tested. | Dedicated payment IDs, fees, net, payout and refund-history view. |
| Billing reuse | Shared verifier, durable inbox/retry worker and financial readback reused. 46 focused checks passed in the recorded December7 run, including tenant adapter guards, event isolation and receiver restrictions. Not rerun on December8. | Dedicated endpoint/secret/child-event configuration and two actual signed payment.succeeded deliveries passed; both inbox rows done on first attempt. Actual closed-checkout recovery passed; refund events still await a successful funded refund. |
| Refund adapter | Existing CMS full/partial controls resolve the tenant's Whop order. Remaining-amount validation, persistent fence, provider readback, duplicate protection and report adjustment implemented locally. | Owner submitted full USD40 refund; Whop rejected it for insufficient balance. Available USD0, pending USD37.63 to December9. Success acceptance remains open. |
| Bank challenge | Same pinned Whop Elements token and handleNextAction sequence used in billing and appointment checkout. | Actual issuer challenge and return passed on replacement orderb4f1ccde-26ad-498d-9a6a-62a6448574a9: providerpaid/succeeded, bookingconfirmed and signed eventdone. Prior challenge timed out unpaid. |
| Release | Source remains local. Production feature gates preserved. | Complete applicable acceptance and obtain release authorization. |

First accepted transaction details and screenshots are in the evidence record. These results establish one business, three paid appointments, full payment, USD; the separate bank-challenge attempt is still pending. Deposits, baskets, packages, gifts, classes, memberships and physical card acceptance are separate adapters and acceptance scopes.

## Product and ownership contracts

Each deployment supplies its own provider mode, credentials and account bindings. A connected seller binding belongs to one site and one environment. The order fixes that seller, service, currency, server price, booking reference and provider quote before charge creation.

Validate all relevant bindings before fulfillment or refund:

1. Environment equals the stored sandbox/live marker.
2. Provider account equals the order's merchant.
3. Merchant parent equals the configured platform account.
4. Merchant metadata maps to the server-owned site.
5. Provider payment metadata maps to the order; payment and quote IDs match stored records.
6. Currency and monetary totals match the server snapshot.
7. The appointment is still held before initiating payment.

Use the existing CMS ownership/staff authorization policy at the API boundary. Business account creation and collection configuration require the actual owner. Browser input supplies selections and card tokens; authoritative prices, currencies and account identifiers come from server lookups.

Keep these business facts separate: payment collected, appointment confirmed, refund settled, balance available, payout completed, subscription access active. A refund and a booking cancellation are separate owner decisions. Appointment fulfillment does not grant a Stemfra subscription entitlement.

## Shared provider layer and product adapters

| Layer | Current source | Responsibility |
| --- | --- | --- |
| Provider configuration | `lib/tenantPayments/config.js` | Explicit account/mode/key/origin, pinned SDK and API version. No fallback to subscription credentials. |
| Signature verification | `lib/whop/core.js` `verify` | Existing `unwrapWebhook` verification and event/header validation. |
| Durable events | `lib/whop/webhookInbox.js` | Deduplication, fenced leases, retry delays, finite attempts and review state. |
| Financial readback | `lib/whop/paymentFinancialState.js` | Shared provider payment/resource-account checks and financial snapshot. Billing still consumes the same output. |
| Billing adapter | `lib/whop/financialState.js` | Binds the shared result to billing charges and checkout intents. |
| Seller onboarding | `lib/tenantPayments/onboarding.js`, `routes/cms/tenantPayments.js` | Claim, create/reuse merchant, return to CMS, status and collection controls. |
| Appointment checkout | `lib/tenantPayments/checkout.js`, `routes/tenantCheckout.js` | Hold, quote, attempt claim, payment create/readback and booking confirmation. |
| Tenant financial/refund adapter | `lib/tenantPayments/financialState.js`, `refunds.js` | Merchant/order binding, refund limits, persistent request fence, settled refund/booking state. |
| Tenant event adapter | `lib/tenantPayments/webhook.js`, `routes/tenantPaymentWebhook.js` | Durable receipt and tenant-specific event-to-order reconciliation. |
| Recovery worker | `lib/tenantPayments/reconciler.js` | Drain events and inspect held/processing orders when the browser does not return. |
| Customer UI | `packages/archetypes/src/BookingForm/{BookingForm,TenantCardCheckout}.tsx` in platform | Existing booking journey plus provider-controlled card fields on the business website. |
| CMS controls | `TenantPaymentsCard.tsx`, `usePayments.ts`, existing `BookingDetailModal.tsx` and `memberships.ts` | Connection/collection state and existing owner refund interaction. |
| Fulfillment/reporting | `controllers/bookingController.js`, `controllers/cms/reportsController.js`, `lib/commissionMeter.js` | Guarded paid confirmation, notifications, reports and zero-commission exclusion. |

Paths without a repository prefix above are relative to stemfra_server. Shared provider behavior should have one implementation. Each product supplies its account and domain-record adapter. Carry forward applicable dated acceptance; add checks for changed adapters and account/environment boundaries. Record an unverified shared behavior once in the shared acceptance backlog.

## Configuration and permissions

Server templates document these keys. Values belong in ignored local files or deployment configuration:

- `WHOP_TENANT_PAYMENTS_ENABLED`: connection/status capability, default off.
- `WHOP_TENANT_SANDBOX`: explicit provider mode.
- `WHOP_TENANT_API_KEY`, `WHOP_TENANT_ACCOUNT_ID`: separate server-only key and parent account.
- `WHOP_TENANT_CMS_ORIGIN`: validated HTTPS onboarding refresh/return origin.
- `WHOP_TENANT_CHECKOUT_ENABLED`: separate charge-collection gate, default off.
- `WHOP_TENANT_RETURN_ORIGINS`, `WHOP_TENANT_SITE_DOMAIN`: permitted website returns. Production rejects loopback and non-HTTPS destinations.
- `WHOP_TENANT_PREVIEW_SITE_IDS`: explicit sandbox preview sites; ignored in live provider mode.
- `WHOP_TENANT_WEBHOOK_SECRET`: dedicated signing secret for this receiver.
- `WHOP_TENANT_RECONCILER_ENABLED`: gated worker activation within the normal operational background-job block.
- Client `VITE_SERVER_URL`: public API origin at build time. Optional CMS local TLS certificate/key paths are development configuration.

Validate required configuration before provider operations. Log missing variable names without values. Do not place private keys in browser variables, URLs, screenshots, docs or commits. Keep onboarding bearer URLs transient. For local browser testing use localhost; hosted onboarding requires HTTPS and any browser certificate exception is manual.

Sandbox permission discovery ended with Peter-approved broad non-advertising access on a separate test key. This is an observed sandbox troubleshooting configuration, not a least-privilege production permission set. Read the permission review before configuring another environment. The original subscription key and production key were preserved. Derive production scopes from the actual required operations; never copy the entire broad test grant automatically.

## Merchant onboarding sequence

1. Authorize the owner and resolve the site/environment binding.
2. Persist a creation claim before calling the provider. Repeated requests reuse the merchant; uncertain creation retains its claim for reconciliation.
3. Create the child account with stable site metadata/external identity. Disable automatic creation retries where uncertainty could create duplicates.
4. Validate child ID, parent and site metadata before binding or returning the merchant.
5. Generate the hosted account-onboarding link with configured HTTPS return/refresh URLs. Validate sandbox/live host.
6. Business chooses its legal structure and completes the applicable hosted identity steps. Camera/liveness and final financial-account actions are manual.
7. Read provider verification and card capability before enabling collection. The tested single-member LLC used approved individual KYC with business details; its business profile remained null. This is a structure-specific observed result.
8. Show connected/collection-on/off state. Disconnect disables new collection and preserves binding/history for reconciliation and refunds. Pay at venue remains available.

The test fixture walkthrough is documented with screenshots. Public sample EIN/SSN values passed form validation; they are not universal guaranteed-approval credentials. Preserve official document fixture bytes/name. Do not manufacture identity documents or retain an actual selfie in repository evidence.

## Appointment checkout sequence

1. Select service, professional, date/time and customer details through the existing booking form. Pay at venue is the default.
2. When online payment is selected, resolve merchant readiness and service price on the server. Validate return origin and actual availability.
3. Claim a new order with a random buyer key stored only as a hash in the server ledger. Persist the appointment as pending_payment, without confirmation notifications.
4. Stamp the booking's checkout expiry from the order. Database guards serialize overlapping appointment holds and protect processing payments from cancellation before reconciliation.
5. Collect billing details; obtain a provider quote for the merchant and server-owned service. Validate account, currency, subtotal, tax availability, unused quote and expiry.
6. Mount Whop-controlled card fields on the business website. Request a confirmation token with billing details. The server never receives raw card data.
7. Refresh the quote immediately before payment. A changed total/tax requires buyer review. An expired appointment hold requires a new booking.
8. Before charge creation, verify the token/billing address, current held booking and quote. Atomically claim a unique attempt with token hash and quote ID.
9. Create payment using a stable idempotency key derived from order plus attempt. Preserve the attempt on a timeout or unknown provider outcome.
10. Use the same Whop handleNextAction flow for issuer action and the validated return URL.
11. Reconcile by server-side provider readback. Paid plus succeeded, correct merchant/order/quote/currency/total and no refund are required for initial confirmation.
12. Atomically transition the held booking to confirmed/paid. A competing confirmation must observe the saved state and skip duplicate notifications.
13. Record the paid order, display confirmation and reconcile future provider events/recovery checks independently of browser return.

The buyer key stays private in sessionStorage for same-tab return/refresh; the URL contains only the order ID. A missing key does not authorize another browser to read the checkout.

## Persistence and recovery decisions

`tenant_whop_accounts` stores site, environment, merchant, verification state and collection_enabled. `tenant_payment_orders` stores buyer key hash, server service/price/currency snapshot, booking ID, quote JSON, attempt JSON, payment ID, validated return URL, expiry and timestamps. States are starting, held, processing, paid, failed, expired and review. Refund state is separate within attempt.refund and provider-confirmed booking metadata; the historical paid amount remains intact.

| Observation | Required behavior |
| --- | --- |
| Provider creation outcome unknown | Keep creation claim; reconcile existing account before another create. |
| Quote explicitly expired before a created payment | Release only its matching unpaid attempt fence; re-quote and obtain review as needed. |
| Payment response lost | Keep attempt and slot protected. Find the matching provider payment by merchant/order/quote, then bind and read it. An empty/unavailable read does not permit another charge. |
| Definitively failed payment | Mark failed and release held appointment. A fresh attempt uses the normal booking recovery flow. |
| Hold expired without a payment attempt | Expire order and release slot. Do not resurrect a canceled appointment. |
| Payment collected but appointment unavailable | Record review; use an explicit recovery/refund decision. Never silently double-book. |
| Duplicate/out-of-order event | Deduplicate receipt and re-read current provider state. Event payload amounts/status are not authoritative fulfillment inputs. |
| Refund outcome unknown | Retain refund request fence; read back original outcome before another refund. |

Migrations: `docs/migrations/20261206_tenant_whop_payments.sql` and `supabase/migrations/20261206180728_tenant_whop_checkout.sql`, `20261206182109_tenant_payment_hold_protection.sql`, `20261206182331_tenant_payment_trigger_access.sql`. These were applied to the verified workspace target. Another deployment must verify its own migration state. Payment tables deny browser roles; internal trigger functions have empty search paths and no browser-role EXECUTE. Parent booking RLS remains in force.

## Fees, refunds and cancellation

The current commercial decision is processing/provider fees only, with no added Stemfra commission. Omit application_fee_amount in payment/plan creation, and exclude connected appointment revenue from the legacy monthly commission meter. Check the child merchant and platform financial ledgers; zero application fee in a request alone is insufficient evidence of the final fee allocation.

The accepted USD40 example has provider lines: percentage processing1.08, fixed processing0.30, fraud prevention0.07, cross-border0.60 and orchestration0.32. These total2.37. Financial ledger amounts use the returned currency precision; do not assume every ledger amount is integer cents. This snapshot is not a guaranteed future or cross-market fee schedule.

Refunds preserve the existing CMS interaction: Refund, optional full/partial amount, Issue refund. The adapter resolves the stored payment on the business account, checks cumulative provider-refunded amount, claims a request, uses a stable refund idempotency key and reads the result. Full refund marks payment refunded; partial refund preserves paid state and stores cumulative refund metadata. Reports and commission exclusion subtract settled partial refunds from the original amount. No automatic fee reimbursement is promised.

Cancel booking and Issue refund remain separate actions. A business may cancel an appointment without choosing a refund, or refund without removing the calendar appointment. Subscription period-end cancellation remains a separate billing-domain operation.

## Events and background recovery

The receiver verifies the raw signed body with the existing billing verifier, then durably enqueues and acknowledges. Tenant queue identity is tenant:<parent account>, with environment also scoped, so the subscription worker cannot claim tenant events. The tenant worker uses the same drain/retry implementation and supplies its own event processor.

That processor resolves the payment/refund/dispute resource, validates the existing tenant order and uses provider readback. A lost payment response can be bound only to its saved processing attempt and quote. A refund resource must belong to the same merchant. Current tenant financial refresh projects confirmed refunds into the booking; comprehensive disputes/review handling remains a separate acceptance item.

The recovery worker drains events and examines expired held/processing orders. Current local operational jobs and tenant reconciliation activation remain disabled. Provider delivery requires a reachable configured receiver, the correct secret, API version and sub-account event selection. The existing parent billing hook had sub-account events off; do not treat that configuration as tenant delivery acceptance.

## Operational lessons from the first implementation

- The legacy Stripe sweeper canceled the first Whop hold because it lacked a Stripe session/expiry. New holds stamp expiry, processing holds have a database cancellation guard and the updated sweeper skips Whop orders.
- A later test hold expired during a long manual handoff. Provider reconciliation found zero payments; the canceled hold was left canceled and a fresh booking was prepared. Complete implementation/docs checks before starting a short-lived final checkout handoff.
- Whop Elements1.9 creates singleton handles during render. React development replay exposed duplicate-card mounting. The current adapter isolates the provider in a stable separately managed React root, with cleanup generation protection. Preserve this compatibility behavior when reusing it and verify against the target React/runtime version.
- Reports filter by appointment date. The December6 payment appeared under the December7 appointment. Keep recognition date and payment settlement date explicit in future payment reporting.
- No successful-payment claim was made from the browser submit response alone. The final provider, order, booking, fee ledgers, report and delivered-notification evidence were reconciled independently.

## Applying this to Stemfra Pay

Read `stemfra_pay/AGENTS.md`, `SESSION_HANDOFF.md`, `docs/ROADMAP.md`, `docs/DECISIONS.md`, `src/contracts.ts` and `src/server/cardCheckout.ts` before changing Pay. Inspected Pay evidence is dated November11; no fresh Pay provider acceptance was performed in this work.

Pay already has versioned monthly offers, product-owned expiring checkout sessions, signed quote/address proofs, attempt storage and provider token/issuer handling. Its source uses its own configuration and database contract. Connected-merchant onboarding and appointment fulfillment were not present in that inspected baseline.

Adoption sequence:

1. Inventory the target product's existing accepted behavior and record compatible shared evidence in its roadmap. Preserve existing production checkouts until the replacement is accepted and switching is approved.
2. Define Pay's account resolver and order/fulfillment adapter. Business subscriptions, connected seller purchases and booking fulfillment each require explicit domain bindings.
3. Adopt the shared provider readback, signature verifier and durable retry contracts. Choose one maintained implementation/distribution boundary before copying code across independent repositories.
4. Carry forward quote-expiry and uncertain-attempt lessons, while preserving Pay's stronger existing quote/address proof and original offer-version binding. Adapt each attempt key to its actual session/attempt model.
5. Add connected seller onboarding and environment-isolated bindings only if the Pay scope requires merchant collection. Preserve Pay's own credential names, sandbox account and product/plan catalogue.
6. Project provider results into Pay's own order/receipt/fulfillment records. Treat the booking ledger and CMS as the reference adapter, with their specific booking semantics documented.
7. Reuse accepted provider behavior. Test Pay's new account/order mapping, handoff, signature receiver configuration and fulfillment. Keep previously unaccepted shared cases open without duplicating them per product.
8. Update Pay's handoff, roadmap and decisions with exact executed checks. Obtain release/switch approval separately.

Pay runtime, credentials, products, database and release gates have not been changed by this blueprint. Results from Websites become reference evidence for Pay; they do not establish Pay production acceptance.

## Progress record template

For each meaningful step record:

- Date, product/repositories, code or migration paths and environment.
- Authorized objective and any preserved reference interaction.
- Behavior implemented versus provider/browser acceptance actually observed.
- Evidence locations and non-secret resource references.
- Reused baseline and why it applies; new boundary checks performed.
- Results: provider state, order/fulfillment state, monetary totals and notification outcome.
- Remaining gap, feature/release gate and one concrete next action.

Never record private keys, full onboarding/token URLs, confirmation tokens, live card data, real identity documents or selfies. Store actual screenshots only for useful non-biometric evidence. Keep dated audit notes alongside this guide so later implementations can trace each conclusion.

## 7 December 2026: recovery acceptance update

Existing USD40 charge remains paid/succeeded, net USD37.63, refunded zero; booking confirmed/paid. CMS refund panel reopened; final manual submission pending. Four additional local regression cases bring the focused suite to 38 passing checks. They cover lost-response recovery without another charge, ambiguous/empty provider results retaining the fence, bank action withholding fulfillment and quote binding. The wrong-quote case exposed an omitted quote-ID comparison in final paid validation; the policy now requires the exact saved quote. Actual provider closed-tab/webhook and issuer-challenge acceptance remain open.

Official [Whop sandbox documentation](https://docs.whop.com/developer/guides/sandbox) lists 3DS card `5385 3083 6013 5181`, challenge password `Checkout1!`, future expiry and any three-digit CVC. Use fictional billing information. It lists payouts as unavailable in sandbox, so real bank settlement cannot be accepted here. Dedicated webhook registration must retain the installed SDK API pin and enable child-resource events on the sandbox parent. Prefer a restricted receiver exposing only health and the signed tenant webhook. Reachable URL, signing secret and child-account delivery remain configuration/acceptance gates.

## Insufficient balance and restricted delivery receiver (7 December 2026)

The actual owner-initiated USD40 refund returned HTTP400 with `not_enough_balance`; no refund was created. Available merchant balance was USD0; net USD37.63 was pending until December9. Pending funds and gross customer payment are not interchangeable with available refund balance. A full refund needs sufficient available funds, including any provider requirements; settlement of the net alone leaves a processing-fee shortfall. Do not add Stemfra commission to cover that difference. Booking remains confirmed/paid and Reports retains USD40 online until a provider-confirmed refund exists.

Only exact400/not_enough_balance is classified as rejected. Preserve request ID, provider error and original attempt; duplicate IDs cannot dispatch again. A new owner action may create a new request after funding. Retain earlier requests in `attempt.refundHistory`. Every unknown response or timeout stays fenced for reconciliation, with no automatic refund retry. The existing rejected attempt was reconciled by a guarded update after read-only payment, empty refund list and provider400 log checks.

43 focused checks pass. New tenant financial-event checks cover duplicate projection without appointment cancellation and wrong-resource account/quote/environment rejection. These are local adapter checks. Actual provider delivery, issuer challenge and successful refund remain distinct acceptance gates.

`node scripts/tenantPaymentsReceiver.cjs` provides a restricted sandbox receiver. Required existing tenant config plus `WHOP_TENANT_WEBHOOK_SECRET` and `WHOP_TENANT_RECEIVER_PORT`; it binds loopback and exposes only GET `/health` and `/api/tenant-payments/webhook`. All CMS/refund/checkout/Twilio/admin routes return404; raw body and256KB limit are retained. Optional `WHOP_TENANT_RECONCILER_ENABLED=true` starts only the tenant worker, not the main API operational jobs. Public tunneling/registration remains pending explicit approval; no receiver tunnel or dedicated tenant hook was created. Never repurpose the separate subscription or AI hooks.

## Dedicated sandbox transport acceptance (7 December 2026)

Peter approved the restricted test. Dedicated hook `hook_OiTFLQc2DEQ0Q` uses the sandbox parent, API date2026-10-15-1, child-resource events, and four payment/refund events. Existing subscription and AI hooks remain untouched. Its secret, ID, URL and receiver port each exist once in the ignored environment file. Source template documents management ID/URL separately from the signing secret.

The temporary Cloudflare tunnel targets only loopback4057. Public health returned200; CMS refund route404; unsigned webhook401. The provider-signed payment.succeeded test returned200/queued, and the durable tenant namespace contains delivery `msg_T6qWVC26yDOM8aucMBJZxtTR`. Duplicate enqueue left one row. Whop supplied placeholder `pay_xxxxxxxxxxxxxx`, which returns404 from its payment API. The worker withheld fulfillment; the synthetic artifact is retained as review/sandbox_test_fixture_unbound. This is endpoint/signature/storage/isolation acceptance, not real-payment fulfillment. Whop test calls did not appear in delivery listing.

A separate actual-payment adapter check returned paid for the existing USD40 order, with booking and confirmation timestamp unchanged. This proves idempotent actual-record mapping but does not turn the provider placeholder test into a real signed payment event. Signed real refund/payment delivery and closed-tab fulfillment remain open. Before pausing, disable only this temporary tenant hook and then stop its tunnel/receiver; never repoint subscription or AI hooks.

Funding route: [Create Deposit](https://docs.whop.com/api-reference/deposits/create-deposit) can return a business hosted deposit page/instructions. Passing a saved payment_method_id additionally charges it, so omit that field during investigation. Creating even an uncharged funding session requires explicit authorization; automatic review blocked the first attempt and no provider call executed. Peter was asked to approve a USD40 sandbox session. Do not claim an available sandbox funding method until its options are inspected. Never use real bank/crypto transfers or charge a saved method merely to complete a sandbox acceptance check.

## Funding and browser-independent refund recovery (7 December 2026)

An explicitly approved USD40 sandbox deposit session returned a hosted URL but no bank/crypto options. No saved payment method was selected or charged. The hosted page could not load deposit details after retry, so funding through this page is unaccepted. The existing sandbox parent account instead has available USD test funds; its Subaccounts -> business -> Add funds -> US Dollar flow can transfer USD40 to the child. Final funding and refund actions are prepared for manual execution. This is test setup funding, not customer revenue or Stemfra commission. Confirm an actual transfer and available recipient balance before retrying the rejected refund. Do not present a generated hosted URL as deposited funds.

The tenant recovery worker now also selects paid orders with a processing refund request. It reads provider financial state, projects cumulative refunds to the booking, and settles the matching request when the provider amount proves completion. It never dispatches a refund. Rejected requests are excluded and require a new owner decision.46 focused checks pass, including pending-refund worker recovery and exclusion of explicit balance rejections.

Locally, the restricted receiver runs with the tenant reconciler process flag enabled; the main API operational jobs remain disabled. This preserves closed-browser recovery without starting outreach, Twilio, billing-cycle or other jobs. Production flags remain unchanged. Signed actual refund-event reconciliation, successful refund/report adjustment, real issuer challenge and paid-after-customer-close still require the prepared manual financial steps.

## 8 December 2026: funding and temporary receiver checks

A user-reported Add funds click did not establish funding. Fresh merchant balance remainedUSD0 available,USD37.63 pending; filtered parent-to-child transfers were empty. Original payment/booking/report remained paidUSD40 with no refund. Treat a completed transfer and available recipient balance as funding evidence; a prepared modal or click report alone is insufficient. Do not submit another refund while no funds are available.

Quick tunnels may expire while their local process still runs. Overnight, the tunnel reported Unauthorized: Tunnel not found and its hostname stopped resolving. Paused only the dedicated tenant hook, replaced the tunnel to the same restricted receiver, checked health200/refund-route404/unsigned401, then updated and re-read the SAME hook with unchanged secret/events/API pin. No new webhook or test charge was required. Current operational address is in the ignored environment and current handoff; never treat a historical temporary URL as permanent infrastructure. Real refund/payment delivery remains a separate gate from prior signed placeholder transport acceptance.

## Funding capability gate (8 December 2026)

Read both sides of a proposed funding transfer before preparing it. Available balance and API-key scopes do not establish that the source account may send money. Check source account status and `capabilities.transfer`, then recipient binding/capabilities, currency, available balance and existing transfer history. The parent and merchant verification profiles are independent.

Actual sandbox finding: parent verification profiles were null and transfer/standard_payout/card_deposit inactive despite an available USD balance. The merchant was verified with transfer and standard_payout active. Parent Home explicitly requested identity verification to enable payouts and spending. This is the source-account prerequisite to resolve before another Add funds attempt; the dashboard's precise hidden request error remains unobserved. No parent verification or financial action was executed by the agent. Complete provider verification, then re-read active capability before retrying. Do not widen key permissions, force local verification flags or switch financial endpoints to bypass a disabled rail.

Reference: [Retrieve Account](https://docs.whop.com/api-reference/accounts/retrieve-account) documents capabilities as active/inactive/pending account payment rails. Current capability values and dashboard messages above are observed sandbox evidence, not inferred from the documentation's sample account.


## 2026-12-08 Parent KYB document gate

Parent business route differs from child individual approval. Sandbox manual company details reached company incorporation-document upload (step2/3), not camera. Both tested US/NY names returned no registry result. No supported corporate-document fixture identified; do not reuse a passport as incorporation proof or equate form advancement with approval. User manual handoff pending; see workspace handoff.


## 2026-12-08 Official mock registry match

Official Sumsub active UK fixture Demo Company With Beneficiaries Ltd /99999999/GBR matched in the existing Whop parent hosted sandbox lookup. Selected record populated legal address and incorporation date. Whop-configured company form additionally requires UTR and State; official dataset has no UTR, so full approval/camera progression remains blocked pending supported value. Never reuse US EIN as UTR or fabricate incorporation proof. Parent account capability activation is still unconfirmed. Sources: https://docs.sumsub.com/docs/test-business-verification and https://docs.sumsub.com/reference/mock-company-data.


## 2026-12-08 Verification reuse limits

Whop documentation allows approved verification_id reuse only by the original signed-in Whop user, matching kind, carrying the payout account across. API keys, OAuth tokens and onboarding links cannot perform it. This is not automatic inheritance between parent and child. Fresh provider status: child individualapproved/businessnull and transferactive; parent businesspending/individualnull and transferinactive. UK mock fixture UTR gap remains. No profile reuse, account relinking, funds movement or camera acceptance performed.


## 2026-12-08 Parent review and work boundaries

Fresh provider current business profile processing, requested_information empty; owner pending. User will complete individual verification after business review. Current profile differs from earlier failed correction record; retrieve current profile before mutation. No approved/capability/funding conclusion. Hold parent transfer and successful originalUSD40 refund/event/report/fee acceptance until required verification and actual capabilities/funds confirmed. Existing tenant verification is independent: issuer challenge and customer-closed-page payment recovery may be tested there when user ready. Policy discussion, history/audit design and Pay mapping are independent. See linked refund-policy research; suggested24h/late/no-show preset remains proposal, no automatic policy engine enabled.


## 8 December refund funding research checkpoint

Whop's direct Issue Refunds help page documents balance top-up and minimum retention for automatic withdrawals. Create Deposit supports business funding sessions and optional saved-business-method charge. General capability confirmed in docs; actual child session previously had no usable options, and funding/refund acceptance is still open. Do not equate documented support with tenant acceptance. Merchant funding and original processing expense remain separate. Even50%refund requires available balance; StyleSeat percentages are cancellation fees, not refund percentages. Competitor transaction fees do not prove processing-loss subsidy. Full source/economics/policy comparison: [refund research](research/APPOINTMENT_REFUND_POLICIES_2026-12-08.md#further-funding-and-competitor-economics-research-8-december-2026). Policy implementation held for research discussion; no new payment/provider mutation or commission change.


## 8 December actual top-up acceptance checkpoint

Direct child dashboard banktransfer Not available yet; crypto Continue disabled; fresh approvedUSD40 deposit session returns banknull/crypto[]/cardnull despite bank/cryptoactivecapabilities. No fee quote or successful funding, so fees/net/availability remain unaccepted. Originalavailable0/pending37.63settlesDecember9; refund0. Parenttransferstillinactive. [Dated findings and unsent Whop support draft](TENANT_WHOP_PAYMENTS_2026-12-06.md#2026-12-08-direct-merchant-top-up-verified-blocked). Owners must be able to change percentages in CMS without deployment, preserving agreed booking snapshots; final policy/implementationacceptance pending. Do not retry refund onavailable0 or label pending settlement as new top-up funds.


## 8 December Moderate/Strict cancellation policy implemented locally

Moderate is the default:25%late/50%no-show retained. Strict:50%late/100%no-show retained. Both return100%for24+hournotice, business cancellation or waiver. Named presets can be changed from CMS Payments, affect new checkouts only, and generate copyable FAQ text. Preserve paid-order values and acceptance version rather than resolving an old booking against current presets. Owner decisions/waivers calculate from the server-owned paid order and use the existing explicit refund adapter; no new automatic/off-session charges. Existing unagreed bookings remain manual.55focusedtests/workspacetypecheckpassed; real sandboxCMSbothsave/reload/FAQchecked, leftModerate. New paid-booking browser/cancellation/refund-provider acceptance remains open. Top-up work stopped by Peter; no new financial action. [Policy reference](APPOINTMENT_REFUND_POLICY.md).

## Target for 9 December 2026

Finish Strict paid-booking/cancellation/report acceptance using replacement checkout `ee9d5379-9e00-453e-b810-c77c75fc5a04`; prior Strict hold expired unpaid. Actual monetary refunds remain pending funds. Before enabling online payments for clients, finish provider refund reconciliation, applicable signed-event/closed-browser recovery and issuer-challenge acceptance, then verify production configuration and an explicitly authorised release. Prepare demonstrations using verified booking/CMS functionality while those gates remain open. Parent verification timing is provider-controlled.

## Client-call preparation, 8 December 2026

[Call readiness checklist](CLIENT_CALL_READINESS_2026-12-09.md). 62focusedchecks and CMS/Smart production builds passed with explicit public origins; server deployment mappings prepared with live tenant capabilities off by default. No production deployment. Manual discovery/demo calls can use verified features; payment activation still awaits actual refund, challenge/recovery acceptance and authorised release. Actual signed payment deliveries now passed, not only placeholder transport.

## 2026-12-08 Issuer authentication and return accepted

Peter completed the official simulator password and supplied the website confirmation. Read-only provider verification: replacement order `b4f1ccde-26ad-498d-9a6a-62a6448574a9` paid; payment `pay_wgYUUR8bMYZdwy` paid/succeeded USD40 on sandbox merchant `biz_Rz3wbz8D799ZlJ`, refunded0. Booking `c15dea62-90bf-4b0b-bac0-f10777a10c71` confirmed, Dec9 09:00 New York. Actual signed payment.succeeded delivery `msg_WdNaw9pbdKdWxEELIx6Ov2ex` done on first attempt with no error. This completes the actual issuer challenge, return and confirmed booking acceptance. Prior timeout remains failed/unpaid and must not be retried. Four actual successful USD40 appointment payments now exist, USD160 gross; report display not refreshed in this verification turn. No new payment/refund submitted, code change, push or deployment.

Remaining: actual closed-checkout recovery and provider decline acceptance, monetary refund once available funds permit, production credentials/webhook configuration and authorised release. Parent review/camera remain separate provider steps. Manual client discovery/demo readiness is documented in serverdocs/CLIENT_CALL_READINESS_2026-12-09.md. Do not label local sandbox acceptance as production payment activation.


## 2026-12-08 Checkout recovery and card decline passed

Completed the two requested actual Whop sandbox tests through the customer UI. No refund was submitted.

- Recovery: order `0cf1db74-ca94-41e1-b98d-0140392150d1`, payment `pay_Tzb8W3l0vJ4U0Z`, booking `fbed58fa-e52f-458c-87c7-fd913294dafb`, Dec9 10:00 New York. Server read observed processing at18:45:55.801UTC. Closed browser20 while it displayed Checking your payment, before customer confirmation. With the checkout still closed, read-only checks found paid/succeeded USD40 and booking confirmed/paid. Confirmation recorded18:46:00.718UTC, orderpaid18:46:01.05UTC; signed event `msg_BMxbT4nUr29mpkPzrTVGWmql` done first attempt at18:46:07.343UTC. No manual engine.status/sweep invocation or second submission. Provider list has exactly one payment matching this order. This establishes checkout departure/recovery; no claim that the browser never dispatched its initial status request before closure.
- Decline: official public sandbox card4000000000000002. Order `5e82914a-19c2-4b8b-b066-5a2927d55e84`, payment `pay_YIRC2Yi2C51M5b`, booking `1663266b-ced8-4bf4-b991-560b3fff7899`, Dec9 11:00 New York. Provider open/failed; orderfailed; bookingcancelled/paymentfailed; confirmation_sent_atnull. Customer UI explicitly says payment not completed, booking not confirmed, Start a new booking. Exactly one payment matched this order. Signed payment.failed event `msg_4FExt69GKRr3pwErrxlEzVD9` done on its first attempt with no error.
- CMS Reports custom rangeDec1–Dec9 browser verified USD200 online, five paid appointments/transactions. Declined payment excluded; no refund deducted. Default month-to-today endsDec8 and correctly showsUSD120, because report date selection uses appointment dates. Native calendar advanced end date toDec9; no product change needed.

No application code changes, production configuration changes, push or deployment. Existing62focusedtest/workspace-typecheck/build acceptance retained; not rerun for this provider acceptance-only turn. Local owner SMS remains disabled and automated outreach remains unchanged. Browser20 closed intentionally; browser21 decline recovery screen and11 USD200 report retained.

Remaining launch payment gate: actual refund success when funds are available, including refund event/fees/booking/report readback. Keep legacy originalUSD40 refund separate from ModerateUSD30/StrictUSD20 obligations. Live tenant credentials, live webhook/origins, feature enablement and authorised deployment verification remain separate from sandbox acceptance. Parent review/camera remain provider-controlled. Discovery/demo calls can proceed within the verified scope.


## 2026-12-09 Moderate sandbox refund passed

Executed exactly one USD30 refund through the owner CMS cancellation panel for booking `70f5b222-c6e2-4c6d-a7c2-ebb2fd5071cd`, order `7af1a645-de72-41ae-b213-2b6fc31ea22e`, payment `pay_fAAuOqX95HDKpn`. Waiver remained off. Provider readback paid/partially_refunded, refunded USD30; persisted request `06fff5d5-a111-4dec-be12-d2fdc4fd2763` succeeded. Actual signed refund.created delivery `msg_IwT4VoRtXYBDqxQE6hUmQB2t`, resource `rf_DxsCSQ2Bhk41CVO`, completed first attempt without error at 08:09:08 UTC. Booking remains canceled/payment paid with refunded_total_cents=3000 and its original Moderate decision/snapshot unchanged. Browser panel shows USD0 further due and USD10 retained, with no Issue refund button. Main CMS Reports for 1–9 December browser verified USD170 online across five payments, including this transaction reduced from USD40 to USD10 and all four others USD40.

Merchant available balance moved USD37.63 to USD7.63, exactly USD30; pending remains USD151.09, settlement dated10December. Payment amount_after_fees remains USD37.63 on the original USD40 charge: original processing expense USD2.37. No additional refund fee appeared in the observed balance debit. Thus this booking retains USD10 gross / USD7.63 after original processing expense; this is a sandbox observation, not a universal fee quote. Full refunds and Strict USD20 monetary refund remain untested and unfunded by the current USD7.63 available. No second refund, top-up, production activation, commit, push or deployment.

After Peter explicitly confirmed tunnel restoration, restored official cloudflared and updated only existing dedicated sandbox hook `hook_OiTFLQc2DEQ0Q` to the temporary restricted receiver. Public health200, unrelated refund route404, unsigned webhook401; secret, event set and API pin preserved. Current URL is in ignored WHOP_TENANT_WEBHOOK_URL. Tunnel session96792 remains running with receiver32629, API77711, CMS67605, Smart4685. Operational jobs and owner SMS remain off. No Whop dashboard login was needed. Existing 62 focused checks/typecheck/build evidence retained; no application code changed. Production credentials/webhook/origins, explicit release and deployed verification remain separate gates. Parent review/camera remains separate. Before stopping this temporary setup, disable only its dedicated hook, then stop tunnel/receiver.


## 2026-12-09 Three new USD40 payments accepted; full refund waits for settlement

Peter requested refreshing the existing checkout before further handoff. Reloaded same unpaid order; re-entered billing and reviewed USD40/tax0. Direct nested iframe fill still failed, but keyboard navigation from policy checkbox (Shift+Tab to CVC, expiry, then number) succeeded. Completed all three public4242 sandbox payments autonomously, once each, through real customer UI. Moderate policy agreed and SMS unchecked, test inbox eenglishwithpeter@gmail.com. No custom card API or hosted checkout fallback.

All three booked Dec11 New York, confirmed/paid in site_bookings and orders paid:
- 09:00: order `2c9cf4bd-ac88-4c0e-ad13-1145b25ba3f7`, payment `pay_sbbgGUMRrNw9B4`, booking `0136a81f-cfcd-47e9-a2b1-0c770f3de5b0`.
- 10:00: order `69891f28-608b-47ea-8856-f7215fbb383f`, payment `pay_u0n4u64e5t1XhA`, booking `448dc109-90c6-4047-89ed-8d56b0560213`.
- 11:00: order `3fecbf40-06f5-4e58-9139-62551bbef3e6`, payment `pay_W7gfBnoZDTrSlj`, booking `95d92637-64ed-4f6a-b38d-2f7a114ac63d`.

Each provider paid/succeeded USD40/refunded0. New net proceeds USD112.89 are PENDING dated11December, not available. Fresh merchant balance USD7.63available/USD263.98pending: USD151.09dated10December plus USD112.89dated11December. Full USD40 refund still cannot be funded now. No full-refund request submitted, no new cancellation decision or waiver, no top-up. Resume one new booking's full refund after actual available balance reaches USD40; preserve all existing refund history and do not auto-retry prior rejected legacy request.

Browser confirmed each booking. Main CMS Reports custom1–11December verified USD290 online/eight paid transactions: earlier USD170 after partialrefund plus three USD40 rows. Defaults ending9December exclude these future appointment dates by design. Signed payment deliveries for first/second done attempts1/noerror; latest third delivery `msg_ViOpMchpE87ltQyzW9hOwLUh` received pending attempts0 on final read, so its inbox completion is not yet claimed. Bookings already confirmed through existing reconciliation. Owner and guest billing email both use requested test inbox; merchant routing uses dedicated child biz_Rz3wbz8D799ZlJ, not billing email. Separate customer identity acceptance is not established by this same-email test.

No application change, production activation, commit/push/deploy or extra payment beyond requested three. Existing partial-refund acceptance remains passed. Browser2 report and4 third confirmation retained.


## 2026-12-09 Refund available-funds guard and timing implemented

Inspected refund adapter/worker: settlement does NOT automatically dispatch an unpaid refund obligation. Owners must initiate it again after funding. Processing/unknown requests are reconciled through provider reads without a new refund POST; explicit insufficient-balance rejection requires new owner request.

Implemented preflight in tenant refunds using validated bound merchant's matching-currency breakdown.available. Excludes pending, total and converted funds; malformed/missing/ambiguous balance fails503, insufficient returns409 before a processing request is claimed or money dispatched. Existing provider not_enough_balance handling, request history and unknown-outcome fences preserved. Actual sandbox read-backed preflight for first new USD40 booking refused on USD7.63available, no request created; refund POST explicitly disabled in this verification harness. No new money action.

Shared customer copy now targets eligible refunds within3business days of request with settlement-delay/contact language and separate bank-credit timing; not a72-hour guarantee or automatic schedule. Generated checkout/FAQ and owner CMS panel updated. Four existing member account cancellation prompts updated. Cancellation emails for agreed online-payment bookings now include same server timing text in plain text and HTML; rendered locally, not sent. CMS saved FAQ browser verified. Paid snapshots/preset percentages unchanged.

65focusedtests passed including available-only/invalidcurrency/malformedbalance/exactfunds/manualretry guards and receiver isolation. Initial receiver test required sandbox escalation for loopback binding; rerun all65passed. CMS and full platform workspace typechecks passed. API restarted safely with all operational jobs and owner SMS disabled, now session8908. No productionchange, push/deploy.

Remaining gaps documented in APPOINTMENT_REFUND_POLICY.md: no aged refund reminder/deadline tracking; no automatic dispatch after settlement; full refund pending funds; owner/customer role separation not independently tested; processor expenses and concurrent balance changes remain relevant. Keep live activation/release gates unchanged.


## 2026-12-09 Daily FIFO refund queue implemented and sandbox accepted

Owner approves once; local sandbox tenant refunds now use a durable queue. Waiting approvals automatically retry daily using only the bound merchant/currency available balance, oldest approved_at then UUID first. Whole refunds only; no skipping an unfunded head and no cross-business/currency funding. Server-only tables tenant_refund_requests/groups/events and service-only SECURITY INVOKER RPCs applied to verified server projectacxepovfklgthxmteqxr (same configured API project). This is an additive shared schema change, not production activation. Browser table reads/writes and anonymous RPC execution denied; RLS enabled. Security advisor's no-policy INFO is intentional for server-only tables. Unrelated existing advisor warnings were not changed.

Daily cadence is durable next_run_at per merchant/currency/environment,24hours after each run. Existing tenant worker wakes every60seconds and claims due groups with a5minute database lease; transitions renew/fence the lease, and claims prevent replicas or manual actions from double spending. Batches page50until drained or funds/review block, then release. Restart does not reset schedule. Queue flag WHOP_TENANT_REFUND_QUEUE_ENABLED defaultsfalse; local ignored sandbox.env explicitlytrue. Production deploy mapping defaultsfalse; no live secret/flag changed, no push/deploy. Both queue flag AND tenant reconciler worker must run for processing. Local API operational jobs remainoff, owner SMSoff. API session53015, receiver53622, CMS67605, Smart4685, existing restricted tunnel96792.

Durable approval key prevents replay creating another request; one active refund per payment. Exact approved cumulative target, original payment, approval actor/time, attempts and state events retained. A new provider attempt is permitted only before first dispatch or after definite balance refusal and fresh readback. Unknown/submitting/processing outcome never triggers another POST; reads reconcile, ambiguity becomes needs_review and blocks younger refunds. Existing webhook, payment-level fence and provider readback reused. No reliance on provider key retention beyond24hours; API pin unchanged. Old legacy/Strict obligations are NOT automatically enrolled. Owner-only enqueue/status routes preserve tenant checks; all new tenant manual refunds join same queue when enabled. Booking status and money status remain separate.

Actual sandbox acceptance:
- Owner CMS approved USD1 against order2c9cf4bd-ac88-4c0e-ad13-1145b25ba3f7/paymentpay_sbbgGUMRrNw9B4/booking0136a81f-cfcd-47e9-a2b1-0c770f3de5b0. Request946e06fe-2952-43c8-9bc4-b2bae76fb85f queued, then existing background worker automatically submitted once (no second click or forced run). Attemptc3ee6ccf-ab8e-497e-944e-0166e8601a3f succeeded. Whop partially_refunded/refundedUSD1. Signed refund.created msg_sQlcW0ogJtHZb0OT4HPMolkB, resourcerf_3IfaUXslyqKtEeN, done first attempt/noerror. Replaying approval key returned same succeeded request. Available balance6.63, pending263.98.
- Owner CMS recorded business cancellation of Dec11 10AM booking448dc109-90c6-4047-89ed-8d56b0560213/order69891f28-608b-47ea-8856-f7215fbb383f/paymentpay_u0n4u64e5t1XhA: fullUSD40due,0retained. Explicit Approve and queue USD40 clicked once. Request00da7c05-c7fe-463c-ad10-5ec5287adaa4 remains waiting_for_funds, attempt_idnull, original payment refunded0. Sandbox-only forced next-day pass verified low funds without provider submission; immediate normal second pass claimedfalse. Approval is preserved for future automatic daily settlement checks. Worker must remain running for that to occur; no claim that tomorrow's real funded full refund has already completed.
- CMS reopened booking showed waiting status, approval date, disabled duplicate approval, and daily-queue explanation. Generic approval now says Approve refund and distinguishes queued from issued success; status refreshes every30seconds. Main CMS Reports1–11December browser verifiedUSD289/eight paid transactions, affected9AMrowUSD39; waiting10AMfullrefund stillUSD40. Queued amounts do not reduce revenue prematurely.

Validation:74focusedtests pass, including FIFO head blocking, zero-to-funded retry, concurrency, crash/timeout/unknown outcome, external refund readback, environment gates and multi-page draining. CMS and full platform workspace typechecks passed. Real database transaction asserts exclusive claim and daily schedule; tests rolled back. Initial server-only schema permissions checked live. No new customer charge. Only USD1 additional sandbox refund; originalUSD30partial acceptance retained. Full monetaryUSD40 success still awaits available funds.

Remaining production gate: review/release implementation and schema, dedicated live tenant config/webhook/worker monitoring, explicit queue/reconciler activation and authorised deployed verification. No production activation. Operational enhancements such as proactive overdue reminders/customer completion outbox and a dedicated manual exception-resolution screen remain separate; current needs_review status blocks unsafe retries and is visible to owner. Provider refund notifications are not replaced.
