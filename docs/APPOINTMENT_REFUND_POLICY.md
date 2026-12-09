## 2026-12-09 Refund payment panel reference styling and currency

BookingDetailModal Payment section now mirrors checkout reference styling: light-grey rounded container, white rounded card,18px heading and purple Refund action aligned right. Refund toggles an accessible expanded section with a rounded amount field, explicit currency-code label, retained queue/balance guidance and purple Approve refund button. Cancel collapses the amount section; no refund/booking status logic changed. Browser verified collapse/expand and retained the open form; Approve refund was not clicked.

Removed hardcoded USD formatting in the detail modal. Currency now prioritises booking metadata online_payment_currency (captured from the original payment); service currency is a fallback for historical bookings missing the capture, then existing legacy USD fallback. The same resolved currency is used for the cancellation decision panel. Refund engine already binds its currency to the original payment order; it is not inferred from business/customer country or converted on refund. Two local checks passed, including captured CAD taking precedence over a later USD service setting and GBP/legacy fallbacks. CMS typecheck and diff checks passed. All changes local, no refund submitted, production payments activation pending.

## 2026-12-09 CMS cancellation policy and template coverage

Cancellation and refund policy is now in the CMS Legal group using the existing Privacy Policy section editor, Save/Discard controls, unsaved guard, SEO and live preview. An authenticated, site-scoped idempotent initialiser adds missing pages/sections without replacing owner edits; this avoids a bulk remote migration. Existing and future sites acquire the page when their CMS page list/editor is opened. Six full templates and Smart Site expose the policy route; their own legal-page design and footer are retained. Gyms remains an empty deferred placeholder. Marketplace directory profiles retain their existing separate legal links and do not gain a broken tenant-policy link.

Normal policy pages render the saved published CMS content. New appointment checkouts capture that wording with the numeric refund policy and a content-sensitive version; existing checkout links retain their accepted snapshot. Editing prose does not alter automatic refund percentages: the CMS reminder directs owners to keep wording aligned with Booking settings. No refund calculation, production activation, push or deployment changed.

Browser verified the fresh unpublished acceptance site's CMS editor, a saved text edit surviving reload and appearing in the Barbers tenant page/live preview, then restored the original wording. 32 focused policy/checkout checks passed and the new local CMS endpoint returned401 without authentication. Workspace typechecks passed: the full run found one optional footer-link type mismatch in Marketplace; it was corrected and that workspace passed on rerun. All other workspaces passed the full run. Return to the existing Smart booking payment popup for continued UI review. Full USD40 refund remains pending funds.

## 2026-12-09 Linked tenant cancellation policy

Tenant checkout now retains the required agreement checkbox with a Cancellation and refund policy link instead of the full policy paragraph. The link opens a separate page using each template's existing legal-page layout, preserving checkout progress. All seven booking templates expose /cancellation-policy. Booking links render the policy snapshot captured for that order; a page without an order renders the current business policy. The public endpoint returns legal text/version only, checks site visibility and order/site/environment ownership, and exposes no customer details or checkout credentials. Existing acceptance enforcement is unchanged.

Verified locally: Smart checkout link opened the correct Moderate policy in a separate tab; 15 focused policy tests and the full platform workspace typecheck passed. No card payment submitted, no push/deployment, and production payments activation remains pending. Full USD40 refund acceptance remains pending funds.

## 2026-12-09 Consolidated payment acceptance

**Local payment work is accepted within the tested scope. Full USD40 refund acceptance remains pending available funds. Production payments activation remains explicitly pending.** Basic/Standard/Business subscriptions, fresh-account CMS setup, account-correct login handoff, next-renewal plan changes, tenant booking payments, recovery/decline, policy flows, actual Moderate partial refund and daily FIFO queue acceptance are recorded in the consolidated status below. Setup validity is 10 minutes; template offers select Standard USD199. Discovery/demo calls may start.

The [current payment acceptance and release handoff](PAYMENTS_LOCAL_ACCEPTANCE_2026-12-09.md) is the status source of truth. Earlier entries below are historical checkpoints, not additional current blockers. It retains the exact full-refund next action, Strict monetary-variant coverage and external/natural-renewal/design-migration limits. Latest 39 focused checks, full platform typecheck, CMS and Websites builds passed; evidence is carried forward, not rerun for this documentation update. No transaction, balance check, push, deployment or activation occurred.

# Appointment cancellation and refund policy

## 8 December 2026 acceptance update

Actual Moderate sandbox checkout/payment and CMS customer cancellation passed: USD40 paid, USD30 refund due, USD10 retained, booking cancelled while payment stays paid. Report remains USD80 across two actual payments until monetary refunds execute. Strict browser payment/cancellation remains pending customer policy agreement/submission. Seven isolated flow tests passed for both presets, business cancellation, no-shows, timely cancellations, policy snapshots and customer ownership. Actual refund execution remains pending available funds. See [dated evidence](TENANT_WHOP_PAYMENTS_2026-12-06.md#moderate-paid-cancellation-acceptance-8-december-2026).


Implemented locally; updated 9 December 2026. Actual USD30 partial refund passed provider, signed event, booking and reports. Full refund remains pending available funds. No production deployment.

## Business settings

Open CMS **Website → Settings → Payments**, then **Cancellation and refund policy**. Select **Moderate (default)** or **Strict** and select **Save refund policy**. The choice can be changed at any time without changing code or deploying. The displayed percentages are fees retained from the full prepaid amount, not extra charges to the customer.

| Cancellation | Moderate (default) | Strict |
| --- | --- | --- |
| Customer gives at least 24 hours' notice | 100% refunded | 100% refunded |
| Customer cancels with less than 24 hours' notice, before the appointment starts | 25% fee; 75% refunded | 50% fee; 50% refunded |
| Customer does not attend | 50% fee; 50% refunded | 100% fee; no refund |
| Business cancels the appointment | 100% refunded | 100% refunded |
| Owner waives the fee | 100% refunded | 100% refunded |

For a $40 prepaid appointment, Moderate returns $30 for a late cancellation and $20 for a no-show. Strict returns $20 for a late cancellation and $0 for a no-show. Both return $40 for a business cancellation, timely cancellation or waiver, less any amount already refunded. Amounts are rounded to the nearest minor currency unit.

The window is measured against the appointment start instant. Exactly 24 hours is timely. An appointment cannot be marked as a no-show before its start. A cancellation at or after its start is handled as a missed appointment rather than a timely cancellation.

The current interface offers the two approved presets. Switching them changes percentages for future checkouts. It does not offer arbitrary percentage overrides, new card-on-file charges or deposits. The preset definitions are centralised on the server and returned to the CMS; no percentage is taken from a buyer request.

## Customer agreement and existing bookings

New online checkouts show the cancellation/refund terms and require agreement before payment. The server saves the policy values and version on the payment order before the payment attempt, and saves agreement with the claimed attempt. Each paid booking uses that agreed snapshot, even after settings or future preset definitions change.

Existing bookings without a recorded policy agreement remain subject to manual review. Do not attach the new policy retroactively to the earlier sandbox $40 payment. A policy change does not rewrite an existing FAQ page; update its answer using the saved policy's **Copy FAQ answer** button.

## Applying the policy

For an eligible paid booking, the CMS cancellation action opens **Cancellation and refund**. Choose **Customer cancellation** or **Our business is cancelling**. The latter always calculates a full refund, regardless of the selected policy. Marking a no-show uses the same agreed policy.

The panel shows refund due and retained amount before confirmation. An owner can choose **Waive the fee and give a full refund**, with a reason. Waivers retain the original decision and record who waived the fee and when. A previewed waiver must be saved before it can be used for a larger refund.

Recording a cancellation records the calendar status and refund obligation. It does not itself move money. The explicit **Issue … refund** action uses the existing tenant refund adapter and its provider confirmation, cumulative amounts and duplicate-request protection. A cancellation is not proof a refund succeeded. Existing full/partial manual refund controls remain available for legacy bookings and exceptions.

Supported member account pages request a server refund preview before the existing cancellation confirmation. The amount is checked again on submission; if crossing the deadline changes it, cancellation is rejected for review rather than silently using a new amount. Member ownership is checked before preview or cancellation. CMS policy editing, decisions and waivers require the site owner.

## FAQ wording

Use the answer corresponding to the saved policy. Keep the website FAQ consistent with checkout. These answers describe full prepayment; they do not describe charging a saved card after a missed appointment.

### Moderate

**What is your cancellation and refund policy?**

Cancel at least 24 hours before your appointment for a full refund. If you cancel with less notice, we retain 25% of the payment as a cancellation fee and refund 75%. If you miss your appointment without cancelling, we retain 50% as a no-show fee and refund 50%. If we cancel your appointment, you receive a full refund. We may waive cancellation or no-show fees. Refunds are not instant. We aim to issue eligible refunds within 3 business days of your request. Payment settlement may delay processing; contact us if your refund has not been issued within that time. Refunds return to the original payment method, and your bank may take additional time to show the credit.

### Strict

**What is your cancellation and refund policy?**

Cancel at least 24 hours before your appointment for a full refund. If you cancel with less notice, we retain 50% of the payment as a cancellation fee and refund 50%. If you miss your appointment without cancelling, we retain 100% as a no-show fee and refund 0%. If we cancel your appointment, you receive a full refund. We may waive cancellation or no-show fees. Refunds are not instant. We aim to issue eligible refunds within 3 business days of your request. Payment settlement may delay processing; contact us if your refund has not been issued within that time. Refunds return to the original payment method, and your bank may take additional time to show the credit.

## Implementation reference and reuse

- Server presets, versioning, copy and calculation: `lib/tenantPayments/refundPolicy.js`.
- Stored agreement and payment attempt: `lib/tenantPayments/checkout.js`.
- Canonical paid-order policy, decision, waiver and metadata compare-and-set: `lib/tenantPayments/cancellationPolicy.js`.
- Owner authorization and settings persistence: `routes/cms/refundPolicy.js`.
- Customer-owned preview/cancellation: `controllers/siteMembersController.js`.
- CMS selector and saved FAQ: platform `stemfra_cms/src/components/settings/RefundPolicyCard.tsx`.
- CMS cancellation and explicit refund: platform `stemfra_cms/src/components/bookings/BookingRefundPolicyPanel.tsx`.
- Existing monetary execution: `lib/tenantPayments/refunds.js`, now with an available-balance preflight.

Settings use existing `sites.booking_config.online_refund_policy`. Booking metadata contains the UI snapshot/agreement and cancellation decision; the server calculates from the server-owned paid order's policy and total, not the editable booking price/policy copy. No schema migration or new provider setting is required. Server-only configuration controls sandbox selection; no environment-specific customer copy was added. Stemfra commission remains zero.

For Stemfra Pay, reuse the policy/decision contract and financial adapter boundary. Do not copy account IDs, secrets or acceptance conclusions across products. Pay runtime adoption remains separate work.

## Verification and remaining gates

- 55 focused local policy/tenant-payment tests passed, including both presets, exact notice boundary, no-show timing, business cancellation, waivers, rounding, previous refunds, snapshot preservation, tenant scoping, canonical paid amount, idempotency, cutoff preview changes and required checkout agreement.
- All platform workspace typechecks passed after changes.
- Browser: actual sandbox site's settings initially displayed Moderate; selected/saved Strict, reloaded and verified Strict and matching FAQ; selected/saved Moderate, reloaded and verified Moderate and matching FAQ. Desktop layout inspected. No publish action.
- API restarted on existing local port4059 with background jobs, subscription webhook queue and tenant periodic reconciler disabled. The separate previously authorised restricted receiver/tunnel were left unchanged.
- No payment, financial refund, cancellation notification or production release was exercised. Member cancellation UI and new checkout disclosure were typechecked and covered by focused server tests; a new paid-booking browser journey remains unaccepted. Existing signed-event, recovery and issuer-challenge gates stay recorded in the connected payments blueprint. Top-up investigation is stopped at Peter's request; the historical insufficient-balance refund remains unresolved.

## Actual sandbox acceptance, 8 December 2026

Both presets passed customer booking, payment, CMS customer cancellation and report verification. Moderate USD40 payment owes USD30; Strict USD40 payment owes USD20. Both bookings remain paid after cancellation until the provider confirms an actual refund. Reports show USD120 across all three sandbox payments, including the original legacy payment. No monetary refund issued. Seven isolated integration tests also cover timely cancellations, no-shows, full business cancellation, policy snapshots and customer ownership. Business default restored Moderate.

## 9 December: processing time and insufficient funds

Three business days is a business processing target, not a guaranteed72-hour card-credit deadline. No timer delays a funded refund: an owner can issue it immediately. Pending settlement may delay issuing it; the business should update the customer if the target is missed. The bank posting time is separate. This target is copy, not a scheduler or guaranteed service level.

Before each new refund POST, the server validates the bound merchant/payment and reads only the matching currency balance breakdown.available. Pending funds, total balance and converted USD values cannot fund a refund. Missing, malformed, ambiguous or wrong-currency data fails closed. A low balance refuses submission without claiming a processing request. The refund obligation stays due. With the daily queue enabled, the owner approves and queues it once; the worker checks funds daily and submits the oldest whole approved refunds first. Without the queue enabled, the existing immediate refund action still requires a later owner action after insufficient funds.

An explicit Whop not_enough_balance rejection remains recorded. For approved queued requests, the daily worker can create a fresh provider attempt after checking the original payment again. Provider timeouts/unknown outcomes keep their existing idempotency fence; a later action reads the original outcome before any new request. The reconciliation worker refreshes accepted/unknown processing refunds only. It never dispatches another refund POST. The preflight is advisory against balance changes between check and provider submission; Whop remains authoritative.

Timing appears in generated checkout/FAQ policy copy, existing member cancellation confirmation prompts, cancellation emails for agreed online-payment bookings, and the owner cancellation panel. Cancellation email HTML was rendered locally without sending. Existing copied FAQ pages need their answer updated; they are not overwritten automatically. Smart-site guests still contact the business using the existing flow. No new guest refund-request page or automatic customer refund completion notification was created.

Outstanding gaps: no proactive overdue reminder or tracked three-business-day deadline; daily automatic queue retries are now implemented; full monetary refund still awaiting settlement; same-email sandbox tests do not establish separate customer/owner role acceptance. Original processing fees remain a business expense. Multiple bookings share a merchant balance, so concurrent withdrawals/refunds can invalidate preflight and must retain provider rejection handling.

## Daily automatic queue, 9 December acceptance

When WHOP_TENANT_REFUND_QUEUE_ENABLED=true, the owner selects Approve and queue refund once. The durable request waits even if current funds are insufficient. Each merchant and currency is checked daily, oldest approval first. The next unfunded refund blocks newer requests. Amounts are never reduced simply to fit available funds. Queued, waiting, checking, succeeded and review states remain separate from calendar cancellation. Existing policy percentages and booking snapshots are unchanged.

The existing tenant reconciler must run as well as the queue flag. Its60-second heartbeat claims groups whose persisted next_run_at is due; normal processing runs at most once per24hours per group, paging batches until drained or blocked. Actual first funded USD1 queue request completed automatically. A separately approvedUSD40fullrefund is waiting, ready for future daily checks. This does not prove the full refund has already succeeded.

Unknown provider outcomes are read back and never blindly retried. A needs_review head blocks the merchant/currency queue until its outcome is resolved; operators must investigate rather than clear fences. Old unpaid obligations require explicit approval, not migration backfill. Existing copied FAQs must be updated manually when wording changes. Three-business-day processing remains a target, not a guarantee that funds or card credit will arrive within72hours.

Recovery tooling: node scripts/tenantRefundQueue.cjs checks due groups. --force is sandbox-only acceptance tooling; never bypass the daily cadence in production. Database claims protect against overlapping workers. Queue states/events and next_run_at are the audit evidence. No new operational reminders or automatic subsidy/top-up is provided.


## 2026-12-09 Customer cancellation automation and refund choices (local)

Shared management routes/footer entry across all seven active templates, signed email links/recovery and Front Desk identity flow added. Accepted-policy customer cancellations persist an automatic refund outbox and reuse a stable queue key/cumulative target on retries. Owner dropdown now offers Full/Moderate/Strict/Custom with custom-only amount input. No real refund, cancellation email, hosted booking change, migration, push or production activation. Provider/email end-to-end acceptance and cross-booking reschedule concurrency remain release gates. See [implementation, checks and gates](CUSTOMER_BOOKING_MANAGEMENT_2026-12-09.md).
