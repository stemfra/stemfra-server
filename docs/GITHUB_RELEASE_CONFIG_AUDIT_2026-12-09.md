# GitHub release and main Whop configuration audit, 9 December 2026

Read-only audit at Peter's request. No staging, commit, fetch, push, secret/variable write, deployment, plan edit, payment or refund. Repository state, current remote main refs, local deployment mappings, repository Actions secret names and main Whop plan records were checked. No secret values are included here.

## Scope and source synchronization

The workspace is not a parent Git repository. Each application is independent. git add . stages eligible files only in its repository; it does not copy ignored .env files, synchronize another repository, commit/push, reconcile newer main commits, configure providers or prove deployment.

At audit start server had166changed entries, platform152, AI118, Websites24 and Ops8. Business and Pay have no origin remote. Websites local HEAD equals remote main. Fresh GitHub compare shows server main2commits ahead of localHEAD; remote changes touch lib/managedWebsitePurchase.js and routes/managedWebsitePurchase.js, also locally edited. AI main1commit ahead, including environment/workflow changes overlapping local work. Platform main SHA6b0b07bf22cfc655945f3abe032a81435ab8ea96 read via its configured SSH identity matches cached origin/main,2commits ahead of local622e75a. Reconcile these changes before release; no force push. All indexes had0staged entries and remain untouched.

Pushing main triggers server Hostinger and Websites Pages deployments; platform's checked workflow automatically deploys Smart Site for its matched paths. It does not establish CMS/full-template/router release parity; those provider deployment paths were not inspected live here. Parallel AI has its own workflow and release gates. Preserve all authorized work, but do not treat one git command as a release of the whole workspace.

## Staging safety

Credential filenames are ignored in the audited repositories; server .env protection verified. No candidate files over20MB found in server/platform/Websites/AI. An in-memory exact-value text scan compared48private local credential values against eligible tracked/untracked text files in server/platform/Websites/AI/Ops and found0matches. This is a bounded scan, not a full secret/PII certification. Images were excluded. Untracked server docs/assets/whop-verification contains tax-ID, representative birthday/address/SSN, driver-license, passport and selfie screenshots. Review/redact these before bulk staging; filenames alone do not establish whether values are fixtures or personal data. Do not publish them blindly. No artifacts were deleted or staged.

## GitHub secret inventory

Read63repository Actions secret names for stemfra/stemfra-server. The20runtime-referenced names below are absent from THAT repository list. Organization secret access and Actions variable access returned403, so inherited organization secrets and variable values are unverified. No environment-scoped job is selected in the checked server workflow. Do not claim missing repository names prove absence from every possible secret store.

- `WHOP_PLAN_MANAGED_WEBSITE_BASIC_PROD`
- `WHOP_PLAN_MANAGED_WEBSITE_STANDARD_PROD`
- `WHOP_PLAN_MANAGED_WEBSITE_BUSINESS_PROD`
- `WEBSITE_BASIC_SEED_SITE_IDS_PROD`
- `WHOP_TENANT_PAYMENTS_ENABLED_PROD`
- `WHOP_TENANT_CHECKOUT_ENABLED_PROD`
- `WHOP_TENANT_API_KEY_PROD`
- `WHOP_TENANT_ACCOUNT_ID_PROD`
- `WHOP_TENANT_CMS_ORIGIN_PROD`
- `WHOP_TENANT_RETURN_ORIGINS_PROD`
- `WHOP_TENANT_SITE_DOMAIN_PROD`
- `WHOP_TENANT_WEBHOOK_SECRET_PROD`
- `WHOP_TENANT_REFUND_QUEUE_ENABLED_PROD`
- `WHOP_TENANT_RECONCILER_ENABLED_PROD`
- `CUSTOMER_BOOKING_MANAGEMENT_ENABLED_PROD`
- `CUSTOMER_AUTO_REFUNDS_ENABLED_PROD`
- `BOOKING_MANAGE_TOKEN_SECRET_PROD`
- `BOOKING_MANAGE_PUBLIC_ORIGIN_PROD`
- `CORS_ALLOWED_ORIGINS_PROD`
- `BRANDFETCH_API_KEY`

The three new tier bindings and WEBSITE_BASIC_SEED_SITE_IDS_PROD need configuration/verification before promoting the new website purchase flow. Production Basic requires a valid seed map; local has all4supported verticals. The connected-tenant and customer-management/refund credentials are future activation requirements; absent enablement secrets defaultfalse and may safely remain unset while those features are held. BOOKING_MANAGE_PUBLIC_ORIGIN_PROD is optional and normally left unset to use tenant domains. CORS_ALLOWED_ORIGINS_PROD is an optional extra-origin list and BRANDFETCH_API_KEY is feature-specific; absence is not automatically a core startup failure. PERSONAL_ACCESS_TOKEN appeared in a workflow comment only, is not a deployed runtime dependency, and must stay local release tooling.

Additional server local runtime settings missing from the deployment map: STAFF_TRANSFER_PHONE, SETUP_CALL_HOST_EMAIL, SETUP_CALL_ATTENDEES, SETUP_CALL_BUSY_EMAILS, BACKGROUND_JOBS_ENABLED and WHOP_CMS_CARD_CHECKOUT_SANDBOX. The first4can change call/calendar behavior and need intended production values or consciously accepted fallbacks. BACKGROUND_JOBS_ENABLED=false and the sandbox checkout flag are deliberate local/testing configuration, not values to copy blindly to production.

Two newer CMS plan-change gates, WHOP_WEBSITE_PLAN_CHANGES_ENABLED and WHOP_WEBSITE_PLAN_CHANGES_PRODUCTION, are documented and consumed in source but not wired in deploy.yml. Plan-change functionality remains disabled in production until that configuration is supplied through the release workflow. This audit did not add it or activate it.

Websites repository secret list readable: VITE_GOOGLE_MAPS_KEY absent from its referenced secrets. AI repository secret list readable: RESEND_API_KEY and VITE_GOOGLE_MAPS_KEY absent from referenced secrets. Inherited organization configuration remains unverified. Platform Actions-secret API access through the documented token returned404; do not label its4referenced secrets missing. Cloudflare dashboard/runtime environment configuration was not inspected, so no completeness claim there.

## Main Whop account and website pricing

Fresh read-only Production SDK retrieval using staged production billing credentials verified all3staged plan IDs belong to the expected main account:

| Tier | USD renewal | Billing period | Initial fee | Trial | Result |
| --- | ---: | ---: | ---: | --- | --- |
| Basic |50|30days|0|none|matches |
| Standard |199|30days|0|none|matches |
| Business |299|30days|0|none|matches |

These plans already exist correctly; no new price or plan mutation is needed based on this check. Their *_PROD bindings are present locally but absent from the repository secret list above. Supabase managed_website_prices has registered non-active rows for all3tiers in both environments with no provider plan_id override, so the missing deployment bindings cannot be assumed to be supplied by that registry. Keep existing legacy catalogue activation decisions separate from setting these verified IDs.

The newer connected-merchant API key was an explicitly approved broad NON-advertising SANDBOX key. That does not configure or approve equivalent production key permissions, connected-merchant bindings, live verification/capabilities, webhook secret/events or worker activation. Existing live website subscription credentials are separate. Production tenant key/account/webhook/readiness remain to configure/verify before activation; never substitute sandbox identifiers or silently reuse another product's credentials. No live key-scope, live connected-merchant onboarding or production payment transaction acceptance was performed in this audit.

## Recommended order before pushing main

1. Reconcile remote commits while preserving every local change; review the verification screenshots and other staged candidates.
2. Confirm/provision the new production website tier bindings and Basic seeds, plus intended call/calendar settings; wire the plan-change flags with off defaults if including that functionality.
3. Keep all payment/refund/customer-automation activation gates off while shipping the approved code; configure dedicated live tenant settings only through a separately approved setup. Do not copy local sandbox credentials.
4. Check the provider-hosted variables and deploy paths for CMS/templates/router, and resolve the inventory access gaps before claiming complete production parity.

A production push/deployment remains separately authorized. Nothing was staged, pushed or activated in this audit.
