## 2026-12-10 Main tenant key expanded to approved non-advertising access

Peter explicitly confirmed matching the main tenant key to the sandbox key's broad non-advertising access, including refund, transfer, withdrawal, deletion and account administration. Whop security verification completed; browser displayed **API key updated successfully**. Reopening the main key editor verified **238 selected**, with no advertising permission selected. All 24 advertising/pixel/audience/conversion/tracking controls remain off. The existing key was updated in place, not rotated; CMS, application source, deployment configuration, subscription key and activation gates were not changed. No connected account, payment, refund, transfer or withdrawal was created/submitted. No push or deployment.

Sandbox key remains at its already accepted 237 permissions, unchanged. The current provider catalogs differ: main exposes one additional non-advertising referral permission and three differing labels (sandbox Send chat messages/authorized_user:create/authorized_user:delete versus main Read chat messages/Add team members/Delete team members). This establishes the approved broad non-advertising policy in each catalog, not a claim that every label or internal permission identifier is identical. Main saved permission set includes payout account read/update, payout destinations, withdrawal/transfer reads and operations, Manage payments, products/plans and relevant event access. Earlier statements that the main key has only seven scopes or no refund/transfer/withdrawal/deletion access are now historical and superseded.

The documented sandbox CMS onboarding acceptance remains valid. Main key onboarding permission gaps identified in the prior comparison have been addressed through the approved broad grant; no new main merchant/onboarding link was created to exercise it. Per-business main connection, provider verification and active card capability still remain prerequisites. Runtime refund queue, automatic refunds, booking management and card setup remain off. Do not infer permission expansion is feature activation or transaction authorization.

# Tenant Whop permission review

Reviewed 6 December 2026 against Whop's public OpenAPI contract, Auth & API Keys, Enroll Subaccounts, installed SDK and fresh sandbox errors. This is a flow-specific review, not a claim that the undocumented hosted-link delegation bundle is complete.

## Scope by operation

| Operation | Scope | Current status |
| --- | --- | --- |
| Create connected business | company:create_child | Approved, saved, provider accepted |
| Read connected business | company:basic:read | Approved and saved |
| Read balance/capabilities | company:balance:read | Approved, saved, provider accepted |
| Create quote and charge | payment:charge | Approved and saved; tenant charge not tested |
| Retrieve quote, token and payment; list refunds | payment:basic:read | Approved and saved; tenant payment acceptance pending |
| Create hosted onboarding link | Runtime delegates payout:account:read, payout:account:update, payout:withdraw_funds at minimum | First two approved/saved; withdrawal approval pending. OpenAPI lists no explicit scopes and no configurable scope list. Further delegated requirements remain unverified |
| Create service product | access_pass:create | Explicit approval requested; not saved |
| Create service price/variant | plan:create | Explicit approval requested; not saved |
| Read existing products/variants | access_pass:basic:read, plan:basic:read | Not requested; server-owned creation response and payment quote can avoid a catalogue browser in the first flow |
| Refund payment through API | payment:manage | Not approved or implemented; retain manual provider refund as separate acceptance gate |
| Create/update/test webhook via API | developer:manage_webhook | Not needed in runtime key if configured in provider UI; configuration still pending |
| Receive subaccount payment/verification/refund events | Provider event-specific webhook_receive scopes where required | Inspect exact event subscriptions and key requirements before configuration; no broad event grant approved |
| Transfer or withdraw via Stemfra API | payout:transfer_funds / payout:withdraw_funds | No application endpoint implemented; withdrawal scope is requested only because hosted onboarding delegates it |

## Important limits

The first seven saved scopes are company:basic:read, company:balance:read, company:create_child, payment:basic:read, payment:charge, payout:account:read and payout:account:update. Do not infer that the key is Admin or that further scopes were approved. Never use subscription credentials as a fallback.

The full API specification does not enumerate account_links delegated actions. Runtime sandbox has checked one missing scope at a time. The official payout-portal tutorial documents a broader set including payout destinations and transfers, but that does not prove every one is needed for account_onboarding. Do not silently grant that broad set or claim the complete internal bundle is verified. Finish the reviewed link request after approved scopes, then verify its actual destination.

Sandbox identity verification behavior remains an acceptance question: child card capability is active while verification profiles are null. Do not mark KYC verified in the database or equate active sandbox card capability to production KYC. Some official tutorials skip sandbox KYC; that is not approval to change Stemfra's verification policy or customer journey.

## Sources

- https://api.whop.com/api/v1/openapi.json (public specification, downloaded for inspection; no credentials)
- https://docs.whop.com/developer/guides/auth-scoping
- https://docs.whop.com/developer/platforms/enroll-subaccounts
- https://docs.whop.com/api-reference/legacy/account-links/create-account-link
- https://whop.com/blog/build-kofi-clone/ (broader payout-portal example, not authoritative endpoint scope enumeration)

## Environment and checks

HTTPS localhost certificate was approved manually by Peter. Browser confirms HTTPS CMS is at sign-in; HTTP and HTTPS sessions are separate. Existing seller biz_Rz3wbz8D799ZlJ remains bound to the same test website. No new merchant, charge, payout, production deployment or verification override in this review. Sixteen focused local tests pass after adding stable metadata.external_id for new seller idempotency, supported by the pinned API's compatibility contract.

## Follow-up sandbox checks

Peter approved and browser saved exactly three further scopes: payout:withdraw_funds, access_pass:create, plan:create, bringing selected count to10. Provider then required payout:withdrawal:read. Peter approved six documented portal scopes together: payout:withdrawal:read, payout:destination:read, payout:create_destination, payout:update_destination, payout:transfer:read, payout:transfer_funds. Browser saved16selected. Provider then required payout:transfer:export. Thus even the documented portal list was insufficient; it is not a complete endpoint delegation contract. No transfer or withdrawal executed.

Peter suggested broad access excluding advertising. An explicit broad non-advertising sandbox authorization is pending; do not infer it from the narrower bundle approvals. HTTPS CMS sign-in was completed by Peter. Browser verified the correct Sandbox Review Barbershop, connected business pending verification, and Continue verification with no repeated name/country fields.

Added a server-side service-quote adapter (not routed/enabled yet): merchant/site ownership, approved verification plus active card capability, server service price/currency, one-time inline product/price and omitted application_fee_amount. Provider quote checks merchant, currency, subtotal, expiry and tax availability. Nineteen focused tests pass; this is local fixture validation, not a successful provider quote or payment.

## Broad sandbox access approved and saved

Peter explicitly approved broad non-advertising sandbox access, including financial/refund/deletion/export/account administration, after the narrower portal list proved incomplete. Browser custom-key editor exposed261 explicit permission checkboxes. Selected237 and left24 advertising-related controls off: Ad Campaign9, Ad Publisher1, ad-event subscriptions3, Whop pixel event1, audiences2, tracking links7 and conversion events1. Did not inherit Admin and therefore did not import the hidden user-only ad_pixel:manage action that blocked the old key. Security verification completed with user-supplied code; browser confirmed API key updated successfully.

Fresh SDK accountLinks.create succeeded and returned sandbox.whop.com. Existing site/merchant binding remains unchanged. No transfer, withdrawal, refund or customer charge executed. Production key unchanged. This broad sandbox setup is an explicitly approved integration-testing permission set, not a claim that all237 scopes are required for production.
