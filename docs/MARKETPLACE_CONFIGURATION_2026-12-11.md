## Current acceptance, 11 December 2026

Supersedes historical pending-test statements below. The USD20 sandbox Marketplace subscription, shared CMS setup, profile-only publication, pay-at-venue booking and USD40 tenant pay-online booking are complete. No further transaction is required for release acceptance of unchanged code. See [profile acceptance](MARKETPLACE_PROFILE_ONBOARDING_2026-12-11.md) and the current workspace handoff for exact records. The earlier new sandbox merchant remains pending and is not needed for the verified-business test. Customer businesses must complete their own main-account onboarding.

Production deployment settings have been saved to GitHub under Peter's explicit authorization; read-only plan, tenant webhook, schema and Cloudflare preflights passed. Oversized Hostinger payload transport was corrected locally and the intended payload fits at6545characters. This does not authorize deployment. Keep the running service unchanged until release authorization. Main Marketplace plan remains USD20/month; Basic remains USD50/month. Marketplace publishes a profile only and shares Basic CMS/payment behavior.

## Historical configuration evidence

## Acceptance update, 11 December 2026

Later authorization supersedes the initial no-transaction scope below: Peter approved one USD20 sandbox subscription and one pay-at-venue test appointment, with suffixed test email. Subscription paid and CMS account/site provisioning completed through the real checkout and user-submitted password. CMS billing shows Marketplace at USD20/month, renewal January10,2027. Business details, services, solo team, branding and local preview reviewed. Public Basic remains USD50. No push/deploy or live payment/refund/cancellation.

Venue test remains pending explicit test-site publication approval. Newly provisioned site is previewing; public booking deliberately requires live status. Marketplace listing is created by the existing owner-publication callback. Current profile absence and disabled dates are this prerequisite, not evidence of a failed subscription or a reason to bypass publication checks. See workspace handoff for test purchase/site identifiers and next action. Latest server checks:196 release tests plus1isolated reconciliation test passed.

# Marketplace database and Whop configuration, 11 December 2026

## User authorization and current product decision

Peter authorized applying the pending Marketplace migration/prerequisites and configuring the USD20/month plan in Whop, with local testing only. He explicitly withheld push/deployment and prohibited bookings, payments, cancellations and refunds. He then named the USD20 offering **Marketplace**, rather than Basic. Marketplace and Basic are separate commercial names/price bindings using the same Basic capabilities and CMS, not two new feature categories. Public Basic remains USD50/month.

Keep the exact shared Basic content and controls. Shared booking CTA remains `Continue` for online payment and `Confirm` at venue. Preserve multi-site suspension, deferred advance renewal reminders, wildcard/Cloudflare-for-SaaS routing, retired payment paths, existing merchant verification and all unrelated activation decisions. No production application flags, deployment secrets, credentials or webhook settings were changed.

## Supabase applied and verified

Verified the configured URL matches connected project `acxepovfklgthxmteqxr`, **stemfra-ops**, in **peterspace's Org**. Existing Marketplace tables/migrations were absent, so applied the six reviewed prerequisites in order using the migration tool:

| Migration | Applied version |
| --- | --- |
| marketplace_public_directory | 20261211095240 |
| marketplace_contact_and_map | 20261211095254 |
| marketplace_purchases | 20261211095303 |
| marketplace_site_provision | 20261211095321 |
| marketplace_publication | 20261211095332 |
| marketplace_basic_billing | 20261211095353 |

Local migration filenames, test references and conditional release manifest now match the actual assigned versions. `node -r dotenv/config scripts/release/check-schema.cjs` verified exact applied source hashes, versions and seed readiness. It performs reads and a stable readiness RPC, not schema changes.

The Basic-billing migration adds the checkout binding, immutable USD2000 Marketplace catalogue rows in both modes, shared subscription label `Marketplace` and preserved acquisition channel. Bound the two new provider IDs to only those Marketplace catalogue rows. Existing Basic USD5000 rows remain unchanged. `active=false` on these tier rows preserves the existing currency-wide default; it does not replace that default with Marketplace.

Readback: provisioning readiness true for the same approved barbershop Smart seed used by Basic, `5bbdf53b-9dbd-4133-a44f-72b1e91a4fad`. Marketplace tables have RLS enabled and no anon/authenticated direct SELECT. Provisioning, publication and readiness functions are invoker functions, executable by service_role only. Security advisor returned no Marketplace findings in its reported results; other existing project warnings were not changed or represented as a clean project-wide audit.

Marketplace purchases and listings remain zero. No customer account, listing publication, booking or financial record was created to exercise the flow.

## Whop catalogue configured and verified

Used the pinned existing SDK/API configuration and verified Website product/account bindings before writes. Each variant belongs to its environment's existing Website product. No new merchant, API key, subscription, checkout or customer was created.

| Environment | Plan | Name | Currency | Recurrence | Setup/trial | Visibility |
| --- | --- | --- | --- | --- | --- | --- |
| Sandbox | plan_87tOaVY2edtfy | Marketplace | USD20 | 30 days | None | Hidden |
| Main | plan_EcAsW0FRev50f | Marketplace | USD20 | 30 days | None | Hidden |

Both use SKU `marketplace`, Basic entitlement metadata and Marketplace acquisition metadata. Provider reads verified initial amount due USD20, renewal USD20, initial/setup price0, no trial, account/product isolation and hidden visibility. Existing Website prices and subscriptions were not repriced.

`scripts/prepareMarketplacePlan.cjs` defaults to reads. Explicit `--apply` permits only preparation/display-name correction of the dedicated variant. It reuses an existing SKU and a stable creation idempotency key, fails on foreign bindings or wrong pricing, and does not call financial/customer APIs. `--production` requires explicit main credentials and removes unconfigured sandbox price bindings from the selected environment. This helper is not imported by the application runtime.

## Local runtime and browser acceptance

Ignored Server `.env` now contains sandbox `WHOP_PLAN_MARKETPLACE`, separate `WHOP_PLAN_MARKETPLACE_PROD`, Smart seed and origin settings; prepared main seed/origin values are separate `_PROD` configuration. Canonical runtime key names are unchanged. Marketplace local enable flags are true to exercise the approved flow. Main/deployed enable flags remain unchanged pending Peter's release instruction. GitHub/Cloudflare runtime settings were not written under this task; supply the prepared Marketplace mappings through the existing deployment workflow when release is authorized, without inventing another activation hold.

Marketplace ignored `VITE_SERVER_URL` is restored to http://localhost:4059; CMS link stays https://localhost:5180. Local CORS and tenant return allowlists include http://localhost:5186. The old isolated fixture API4016 is stopped. No QA labels or alternate product components were added.

Running: API4059, CMS5180, Smart Site5185 and Marketplace5186. API background operations remain disabled through the existing startup overrides. Nodemon reloaded the final source/configuration; no local Twilio call or operational sweep ran.

GET-only checks of the real local API:

- `/api/marketplace-purchase/offer`:200, `Marketplace`, USD2000 cents/month, availabletrue.
- `/api/marketplace-purchase/cart/card-config?currency=USD&version=marketplace-usd-20-v1`:200, verified sandbox account and Marketplace plan.
- `/api/marketplace/listings`:200, empty catalogue, expected because no listing was published.
- Correct Access-Control-Allow-Origin for localhost5186.

Browser reloaded http://localhost:5186/checkout against the shared API and showed Marketplace, USD20/month, business setup included and `Continue`. No CTA/terms/customer form was submitted. The former fixture business profile is not evidence of a hosted Marketplace business or a completed onboarding.

## Automated validation

Final Server offline release suite:192 passed. Separate actual-PGlite Marketplace reconciliation test:1 passed, including invoice/event replay safety and renewal/cancel-renewal snapshots. Platform release tests:10 passed. CMS typecheck and Marketplace production build passed using configured public HTTPS build origins. Existing Vite chunk-size advisory remains. Whitespace checks passed.

The standalone database test runs in isolated local PostgreSQL/PGlite and does not submit a real payment/cancellation. Provider acceptance here consists of verified catalogue reads, not a transaction or a new merchant onboarding. Reuse applicable shared Basic acceptance; do not repeat production financial transactions without Peter's explicit request.

## Remaining scope

All source changes remain uncommitted locally in Server/Platform. No push/deployment; deployed source baselines remain the previously recorded b4175b9/0f8884d, not reverified remotely here. The shared database migration and hidden Whop catalogue configuration are the explicitly authorized external changes.

Before an authorized release, map the prepared Marketplace environment values into the existing deployment configuration and preserve the approved local capability settings. Existing Basic/Websites prices and decisions stay unchanged. Each real business still needs its own verified payment account and collection setting, using the existing CMS. No published inventory or paid Marketplace subscription was manufactured for this task. Continue local development; transactions and release remain subject to Peter's instructions.
