# Production payment readiness review, 9 December 2026

Read-only review requested after actual Front Desk appointment/class handoff acceptance. No payment/refund or activation performed.

## Reuse accepted evidence

PAYMENTS_LOCAL_ACCEPTANCE_2026-12-09.md remains the consolidated reference. Existing sandbox appointment success, decline, issuer challenge, abandoned-checkout recovery, signed event reconciliation, Moderate monetary partial refund and daily queued USD1 refund are accepted within their recorded scopes. Do not charge again merely to repeat them. Latest actual Front Desk appointment/class handoffs reached provider card fields with prefilled identity and real quotes. Class-seat guard is applied;24isolated PostgreSQL tests passed. Neither new handoff was paid, deliberately.

## Remaining checks

1. Existing approved USD40 full refund: fresh readback request00da7c05-c7fe-463c-ad10-5ec5287adaa4 is waiting_for_funds,attempt_idnull,last_errorWaiting for sufficient available funds. Do not create another approval or charge. Once funded and separately authorized, verify the existing queue completion, provider/signed event, booking and reports. Available balance was NOT re-read in this review.
2. New class monetary completion: one separately authorized sandbox class payment should confirm exactly one held seat, reconcile to CMS/reports and deliver the management email once. Handoff/quote/concurrency tests do not prove that full completion.
3. New customer automation: actual paid customer email-link cancellation should enqueue the accepted-policy refund without owner approval and repeated requests must retain one obligation/refund. Current isolated tests prove calculation and idempotency; do not substitute older owner-approved partial/queue acceptance for the new customer-origin monetary path. Paid cancellation/reschedule email/role boundaries need browser acceptance with a distinct customer identity. No transaction authorized by this review.
4. Launch markets and identity: last actual tenant handoffs are USD and use the same approved test inbox. Existing subscription CAD/GBP/KES evidence does not establish tenant merchant payments in those currencies. Verify the chosen launch countries/currencies and separate business/customer access before advertising them; preserve the tested market scope if launching narrowly.
5. Production rollout: code is still local, no release claimed. Deploy the approved code with collection gates OFF, then verify exact deployed versions/routes, live tenant credentials/merchant verification and card/payout readiness, approved return domains, dedicated signed tenant webhook routing and replay, worker/queue operation and monitoring for waiting_for_funds/needs_review. No fresh live provider/configuration verification performed here.

## Production configuration gap, fixed locally

Current .github/workflows/deploy.yml maps WHOP_TENANT_* payment/checkout/webhook/queue/reconciler settings, gatedfalse. The workflow explicitly REPLACES Hostinger's environment on deploy. It does NOT map CUSTOMER_BOOKING_MANAGEMENT_ENABLED, CUSTOMER_AUTO_REFUNDS_ENABLED, BOOKING_MANAGE_TOKEN_SECRET or optional BOOKING_MANAGE_PUBLIC_ORIGIN. .env.example documents them. bookingManagementToken.js omits email links when disabled; routes/bookingManagement.js returns503 when management or paid-cancellation automation is off. Add the required secret/flag deployment mapping before release, keeping activation separately gated. The optional origin may remainunset to use each tenant domain; never set a localhost production override.

Final production enablement remains Peter's separate explicit decision. A production test charge is not inferred or required by this status query; obtain explicit authorization for any transaction. Subscription and AI product release gates remain separate.

## Deployment mapping fix, 9 December 2026

The missing configuration wiring is now fixed LOCALLY in .github/workflows/deploy.yml. Both CUSTOMER_BOOKING_MANAGEMENT_ENABLED and CUSTOMER_AUTO_REFUNDS_ENABLED map from matching *_PROD GitHub Secrets with false defaults. BOOKING_MANAGE_TOKEN_SECRET and optional BOOKING_MANAGE_PUBLIC_ORIGIN map from the same-named *_PROD secrets. No secret created, read, rotated or changed, and no production runtime settings were changed. Normal tenant-domain links work when the optional origin is unset. The signing key must remain stable across instances/releases; at least32characters is required when management is activated. Existing payment/checkout/queue/reconciler gates are preserved.

.env.example and workflow setup comments document the four names, off defaults, stable key, HTTPS-only optional origin and management/queue/reconciler dependencies. YAML parsed successfully. A local isolated checker rendered the workflow with no activation secrets, confirmed all six related defaultsfalse, no sandbox fallback, no token/origin value requirement while disabled, no generated link or database access while disabled,503from disabled management and paid-refund gates, no worker start, missing signing key failure and HTTPS tenant-domain link behavior. Production localhost override was rejected. No .env loaded, network or provider operations used by that checker.18focused booking-management/token/automatic-refund/queue regression tests passed with isolated doubles; diff check passed. No UI source changes or browser recheck required for configuration-only edits.

Production release verification and provisioning the real server-only signing key remain future gated work. This resolves the local wiring gap, not a deployment or activation. No payments, refunds, migrations, pushes or deployments submitted.
