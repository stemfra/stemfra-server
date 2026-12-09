# Payments: local acceptance and release handoff

Updated 9 December 2026 at Peter’s request. This consolidates the completed local work and supersedes earlier in-progress payment summaries. Evidence below comes from the recorded sandbox/browser checks; this documentation update did not run another transaction or balance check.

## Current decision

Local subscription and appointment-payment work is accepted within the tested scope. The outstanding funded acceptance is the full USD40 tenant refund. Discovery and demonstration calls can start. All changes remain local; production payment activation, push, deployment and public publishing remain pending Peter’s explicit instruction.

## Completed locally

| Area | Accepted result |
| --- | --- |
| Website subscriptions | Basic USD50, Standard USD199 and Business USD299 sandbox checkout, payment confirmation, email verification, site provisioning, CMS setup, recurring billing and paid invoices. |
| First-time buyer | Fresh alias account password creation submitted by Peter, actual password sign-in, correct owner/site, saved business name **Fresh Account Launch Acceptance**, four-stage setup and reopened local preview. Basic has no AI option and the new site has no fictional customer reviews. |
| Account handoff | Checkout login carries the intended email/site. A different existing CMS account remains on sign-in with an explicit mismatch message; the matching account opens the purchased site. Both browser paths checked. |
| Setup recovery | Verified setup grant lasts **10 minutes**, as requested. The same paid purchase was recovered without another payment. |
| CMS plan changes | Owner selects a plan and owned saved card. Upgrade/downgrade at next renewal, no proration or immediate scheduling charge; scheduled change can be cancelled. Accelerated sandbox Standard-to-Business USD299 and Business-to-Standard USD199 payments reconciled once, with correct invoices and AI entitlements. Unknown provider outcomes read-repair the existing payment, never blindly charge again. |
| Template offer | Shared template cards, previews and Start links select Standard USD199 and preserve template/vertical/country. Business remains USD299. Gallery and destination checkout checked locally. |
| Tenant appointment payments | Provider-controlled card fields, quote/total checks, paid booking confirmation, signed events and CMS/report reconciliation. Issuer challenge, card decline and checkout departure/recovery accepted in sandbox. Zero additional Stemfra commission in this tested tenant flow. |
| Cancellation policy | Moderate default: 25% late-cancellation fee/50% no-show fee. Strict: 50%/100%. These are retained fees, not refund percentages. Timely customer cancellation with at least 24 hours’ notice and business cancellation receive a full refund of the payment. Owners may waive fees. Accepted checkout policy snapshots remain attached to bookings; later policy edits do not rewrite them. CMS settings, customer cancellation, booking/report calculations and FAQ copy accepted. |
| Monetary partial refund | Actual Moderate USD30 refund reconciled through provider, signed event, booking and reports. Separate automatic queued USD1 refund also accepted. |
| Refund queue | Durable owner approval, daily oldest-first processing per merchant/currency/environment, available-funds preflight, whole-request allocation, concurrency claims, attempt history and unknown-outcome safety. Customer copy targets 3 business days, with settlement-delay and separate bank-posting language; no instant-refund or guaranteed 72-hour promise. |
| Setup-call local repair | Meet adapter now returns the persisted joining link to confirmation text/HTML/ICS. Unsent email is not marked sent. Five isolated adapter/builder tests cover this and tenant isolation. Local date/time/contact journey checked; copy describes Stemfra confirmation and calendar attachment accurately. |

## Outstanding refund acceptance

The existing full USD40 business-cancellation request is already approved and waits for available funds. **Do not create another approval or charge solely to repeat this test.** When funds are available, inspect the existing queue request, allow the intended worker to process it, then verify provider refund, signed event, booking obligation/cumulative amount and reports. Record the actual result and any failure without promising a settlement time.

Strict USD20 monetary execution remains additional policy-variant coverage; its calculation/cancellation flow passed, but it must not be represented as a separate executed monetary refund. The completed Moderate partial refund and queued USD1 test establish the recorded partial-refund and retry evidence.

## Evidence and verification

- Fresh buyer: purchase `98f480e9-0c5b-4d97-86f6-70440647f940`, site `77ea979f-7c7e-468a-afe9-67bb105a8612`, invoice `pay_MHjVIkOgi7XxHY` Paid USD50; test inbox alias `eenglishwithpeter+launch1209@gmail.com`.
- [Subscription payments, membership IDs and accelerated boundary limitations](WEBSITE_PLAN_CHANGES_2026-12-09.md).
- [Connected payment and refund evidence](CONNECTED_PAYMENTS_BLUEPRINT.md), [dated tenant acceptance](TENANT_WHOP_PAYMENTS_2026-12-06.md), [policy and operations](APPOINTMENT_REFUND_POLICY.md).
- Latest focused acceptance:39 setup/identity/purchase/plan-change/Meet tests passed. Full platform workspace typecheck, CMS build and Websites client/SSR build plus 99-route prerender passed. Existing large-bundle warnings remain. Earlier wider payment/refund test results retain their own dates and scopes.

## Release boundaries and other limits

Production subscription, tenant-payment, refund-queue and plan-change configuration/activation remain held. A local production build is not a deployed release. Before activation, use the approved release/configuration checklist and verify the deployed routes, dedicated credentials, webhook routing, worker monitoring and feature gates. Do not silently enable a production flag.

Plan boundaries were accelerated on disposable sandbox fixtures; a naturally elapsed monthly renewal has not been observed. Existing site content/design is retained across plan changes; automatic Basic one-page/multi-page design conversion remains separate scope. Google OAuth was not exercised. Setup grants are process-local and expire on API restart; multi-instance durable handoff is not claimed. Real external setup-call calendar/email delivery remains separate unverified integration acceptance. None of these is a blocker to manual discovery/demo calls; do not advertise them as passed.

No passwords, OTPs or secret keys belong in documentation. No new payment, refund, client outreach, push or deployment was performed during this documentation update.
