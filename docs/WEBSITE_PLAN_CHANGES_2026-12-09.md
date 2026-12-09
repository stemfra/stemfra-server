## 2026-12-09 Direct plan actions and hidden default card

Peter requested removing the bottom Cancel/Schedule plan change controls and submitting via each tier's Upgrade/Downgrade button. Cards are now non-interactive articles with a dedicated action button, avoiding accidental submission from clicking card text. Each action passes its own tier directly and retains a duplicate-request lock, pending/error/card guards and backend ownership validation. The X closes the modal; an existing scheduled change still offers Cancel scheduled change. No provider scheduling request was submitted during this UI review.

Peter also requested omitting the renewal card field when unnecessary. A known default or sole owned card is selected automatically and the picker stays hidden; if no unambiguous card exists the existing CMS custom picker remains available. Payment methods remains the place to change cards. The established billing rule is unchanged: the request submits in one click, but plan effectiveness and charge remain at next renewal, with no proration or charge today. This does not implement immediate paid entitlement activation.

Browser verified the simpler dialog with two dedicated Upgrade buttons, no bottom Cancel/submit row and no card picker for the single saved Visa. Source changes local; no plan scheduled, push/deploy or production payment activation. CMS typecheck and diff checks passed.

## 2026-12-09 Consolidated payment acceptance

**Local payment work is accepted within the tested scope. Full USD40 refund acceptance remains pending available funds. Production payments activation remains explicitly pending.** Basic/Standard/Business subscriptions, fresh-account CMS setup, account-correct login handoff, next-renewal plan changes, tenant booking payments, recovery/decline, policy flows, actual Moderate partial refund and daily FIFO queue acceptance are recorded in the consolidated status below. Setup validity is 10 minutes; template offers select Standard USD199. Discovery/demo calls may start.

The [current payment acceptance and release handoff](PAYMENTS_LOCAL_ACCEPTANCE_2026-12-09.md) is the status source of truth. Earlier entries below are historical checkpoints, not additional current blockers. It retains the exact full-refund next action, Strict monetary-variant coverage and external/natural-renewal/design-migration limits. Latest 39 focused checks, full platform typecheck, CMS and Websites builds passed; evidence is carried forward, not rerun for this documentation update. No transaction, balance check, push, deployment or activation occurred.

# Website subscription plan changes: local sandbox acceptance

9 December 2026. Implementation remains local. No push, deployment, production payment activation or production plan-change worker was authorised or performed.

## Agreed behaviour

Owners select Basic USD50, Standard USD199 or Business USD299 in CMS Billing > Manage subscription, select an owned saved card, and schedule a change. Upgrades and downgrades take effect at the next renewal. There is no proration or charge when scheduling. The current paid plan stays active until that boundary. Owners can cancel a scheduled change before the boundary. A failed or uncertain replacement needs review; it is never blindly charged again.

Existing website design and content are retained. This work changes billing and plan entitlements, including AI Front Desk. It does not automatically convert a Basic one-page design into a Standard multi-page design, or remove pages on a downgrade. Such design migration remains a separate scope and must not be promised as part of these tests.

## Actual sandbox evidence

| Check | Evidence |
|---|---|
| Standard original purchase | Purchase 9fc4b5ae-3b07-46cd-bbb1-1012400dd2ee; pay_tjo1AUHaKFixxS paid USD199; site 9587e582-b452-485c-a7d3-4b7f98bc1d07. Email verified in UI, existing-account setup saved, Standard billing and paid invoice verified. No AI setup control. |
| Business original purchase | Purchase 4eea9556-f22b-4dac-9726-61bfc5b4d29c; pay_pW1YCj7oeQl7ED paid USD299; site dd3391eb-1756-4b22-897c-2bb45e2e282a. Fresh verification code succeeded. Existing-account setup saved, AI option present, Business billing and paid invoice verified. Local 5174 preview rendered with saved New York business details. |
| Schedule and reverse | Business-to-Standard request 10ebf160-268b-4c32-82f5-07176061863a cancelled through CMS. Provider renewal cancellation reversed. No replacement payment from this request. |
| Upgrade boundary | Standard-to-Business request bb2480e2-5922-489d-8736-1c68f0096583 completed; pay_JQM08QZMdeokfd paid USD299; new membership mem_gh1GHDAAxKgH4m. CMS shows Business USD299/month, original USD199 invoice and replacement USD299 invoice once each. Current server entitlement Business/frontdesk true. |
| Downgrade boundary | Business-to-Standard request 23c4211e-4076-4920-828b-a5eaf5633833 completed; pay_HyAibnzuwQkdT9 paid USD199; new membership mem_bTDr87YxV2KPXA. CMS shows Standard USD199/month and original USD299 and replacement USD199 paid invoices. Current entitlement Standard/frontdesk false. Public AI launcher setting disabled after the paid downgrade and its absence verified in a fresh local template tab. |
| Duplicate guard | Exactly two paid checkout intents per acceptance site: original purchase and one replacement. Read-only repair reused the existing payment after delayed provider membership creation. No second replacement charge. |

All four payments use Whop sandbox. Receipt inbox eenglishwithpeter@gmail.com. Verification codes are not recorded. Original fixtures remain unpublished. No new-account password creation was exercised; the owner already had an account.

Boundary limitation: the original renewal was8 January 2027. `scripts/testWebsitePlanBoundary.cjs` deliberately ended the old disposable sandbox memberships and shifted their local subscription period to permit the real replacement adapter. Its provider-mode, is_test, company-name and owner-scheduled-change guards reject other sites. This proves accelerated replacement payments and entitlement reconciliation, not a naturally elapsed monthly renewal or every tier permutation. Basic transitions are covered by isolated engine tests; actual boundary payments tested Standard-to-Business and Business-to-Standard.

## Implementation and operation

Whop membership update is not a general in-place plan upgrade: [official membership update reference](https://docs.whop.com/api-reference/memberships/update-membership). The adapter uses the existing bound provider variant and saved-card payment path after the old membership ends. It does not modify a shared plan price or route buyers to hosted checkout.

`subscriptions.metadata.website_plan_change` stores the durable request/state, requester, environment, target, effective date and selected owned method. Compare-and-swap claims stop concurrent dispatch. Prior completed/cancelled entries remain in history. The existing checkout-intent, payment reconciliation, invoice and membership records remain authoritative. Provider reads verify account, mode, plan, billing boundary, original paid receipt and current ownership before a replacement. Generic subscription cancellation/reactivation is fenced while a change is pending.

Provider payment success can precede membership visibility. `submitting`/`needs_review` records are reconciled by reading the already-bound payment and running the existing idempotent reconciliation. They never submit another payment automatically. Declines and unresolved exceptions remain visible for review. No manual exception-resolution screen or automated card replacement/retry charge is claimed.

Local feature flag: `WHOP_WEBSITE_PLAN_CHANGES_ENABLED=true`. Production additionally requires `WHOP_WEBSITE_PLAN_CHANGES_PRODUCTION=true`; both are documented false by default in .env.example. The dedicated `scripts/websitePlanChangeWorker.cjs` polls once a minute without starting unrelated API jobs. Production scheduling, monitoring, release and activation remain pending. There is no new schema migration for plan changes.

Local origin correction permits HTTPSlocalhost CMS continuation while keeping localhost out of production provider return URLs. No credentials or provider mode fallbacks were introduced.

## Validation and remaining gates

33 focused plan-change, plan binding, checkout-origin, purchase and saved-card tests passed. Includes deferred Basic upgrade/downgrade, cancellation, concurrent dispatch, provider boundary readiness, unknown outcomes/read repair, membership replacement fence and independent production gate. CMS TypeScript and production build passed using explicit public service origins, with existing large-bundle warnings. These are local compilation checks, not deployed host verification.

Production release/activation remains pending. Natural renewal, an actual Basic template conversion, fresh-user password entry and setup-call notification delivery are not passed by this acceptance. The unrelated full USD40 tenant refund still awaits funds; no refund, funding or balance check was made in this subscription task. Discovery/demo calls may proceed within the existing runbook; do not promise production self-service payments before the authorised release.
