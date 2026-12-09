# Release reliability, 9 December 2026

## Current result

**Superseded by the successful [production release on10December](PRODUCTION_RELEASE_2026-12-10.md).** The details below retain the development-stage evidence and configuration history. The final release uses direct literal configuration transfer and module-directory Pages packaging.

Local release work is implemented for Server, Platform and Websites. No new application commit, push, deployment, payment or refund was made. Peter subsequently authorized the prepared GitHub and Cloudflare settings changes. Five Server Actions secrets are now present; seven native Cloudflare production auto-deployers are disabled; Smart Site public edge values are configured; Marketplace target, DNS, custom-domain association and Worker bypass are prepared. Current served deployments were unchanged. Platform Actions access remains unresolved; no push or deployment is authorized.

## Implemented locally

- Refreshed remote main and fast-forwarded Server to 0e1ffd3 and Platform to 6b0b07b. Restored all tracked development changes and resolved two conflicts while retaining returning-owner recovery and local identity checks. Websites was already current. Recovery stashes remain; all three indexes are empty. Independent repositories remain separate.
- Server now validates on pull requests and before deployments: a self-contained network-blocked regression suite, disposable PostgreSQL 17 concurrency tests and a Linux container build. No application environment file is loaded by the regression runner. HTTP, network sockets and TLS calls are blocked in that suite; providers, Auth, mail and database interactions use doubles or isolated databases.
- Production preflight validates the exact job environment passed to Hostinger, including required origins, enabled-capability configuration and held activation flags. Provider plan validation uses reads only. A schema preflight reads the applied migration ledger and checks versions and normalized source hashes. Neither preflight creates a payment/refund or applies migrations.
- Whop tenant payment, checkout, refund-queue and reconciler gates, customer management/automatic refund gates and new card setup are pinned false in the prepared Server deployment environment. Existing subscription settings are retained; no live settings changed. CI-only Supabase management access and the local GitHub token are excluded from the API runtime payload.
- API health exposes a release revision, API contract and source digest. Post-deploy checks compare the actual running source with the tested source. The existing Hostinger v2 action uses a GitHub commit-SHA URL; its success means deployment initiated, so the workflow now waits for read-only version/source verification afterward.
- Platform validates every actual application, checks public build settings, compiles its shared Pages Functions, packages the tested artifacts and deploys those artifacts without rebuilding. CMS, six branded templates, Smart Site and Marketplace are covered. The router is typechecked/compiled and deploys after all Pages artifacts verify. Artifact release.json and router /__release support GET-only revision checks.
- Gyms remains an unimplemented placeholder package. Its build script only prints "not scaffolded yet" and it has no application or bundle. The package remains in the repository; creating a new Gyms product was not inferred from release work. It is not represented as a deployable target.
- Websites now tracks its dependency lockfile and uses npm ci. It builds/stamps once, uploads that artifact and deploys the same artifact. Its clean production build was exercised without local env files.
- Frontend release preflights wait for the compatible API contract. Cloudflare checks enumerate every inventory page, validate target branches/domains/edge settings and reject native Git production auto-deployment that would bypass CI. No production customer transaction is used for verification.
- Private Whop identity-verification assets are excluded from Git staging and Docker. A filename guard rejects tracked environment/private-key/evidence files. This is a bounded guard, not a complete secret/PII certification.

## Database reconciliation

Read-only checks used the connected Stemfra Ops project acxepovfklgthxmteqxr. Seven feature migration bodies match the applied ledger after formatting/comment normalization. Five local filenames had timestamps different from the applied versions. Renamed those files to their already-applied identities; no SQL changed and nothing was applied to hosted Supabase:

| Old local version | Applied/canonical version | Migration |
| --- | --- | --- |
| 20261206180728 | 20261206180932 | tenant_whop_checkout |
| 20261206182109 | 20261206182123 | tenant_payment_hold_protection |
| 20261206182331 | 20261206182346 | tenant_payment_trigger_access |
| 20261209093639 | 20261209093732 | tenant_refund_queue |
| 20261209095120 | 20261209095638 | tenant_refund_approval_keys |

Atomic appointment reschedule 20261209155827 and class seat guard 20261209172556 already matched. scripts/release/schema.json records these seven prerequisites. This is not a full reconstruction of the older database baseline.

## Validation evidence

- Server release suite: 139 tests passed, with network calls disabled.
- Native disposable PostgreSQL 17: 24 tests passed. Its own cluster was stopped; hosted appointments untouched.
- Platform: 6 release/logic tests passed; workspace typechecks passed; nine application production builds passed. All nine artifacts and public build configurations were checked. Pages Functions compiled; router typecheck and Wrangler dry-run passed.
- Websites: full client/SSR/prerender release build passed, 99 routes. A separate temporary copy with no local env files completed a locked install and production build. Its dependency install scripts were disabled for that clean-install check.
- Workflow YAML parsed; release scripts passed syntax checks; diff checks passed. Local API boot and running-source digest were verified with GET /health. The final local restart also passed the actual GET-only frontend API-contract gate and source-digest comparison.
- Docker is unavailable locally. The container build and the new workflows' first real GitHub execution are therefore not claimed as verified. CI runs these before any workflow-controlled deployment once pushing is authorized. No workflow dispatch was run against older remote source.
- Existing checkout UI/sandbox acceptance is reused. No new live class payment or refund was submitted. Remaining financial acceptance remains an activation hold, not a reason to bypass the no-transaction instruction.

## Prepared configuration plan (historical; applied status below)

Automatic approval review rejected the attempted persistent production configuration write, stating that current authorization was local-only. The command never ran. The prepared changes are:

1. Add missing Server Actions secrets: WHOP_PLAN_MANAGED_WEBSITE_BASIC_PROD, WHOP_PLAN_MANAGED_WEBSITE_STANDARD_PROD, WHOP_PLAN_MANAGED_WEBSITE_BUSINESS_PROD, WEBSITE_BASIC_SEED_SITE_IDS_PROD. All three staged main-account plans were freshly reverified read-only, as were the four existing Smart seed sources (barbershops, salons, massage, spa). No activation value would be enabled.
2. Supply a deployment-only SUPABASE_ACCESS_TOKEN for the schema read check. This is a management credential stored in GitHub Actions, not in the API environment. Its privilege and persistence require explicit approval; use an appropriately limited deployment credential where supported.
3. Disable native production auto-deploy for stemfra-cms, stemfra-barbers, stemfra-salons, stemfra-crossfit, stemfra-yoga, stemfra-massage and stemfra-spa. They currently have Github-backed native production deployments enabled. Current published sites remain served; GitHub's validated artifact workflow becomes the publisher after an authorized push.
4. Set Smart Site production edge VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, matching the existing public configuration of the other tenant templates. They are currently absent, and the shared edge functions need them. No secret service-role key goes into VITE variables.
5. Prepare the missing stemfra-marketplace Pages target and approved marketplace.stemfra.com binding/routing before allowing the all-application rollout. No Marketplace project, domain, DNS or routing setting was created/changed here. CrossFit exists in the complete paginated inventory; the initial single-page list was incomplete.
6. Verify Platform Actions settings with access to peterspace/stemfra-platform. The documented Server release token receives 404 on that repository's secret API, while SSH can read the repository; the default GitHub CLI has no logged-in account. Do not interpret that as proof its existing secrets are absent. Check public Supabase/Maps build values and Cloudflare credentials before release. Websites Maps-key configuration remains optional/unverified; its build succeeds without it.

Other absent activation-only credentials may remain absent while their gates are off. Optional call/calendar settings should receive deliberately chosen production values, not blindly copied development destinations. Parallel AI/marketing product workflows were not rewritten or activated by this three-repository release task.

## First authorized release

Approve and apply the external setup above before pushing Platform, especially the native auto-deploy bypass. Review/package the local changes without private evidence, then push Server first. Its validation, schema/provider preflight and deployed-source check must pass. Push Platform and Websites afterward; their API-contract checks prevent incompatible frontend publication. Future compatible pushes follow the same checks automatically. Keep payment/refund activation off unless Peter separately authorizes activation.

Deployment success is established by version/configuration checks, not by repeating already accepted payments in production. Real class monetary completion, customer automatic-cancellation monetary acceptance, funded full-refund completion and live tenant merchant/webhook/worker readiness remain documented pre-activation work under PRODUCTION_PAYMENT_GATES_2026-12-09.md.

## Approved external configuration applied, 9 December 2026

Peter explicitly authorized the prepared settings writes, while prohibiting push, deployment, payments, refunds and activation. Added the three WHOP_PLAN_MANAGED_WEBSITE_*_PROD secrets, WEBSITE_BASIC_SEED_SITE_IDS_PROD and CI-only SUPABASE_ACCESS_TOKEN to stemfra/stemfra-server through private stdin. Refreshed secret-name inventory confirms all five; secret values cannot be retrieved from GitHub. The seed map uses the existing shared database sources. No management credential was added to API runtime configuration.

Disabled source.config.production_deployments_enabled on stemfra-cms, stemfra-barbers, stemfra-salons, stemfra-crossfit, stemfra-yoga, stemfra-massage and stemfra-spa. GET readback confirmed false and unchanged canonical deployment IDs for every project. Copied only browser-safe public VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from barbers production settings to Smart Site production edge settings; readback confirmed exact equality.

Created empty direct-upload stemfra-marketplace, production branch main. Prepared marketplace.stemfra.com Pages custom-domain association, proxied CNAME to stemfra-marketplace.pages.dev and explicit no-Worker marketplace.stemfra.com/* bypass, mirroring existing infrastructure routing. Readback confirmed DNS and bypass, domain status initializing, and no canonical deployment. No code uploaded, workflow dispatched or application deployed.

Platform Actions secrets API still returns404 using the documented credential. Browser fallback did not establish access; a user browser change interrupted further interaction. Platform secrets are neither claimed absent nor verified. Appropriate repository settings access remains needed before release. Optional Maps settings remain unverified.

All seven held workflow activation flags remain literal false. Existing live runtime was not deployed or altered. No payment, refund, cancellation, appointment change, Git commit or push.

Read-only all-target Cloudflare preflight after the writes reports only Marketplace public-domain readiness. Its association exists but is initializing and is not yet advertised in the project domain list. The gate remains unchanged and correctly blocks release until the provider reports readiness. All other target configuration checks passed. Documentation diff check passed.

## 2026-12-09 Platform GitHub secrets added and verified

Using Peter's signed-in GitHub session, added all five repository secrets to peterspace/stemfra-platform: CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY and VITE_GOOGLE_MAPS_KEY. GitHub success messages and a page reload confirmed all five persisted names. Cloudflare values came privately from existing approved local configuration; public values came from the deployed CMS Cloudflare production configuration. Supabase project match and anon role checked; Maps provider restrictions remain independently unverified. No workflow execution, push, deployment, payment, refund or activation. Existing production gate values untouched.

GitHub does not expose stored secret values for readback; verification establishes successful submission from the checked source and persisted secret names, not a CI consumption or deployment test. The API credential still lacks Platform settings access, but the signed-in browser resolved this configuration task. Marketplace domain readiness and first authorized CI run remain separate checks.
