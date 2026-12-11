## Current update: 11 December2026

The pending Marketplace prerequisites are now applied and the hidden USD20/month Whop plan is configured in sandbox and main. Peter named the plan Marketplace, while keeping Basic capabilities and the exact shared CMS/booking content. Real local API/cart and automated checks passed; no transaction, push or deployment. [Current configuration evidence and remaining scope](MARKETPLACE_CONFIGURATION_2026-12-11.md). Earlier pending statements below are historical.

# Marketplace as Basic, 11 December 2026

## Approved scope and decisions

Peter approved Marketplace using Basic's existing CMS and payment flows at USD20/month rather than USD50/month. Implement and test locally; restart needed servers. No push, deployment, hosted migration, booking, payment, cancellation, refund or provider-account creation. His follow-up requires the exact shared Basic CTA, `Continue`, rather than `Continue to payment`.

Preserve the existing multi-site suspension, deferred advance renewal reminders, wildcard/Cloudflare-for-SaaS domain architecture and retired payment paths. This task changes no production flags or credentials. Marketplace remains a distinct acquisition price within Websites, not a separate CMS or tenant payment implementation. AI, Pay and Business are unchanged.

## Implemented locally

- `websitePlans` maps `marketplace` to Basic capabilities at USD2000 cents. Public Basic remains USD5000 cents. CMS billing/recovery and server entitlement checks recognize this key. Marketplace excludes Front Desk and the included custom-domain allowance, just like Basic. Provisioning removes seed testimonials and records Basic's plan in accepted fees metadata.
- Marketplace acquisition uses the existing custom card integration with provider-controlled fields. It persists a provider checkout binding and enters the same owned website intent, subscription, invoice, receipt-outbox and access lifecycle as Basic. Completion waits for billing reconciliation and the normal domain/media callback before marking complete. The provisioning RPC remains the atomic site checkpoint on retries.
- Signed provider snapshots use product `website` for this Basic variant. Legacy `marketplace` provider metadata is accepted only for the dedicated Marketplace plan. Incomplete setup consumes its own initial events; completed purchases allow renewals and lifecycle events to reach shared reconciliation. Amount, currency, owner, environment and checkout bindings remain checked.
- Deferred plan changes preserve the Marketplace acquisition channel, including USD20 Basic when returning from a higher plan. The owner-authenticated CMS endpoint supplies comparison prices; the frontend does not decide a discounted price.
- Claimed, live and bookable Marketplace profiles pass the same tenantPayments props to the shared BookingForm. Existing merchant verification, collection settings, cancellation policies, booking-management email links and automatic-refund idempotency remain shared. Unclaimed profiles cannot accept bookings. Package/gift prompts remain at their existing setting.
- Updated obsolete pay-at-venue-only help/pricing text. The shared final booking CTA is `Continue` for online payment and `Confirm` for venue payment. This corrects the shared fallback branch without a Marketplace-only label override.
- Prepared the canonical migration `supabase/migrations/20261211095353_marketplace_basic_billing.sql`: immutable sandbox/main USD20 catalogue rows, checkout binding column, Basic subscription label/channel metadata and readiness checks. No hosted migration was run.
- Added Marketplace keys to the existing GitHub workflow/runtime manifest. Existing enable flags remain defaults-off. Enabled checkout requires a dedicated correctly priced provider plan, matching database catalogue, Smart seed and public return origin. Release schema verification conditionally checks exact Marketplace migration sources and seed readiness. Marketplace booking origin must be in WHOP_TENANT_RETURN_ORIGINS. No GitHub, Cloudflare or Whop settings were written.

## Verification actually performed

- Server offline release suite: 189 passed, plus one isolated PostgreSQL Marketplace reconciliation test passed. Includes Marketplace purchase/claim boundaries, real PGlite provisioning/publication/reconciliation, repeated event/invoice safety, renewal/cancel-renewal snapshots, USD20 recovery and deferred downgrade, Basic entitlements and domain allowance, and literal deployment configuration transfer.
- Additional Marketplace public API tests: 16 passed against isolated local data.
- Platform release checks: 10 passed. Full workspace TypeScript checks passed. Marketplace production build passed with configured public HTTPS build origins, without deploying. Final CTA-only Marketplace typecheck passed. Existing Vite large-chunk advisory remains.
- Browser: real Marketplace app at localhost5186, USD20/month cart, claimed business profile, service/date/time steps, shared customer details, both payment radio choices, online `Continue` and venue `Confirm`. No final CTA, terms acceptance or transaction was submitted. The browser data/account/availability responses are isolated fixtures served outside the product source, not an exercised Whop integration or hosted CMS onboarding.
- `tests/marketplace-basic-local.cjs` is the read-only browser acceptance host: no env files, provider credentials, remote database or jobs; all non-GET requests are blocked. Product pages have no QA banner or alternative components.
- An exploratory run of the broader historical `whop-transactions.test.js` included its unrelated AI fixture and failed `workspace_environment_mismatch`. AI was not changed. The final release command runs the Marketplace database test explicitly; all current Websites/Marketplace release checks above passed. This is not an AI acceptance claim.

## Running local servers

GET checks returned200 for API http://localhost:4059/health, CMS https://localhost:5180, Smart Site http://localhost:5185, Marketplace http://localhost:5186 and isolated review offer http://localhost:4016/api/marketplace-purchase/offer. CMS certificate verified against the existing local CA. Recreated missing temporary localhost TLS certificate at the existing configured paths; no trust-store change, private key0600.

API starts with BACKGROUND_JOBS_ENABLED=false, OWNER_SMS_ALERTS_ENABLED=false, WHOP_TENANT_RECONCILER_ENABLED=false and WHOP_WEBHOOK_QUEUE_ENABLED=false. Startup confirmed jobs disabled. No local Twilio interaction.

Marketplace's ignored `.env.local` currently points VITE_SERVER_URL to http://localhost:4016 for safe browser review and VITE_CMS_URL to https://localhost:5180. The real API remains on4059. To return Marketplace to shared API reads, set VITE_SERVER_URL=http://localhost:4059 in that ignored file; Vite reloads. No app code swap is needed. The read-only host may then be stopped. No fixture is written to Supabase.

## Remaining prerequisites and next action

All source changes remain uncommitted locally in Server and Platform. Deployed baselines remain Server b4175b9 and Platform0f8884d; not freshly reverified remotely in this task.

Before enabling the real acquisition path, the authorized target database needs the pending Marketplace migrations (including the new Basic billing migration), a real Smart seed, the dedicated USD20 Whop plan binding in the chosen account/environment, its existing shared webhook/lifecycle configuration and the allowed Marketplace return origin. No account/plan or migration readiness is claimed from isolated browser responses. Each business must use its own verified merchant binding and enable collection through the existing CMS. Existing tenant-payment acceptance is reused; no transaction repetition is implied.

Next: Peter reviews the local screens and decides when to authorize external configuration/migration and release. Keep all current decisions unchanged and do not push/deploy or submit transactions without that authorization.
