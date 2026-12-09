# Deployed tenant sandbox acceptance, 10 December 2026

Peter authorized configuring the deployed tenant payment flow with Whop sandbox values and keeping main-account tenant payments off. At the final checkout he separately approved the cancellation-policy/Whop terms agreement and one USD40 sandbox test-card submission.

## Deployed configuration

Server revision d63b5ec2ca3657b2a66eeafefed46f151c75c0d6, source digest ced3fc1b0a3f1caf1054f11c7ba7a5f0f5d4b85241ddf3f1eafb6db6d1078f73, verified through public health and the local digest. [Successful workflow](https://github.com/stemfra/stemfra-server/actions/runs/48416198360). The earlier workflow48415907372 was cancelled before deployment when the proposed environment size exceeded Hostinger's limit. The corrected runtime is8151characters, below8192. Redundant return/preview overrides omitted; the sandbox allowlist also permits that preview tenant.

WHOP_TENANT_PAYMENTS_ENABLED, WHOP_TENANT_CHECKOUT_ENABLED, WHOP_TENANT_RECONCILER_ENABLED and WHOP_TENANT_SANDBOX aretrue. Dedicated tenant credentials were privately verified against the expected sandbox parent and merchant; no main-account tenant credential used. WHOP_TENANT_SANDBOX_SITE_IDS permits only311ffed8-32bc-4a5b-ae42-2682811ecd95 (sandbox-review-barbershop). Its payments_enabled is nowtrue, payment_collection remainsboth, status remainspreviewing. Other sites are rejected before seller/provider checkout access. Public config returned enabledfalse for an unlisted site. Refund queue, automatic refunds, booking management and saved-card setup remainfalse. Website subscription billing settings and provider plans unchanged.

Existing dedicated sandbox webhook hook_OiTFLQc2DEQ0Q moved from the temporary restricted tunnel to https://api.stemfra.com/api/tenant-payments/webhook. Its events, signing secret and API-version pin preserved. Unsigned deployed webhook rejected401. Ignored local webhook metadata and sandbox allowlist updated; local operational-job overrides remain unchanged. Prior tenant runtime values are retained in a private0600 temporary rollback file; no secret committed or printed.

## One approved sandbox appointment payment

Public site booking modal: Men's haircut, December11 at13:15, Sandbox Deployed Checkout, approved test inbox eenglishwithpeter@gmail.com, synthetic phone/address, SMS opt-in unchecked. Pay online now transferred identity into the existing custom Stemfra checkout with provider-controlled card fields. QuoteUSD40.00/taxUSD0.00; standard4242test card, expiry12/30, CVC123. This is fake-money sandbox data.

- Order c9aa049c-116f-48a1-90ca-c447ae7bb376, sandboxtrue.
- Whop payment pay_8BKtGohNG1ee3t: paid/succeeded, USD40.00, expected connected merchant, matching order metadata; not refunded.
- Booking e7f7df6b-44b6-48dc-8631-f1fd3e783d4b: confirmed, payment_statuspaid, amount_cents4000.
- Browser displayed You're booked, Friday December11 at1:15PM.
- confirmation_sent_at recorded2026-12-09T22:10:56.393Z. This records successful application dispatch, not inbox-delivery proof.
- Signed payment.succeeded inbox row: sandboxtrue, done, attempts1, last_errornull, completed2026-12-09T22:11:09.469Z.

No retry charge, cancellation or refund submitted. Existing refund obligation not reapproved or dispatched. No main-account switch or new live-payment activation. Local145tests passed before the additional preview-scope test;19focused tests passed afterward. Final CI passed release tests,24PostgreSQL checks, literal Compose transfer, container build, provider/schema preflights and deployed-source verification.

## Scope and next gates

This establishes one deployed sandbox appointment payment, final booking, application email dispatch and signed-event processing. New class payment completion, customer automatic cancellation/refund completion and CMS/report browser review were not repeated in this task. Prior accepted local evidence retains its documented scope. Main-account tenant activation remains a separate explicit decision and is blocked by the current release preflight. Do not advertise it as enabled. Refund issuance remains off, including the existing waiting-for-funds request.
