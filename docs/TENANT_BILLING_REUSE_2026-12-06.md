# Tenant payment reuse from Stemfra billing

Canonical implementation guide: [Connected business payments blueprint](CONNECTED_PAYMENTS_BLUEPRINT.md).

Peter directed reuse of existing accepted billing workflows, with no repeat provider transactions just to re-prove shared behavior. UI design remains deferred. Account credentials, payment IDs, customer ownership and subscription versus appointment records remain separate.

| Concern | Reference and evidence | Reuse / remaining difference |
| --- | --- | --- |
| Signature validation | lib/whop/core.js verify, SDK unwrapWebhook; WHOP_SANDBOX_WEBHOOK_RUNBOOK.md records signed provider replay accepted November4 | Tenant route calls the same verifier. Existing signature/provider transport acceptance is carried forward; new endpoint, secret and sub-account-event configuration still need an appropriate reachable receiver. |
| Durable events and retries | lib/whop/webhookInbox.js enqueue/drain/retryPlan; historical replay completed without duplicated billing records | Tenant route now uses the same inbox and worker. Queue account namespace tenant:<parent account> separates it from subscription events while sandbox remains separately scoped. New tenant event processing validates merchant/order/quote before writes. |
| Card token and bank action | Pinned @whop/elements(-react)1.9.0, createConfirmationToken and payments.handleNextAction; WebsiteCardPayment.tsx reference | Same SDK operations used by appointment checkout. No new challenge transaction performed. WHOP_ELEMENTS_CHECKOUT.md still records actual issuer challenge/return as a shared open acceptance item; do not mark that debt passed without newer evidence. |
| Unknown payment / quote expiry | lib/purchaseCard.js, tests/purchase-card-expiry.test.js, dated December3 attempt-expiry/idempotency recovery | Retain the exact conservative approach: fresh attempt key only for a fresh attempt, unknown outcomes fenced, known quote_expired can release its matching unpaid fence. Tenant slot must also remain held. Do not redo accepted billing transactions. |
| Refund/dispute readback | lib/whop/financialState.js plus whop-financial-state.test.js | Extracted identical provider readback/snapshot and resource-account verification into lib/whop/paymentFinancialState.js. Billing continues using these functions with unchanged output. Tenant adapter additionally validates site/environment/order/quote/currency/total. |
| Refund initiation | CMS BookingDetailModal.tsx and controllers/cms/refundsController.js previously Stripe-only; Whop billing had status reconciliation, not proven CMS booking refund initiation | Preserved existing Refund / full-or-partial / Issue refund controls. Tenant adapter now resolves the Whop order first, bounds amount to provider remaining balance, persists request fence in existing attempt JSON and uses the Whop refund endpoint with stable idempotency key and no automatic retry after uncertainty. No refund issued yet. |
| Refund reporting | Existing paid original amount and reports classification | Retain original booking amount. Provider-confirmed cumulative refund goes in metadata; partial stays paid, full becomes refunded. Online report and commission exclusion use remaining net amount. No additional Stemfra fee. |
| Booking cancellation | Existing owner decision separate from refund | Preserve this distinction. Canceling a booking must not silently issue a refund, nor should refund silently cancel a calendar appointment. Financial and appointment states remain separate. |

New checks in this slice: seven tenant financial/namespace tests plus existing focused suite total34 passing tests (includes three billing financial regressions for the extracted helper). CMS typecheck and source/diff checks passed. These are local adapter/regression checks, not repeat provider payments. Read-only execution of the shared helper against existing sandbox payment pay_1c7kFZt7PEER5u returned paid/succeeded/refunded0.

## Prepared next acceptance

CMS tab3, Bookings -> December7 -> Sandbox Customer,10:00AM, paid40. Opened the existing Refund control and left amount blank for full refund. Final Issue refund is manual. No provider refund, cancellation, new charge, email or SMS was executed. After user action, verify actual merchant refund, unchanged Stemfra platform fee, booking refund state, report totals and retry fencing. Do not click again on an uncertain result.

Dedicated tenant webhook signing secret and reachable provider receiver remain unconfigured. No public tunnel or production deployment was created. Parent billing signed delivery evidence is reused; account-specific routing/configuration remains a release gate. Reconciler remains gated and local operational/background billing jobs remain disabled. Source/API36989 on4059, CMS5180. No commit/push/deployment.

Official refund contract checked against installed SDK2.6.0 and https://docs.whop.com/api-reference/payments/refund-payment. Request uses payment ID and partial_amount in payment currency units; response is a Payment, so success is based on provider readback rather than invented refund IDs.

## 7 December 2026: actual refund attempt and local recovery checks

Full USD40 refund was attempted by Peter through the CMS. Whop returned400/not_enough_balance, with no refund created. Merchant has USD0 available and USD37.63 pending to December9. Booking/report remain confirmed/paid and USD40 online, correctly. Exact rejection is now stored distinctly from unknown outcomes; a fresh owner action is required after funding. Original rejected request remains in history when replaced.43 focused tests pass, including tenant event projection/isolation and restricted receiver boundaries. Shared accepted billing behavior is not re-tested through another charge. Actual refund success, tenant provider delivery and issuer challenge remain open.
