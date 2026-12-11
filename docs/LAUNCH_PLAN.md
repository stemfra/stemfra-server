## 2026-12-11 Release configuration corrections

Marketing production origins and Websites Maps secret saved. Server webhook-ID transfer and shared Whop version pin corrected locally; Server203release checks and AI8core checks passed. Whop key defaults aligned to tested2026-10-15-1. AI hold and activation settings unchanged. No push/deploy. See workspace SESSION_HANDOFF.md for remaining deployed readback and Maps restrictions.

## 2026-12-11 Marketplace release gaps corrected; production configuration staged

Peter authorized local corrections, production environment preparation and checks, but no push, deployment or additional transactions. Shared tenant checkout now accepts a business policy route; Marketplace supplies `/business/:slug/cancellation-policy`, while Basic and Front Desk retain their defaults. Browser loaded the actual Marketplace cancellation/refund policy. The earlier USD20 subscription, venue booking and USD40 sandbox payment remain the accepted transaction evidence; do not repeat them for release.

Saved and listed seven Server GitHub production secrets: MARKETPLACE_ENABLED_PROD=true, MARKETPLACE_PURCHASE_ENABLED_PROD=true, WHOP_PLAN_MARKETPLACE_PROD, MARKETPLACE_SMART_SEED_SITE_ID_PROD, MARKETPLACE_CHECKOUT_ORIGIN_PROD, CORS_ALLOWED_ORIGINS_PROD and WHOP_TENANT_RETURN_ORIGINS_PROD. Origins use public HTTPS Marketplace, preserving existing configured entries; no sandbox IDs/keys copied into main. Read-only main plan check confirms Marketplace USD20/month and hidden provider plan. Provider preflight verifies existing tenant parent and enabled child-resource webhook plus subscription plan bindings. Applied migration source/version preflight passed. Cloudflare target/domain/runtime preflight passed; existing CI already supplies CMS/Marketplace public build origins, so no Cloudflare mutation was needed. These settings are prepared for the next deployment; running production code/configuration remains unchanged.

Caught Hostinger environment overflow8473/8192characters. Shared release tooling now switches oversized payloads to gzip/base64 transport; runtime loader restores the same canonical env variables before any provider/job initialization. Configuration encoding is not encryption; existing secret access controls apply. Compose host/project fields stay outside the envelope; tooling credentials stay excluded. Verified prepared production payload6545characters, exact literal restoration and malformed/conflicting configuration rejection. No setting was dropped. All source remains local/uncommitted.

Canonical Marketplace plan now reflects profile-only publishing and Basic's shared online/venue payment behavior, superseding older venue-only/subdomain wording. Existing user decisions remain unchanged. No push/deploy, booking, payment, cancellation or refund in this work. Next requested workstream after completion: inspect Stemfra client marketing page with Peter.

Final checks: complete production-configured Platform release build and all workspace/router typechecks passed; Server201plus1isolated reconciliation and Platform12tests passed. Local PostgreSQL17 and Docker integration runners remain blocked by missing/broken local tools; CI retains these required checks. No release was triggered.

### Historical entries below

Earlier pending-status entries describe their dates and are superseded by this block and the completed sandbox acceptance below.

## 2026-12-11 Marketplace UI corrected; sandbox pay-online test awaiting merchant verification

Active request: test a Marketplace pay-online appointment using Whop sandbox and a new suffixed email, without live payments/push/deploy. Peter also required removing the instruction strip entirely and correcting the dark/inset business footer. These UI corrections are complete locally: removed the claimed-profile instruction strip and stale spacing overrides; scoped directory footer CSS to .marketplace-footer; business footer stays light, full width with its existing two-row content alignment. Desktop metrics white background, x0,width1563/viewport1563,header top76,zero instruction strips. Mobile390metrics white,x0,width390,document width390 with no overflow; visual row stacking checked and viewport reset. Marketplace typecheck and whitespace checks passed. Shared Basic footer layout remains intact.

Pay-online acceptance is NOT complete. The new Marketplace business had no tenant merchant binding. Local tenant config verified sandbox true, live gatefalse; added this test site to the ignored local sandbox-site allowlist, retaining the previous test site. Through CMS entered Marketplace Review Barbershop / US and clicked Connect business payments. Exactly one new sandbox connected business was created and the browser reached Whop sandbox hosted verification (Personal bank account vs Business bank account). No identity/bank/payout details or final verification submitted, and no new appointment/payment/refund/cancellation created. Planned client email: eenglishwithpeter+marketplace-online-20261211@gmail.com.

Important procedural correction: the agent should have handed over BEFORE the Connect click. Existing TENANT_WHOP_PAYMENTS_2026-12-06.md documents that connected financial-account setup is a user step. Continue by manual browser takeover for Peter to complete only sandbox verification, never invent identity/bank details or locally mark the merchant verified. Do not recreate the account on return; use the existing site/sandbox binding and verify provider capability before enabling collection. Keep production keys/settings untouched. Whop token-bearing onboarding URLs must not be copied into docs or output. No payment test has been completed yet.

Browser tab4 now at sandbox Whop verification; tab6 shows the corrected local Marketplace profile. Local API4059 retains background-job/SMS/reconciler/queue startup overrides off. Temporary checkout callback relay remains stopped. UI edits and all prior work remain uncommitted; no push/deploy. Next: user completes sandbox identity/payout setup, then read provider status, enable sandbox collection through CMS, and test one pay-online booking with the suffixed email. Obtain any action-time terms confirmation if required; no live transaction or refund is authorized.

## 2026-12-11 Marketplace standalone-host database safeguard applied

Peter explicitly approved the previously rejected, locally tested safeguard while preserving Basic and CMS access. Applied migration20261211111043_marketplace_profile_host_boundary to the verified stemfra-ops project. The restrictive SELECT policy targets anon only and excludes current Marketplace-only plans from anonymous sites lookup. Owner/staff authenticated policies, service-role profile API access and Basic/upgraded website visibility remain unchanged. This supersedes the pending/rejected status below.

Verified using the actual anonymous browser key: Marketplace test business returns zero standalone rows; all40eligible non-Marketplace sites remain visible, including all3Basic sites, matching privileged expected counts. Browser refreshed the signed-in owner CMS successfully and reloaded the published Marketplace profile with its services and Book controls. No booking/payment/refund/cancellation or collection was submitted. The four focused isolated checks passed, including Basic/upgraded/owner/service-role access. Local migration filename, test reference and release manifest match the assigned database version. No push/deploy or production payment setting changed.

Marketplace remains in the Platform repository; Peter said the newly created unused stemfra/stemfra_marketplace repository will be deleted. No remote was changed and nothing was pushed to it. Existing confirmed sandbox subscription and venue booking remain intact. Next: continue the chosen development task; no release or further transaction is implied.

## 2026-12-11 Sandbox Marketplace profile published and venue booking confirmed

Peter explicitly authorized publishing only the sandbox Marketplace profile and completing one pay-at-venue appointment with the suffixed test email. Both completed through the real local CMS/customer interfaces. Profile slug marketplace-review-barbershop-9b9a689a-9359-4c7e-838d-3e3be99832eb is published/bookable. No standalone host attachment was run by the profile publisher.

Confirmed booking29188162-ab01-412a-a1ad-e40c990aa1a7: Men's haircut, Tuesday December15,2026,09:00–09:45 America/New_York (14:00UTC), customer Marketplace Booking Review, eenglishwithpeter+marketplace-booking-20261211@gmail.com. Customer widget shows You're booked. CMS appointment modal shows CONFIRMED, PAYMENT AT VISIT, USD36due, USD0collected. Database verifies exactly one confirmed booking and zero tenant payment orders for this business. SMS opt-in stayed unchecked; no payment/refund/cancellation/collection or resend was submitted. Confirmation UI succeeded; inbox delivery was not independently verified.

First publication attempt failed and rolled back with zero listings because the SECURITY INVOKER RPC could not read auth.users as service_role. Validated a regression using the actual restricted API role in PGlite, then applied migration20261211110305_marketplace_publication_owner_check. It makes only the existing verified-owner publication RPC SECURITY DEFINER with fixed search_path and service_role-only execute. Verified anon/authenticated cannot execute it, service_role still cannot SELECT auth.users, and normal publication succeeds. Local source/version/normalized release hash matches the applied migration. Latest full Server199 plus1isolated reconciliation test passed; restricted-role publication3 and prepared-host-boundary4 tests passed. No API/app push or deployment.

An additional anonymous standalone-host lookup RLS policy was prepared and tested locally, preserving Basic, upgrades, owner and API reads. Automatic approval review REJECTED applying it as beyond the authorized publication/booking scope with possible shared public-site resolution impact. It has NOT been applied, has no hosted migration version and is not in the applied Marketplace release manifest. Explicit approval question remains pending. Do not bypass or reattempt without approval. Pending local file: supabase/migrations/20261211111000_marketplace_profile_host_boundary.sql. Local source blocks standalone Marketplace rendering; do not claim old deployed code has that guard before its source is promoted or this database safeguard is approved.

Live local tabs: customer confirmed booking at HTTPS localhost5186/business/<slug>; CMS HTTPS localhost5180/bookings showing December15 and the appointment modal. API background jobs remain off. Temporary callback relay remains stopped. Existing USD20 sandbox subscription retained; no second charge. No main-account setting or production activation change. Next: answer Peter's pending safeguard approval, or continue his next development task. No automatic release is authorized.

## 2026-12-11 Marketplace now previews and publishes a profile, not a website

Peter clarified the USD20 Marketplace boundary: reuse Basic's CMS and payment flows, with only a Marketplace profile URL and no standalone business website/domain. Local changes separate the preview/publication surface while retaining shared business records, services/team, booking and billing. Owner preview is authenticated; publication skips domain attachment and website launch emails. Domain controls and standalone tenant hosting are excluded for Marketplace-only businesses. Basic website behavior remains unchanged.

Browser verified the real account's profile preview and dashboard navigation, plus rejection of its old standalone local URL. The profile remains unpublished; no additional booking/payment/cancellation/refund or remote publish occurred. Isolated publication tests cover failure rollback, repeat publication, unpublish and absence of domain/website-mail side effects. Latest checks and next action: [profile-only implementation](MARKETPLACE_PROFILE_ONBOARDING_2026-12-11.md).

Temporary Whop callback relay stopped and ignored temporary return origin removed after the earlier confirmed sandbox subscription. Shared local API/CMS/Marketplace/Smart Site servers remain running with operational jobs off. No push/deploy or production configuration change. Venue booking remains pending approved profile publication and testing.

## 2026-12-11 Marketplace prerequisites applied; USD20 plan configured

Peter authorized the pending Marketplace migrations and Whop catalogue configuration, with local testing and no push/deploy or bookings/payments/cancellations/refunds. He named the USD20 plan **Marketplace**; it shares Basic capabilities and CMS, while public Basic stays USD50. Shared booking content and CTA corrections are preserved.

Applied six Marketplace migrations to the verified Stemfra Ops project. Local migration filenames/release hashes match the actual applied versions20261211095240through20261211095353. Readiness true; private RLS/grants verified. Bound hidden, no-trial/no-setup, USD20/30-day Marketplace variants in sandbox and main. Provider account/product, exact terms and bindings verified read-only after configuration. Marketplace purchase/listing counts remainzero; no merchant/customer/checkout or financial transaction created.

Real local API4059 now serves the available USD20 offer and verified sandbox card configuration, with correct localhost5186 CORS. Marketplace5186 uses4059 again; retired fixture API4016 stopped. CMS5180 and Smart Site5185 remain running. Background jobs disabled. Browser reloaded the real cart and confirmed Marketplace, USD20/month and Continue without submission.

Final checks:192Server release tests plus1isolated Marketplace reconciliation test,10Platform tests, CMS typecheck and Marketplace production build passed. Full applied migration source/version verification passed. Source remains uncommitted; no push/deploy or production flag/secret/webhook change. New hidden main plan is configured; the application release remains pending Peter's instruction. [Configuration, versions, plan bindings and remaining scope](MARKETPLACE_CONFIGURATION_2026-12-11.md).

## 2026-12-11 Marketplace uses Basic at USD20/month, local implementation

Peter approved reusing Basic's existing CMS and payment flows with Marketplace priced at USD20/month; public Basic stays USD50. Shared provisioning, subscription reconciliation/recovery/renewals, CMS comparison pricing and tenant booking payments are connected. Basic's exclusions for Front Desk and included domain allowance are preserved. Shared booking CTA now says `Continue` online and `Confirm` at venue, browser-verified after Peter's copy correction.

Server release suite189 plus one isolated Marketplace database test passed; Marketplace public API16 and Platform10 passed. Workspace typechecks and Marketplace production build passed. Browser reviewed the real app's USD20 cart and booking steps against a separate read-only local fixture host. No booking, checkout submission, payment, cancellation, refund, hosted migration, provider setting, push or deployment. This is local implementation acceptance, not completed Whop/CMS onboarding.

API4059, HTTPS CMS5180, Smart Site5185, Marketplace5186 and isolated review API4016 are running; all GET checks200. Background operations disabled. Marketplace ignored VITE_SERVER_URL currently points4016 for safe review; restore4059 to use shared API reads. Existing production activation settings and all user decisions unchanged. Source remains uncommitted in Server/Platform; deployed baselines b4175b9/0f8884d unchanged.

Prepared Marketplace Basic billing migration and conditional release checks; hosted migrations, real Smart seed, dedicated USD20 plan and return-origin configuration remain prerequisites for real acquisition, not authorized remote work. [Full evidence and next action](MARKETPLACE_BASIC_2026-12-11.md).

## 2026-12-10 Local purchase-completion and CMS parity corrections

Restored the normal purchase-completion callback and removed the accidental blanket attachment gate. Removed CMS chat mock and production preview fallback.158offline Server checks,10Platform checks, CMS typecheck and local browser preview passed. Relevant dev servers restarted with operational jobs disabled. Existing user holds preserved; no external transaction/domain mutation, commit, push or deploy. [Full local evidence](LOCAL_PARITY_RESTORE_2026-12-10.md).

## 2026-12-10 Production payment activation complete; current release f97db59

Peter explicitly lifted the production holds and authorized activation of the accepted local payment functionality. Final workflow 48429859454 succeeded; public revision/source digest match local application source and private runtime equality/provider reads passed. Booking management, automatic policy-based cancellations/refunds, daily refund queue, saved-card setup and next-renewal subscription plan changes are enabled. Main mode and existing ownership/verification/collection/policy/funding checks are preserved. Signing secret configured; local ignored feature values aligned for next startup without restarting local jobs. 155 local checks passed. No payment, cancellation, refund, transfer, withdrawal or merchant account creation was submitted as a test.

Earlier statements below that these payment features remain off are superseded. Renewal reminder emails and automatic domain attachment remain off in both local and production; legacy Stripe and duplicate receipt paths remain retired/off. Exact reasons and evidence: [activation record](PRODUCTION_PAYMENT_ACTIVATION_2026-12-10.md).

Peter requires one application source across environments, with environment-specific values only in configuration. Do not add production-only restrictions or turn accepted features off during a push. Complete all authorized review/corrections before one coordinated release; do not fragment future pushes into separate releases. The two activation pushes already performed are recorded honestly; f97db59 is the single current deployed baseline.

Peter subsequently requested local commits of all changes in six repositories (Server, CRM, Pay, AI, Business, Platform). No additional push or deployment under that commit-only instruction. Preserve each product's existing acceptance/unfinished scope; do not infer AI/Pay production readiness from the Websites payment acceptance. Root workspace docs are outside a parent Git repository.

## 2026-12-10 Main Whop permission update verified

After explicit approval and Whop security verification, main tenant key saved with 238 non-advertising permissions; reopened editor confirmed count and zero advertising grants. Sandbox remains unchanged at 237 under its differing provider catalog. Prior seven-scope/no-refund-access description is superseded. No CMS/source/deployment changes or financial/account actions; held runtime gates remain off. [Current handoff](../../SESSION_HANDOFF.md) contains exact scope differences and remaining per-business readiness. No push/deployment.

## 2026-12-10 Continuation checkpoint and global parity guidance

Production-parity skill updated and required through local global Codex AGENTS.md. PyYAML installed in the dedicated skill-validator environment; official validator passed. Recorded Server main configuration release 2c830d5 and Platform calendar release 0c68f8f remain the accepted baseline. No further testing requested. Sandbox CMS merchant connection, hosted verification and verified return were accepted December 6 with step-by-step screenshots; reuse that acceptance. Only main-account merchant setup/readiness remains outstanding per business; refund queue, automatic refunds, customer booking management and card setup remain off. No main payment/refund submitted. This update is documentation only; no push/deployment or new live checks.

See [current continuation handoff](../../SESSION_HANDOFF.md) for completed work, pending prerequisites, strict constraints, local changes and the next action. Provider evidence: [main configuration](MAIN_TENANT_CONFIGURATION_2026-12-10.md), [sandbox acceptance](DEPLOYED_TENANT_SANDBOX_2026-12-10.md).

## 2026-12-10 Main tenant payment configuration deployed

Peter approved the main-account switch and a dedicated seven-permission tenant key after the existing legacy Admin key could not be updated. Server 2c830d5 deployed successfully; public revision/source digest and private runtime credential equality verified. Dedicated main webhook pinned to the tested API version, provider read preflight and existing website plan checks passed. Final local release suite: 154 passed. Sandbox webhook disabled; no payment, refund or child merchant created. Refund queue, automatic refunds, customer booking management and card setup remain off.

Main account currently has no connected tenant businesses. Each business still needs its own main binding, verification and active card capability; sandbox-only checkout correctly returns disabled in main mode. Main merchant onboarding permissions/flow and a main transaction have not been exercised. Existing subscription billing is unchanged. [Configuration and remaining readiness](MAIN_TENANT_CONFIGURATION_2026-12-10.md).

## 2026-12-10 Deployed tenant sandbox payment passed

Server d63b5ec deployed with dedicated Whop sandbox credentials and a sandbox-site allowlist. One explicitly approved USD40 sandbox payment succeeded on the public Sandbox Review Barbershop site: browser You're booked, booking confirmed/paid, email dispatch stamped, signed payment.succeeded processed once. Unlisted sites blocked; unsigned webhook401. Refund queue/automatic refunds/booking management/card setup stayoff; no main-account tenant activation or refund. Website subscription configuration unchanged. [Acceptance and remaining scope](DEPLOYED_TENANT_SANDBOX_2026-12-10.md).

## 2026-12-10 Calendar sizing fix deployed and verified

Platform commit 0c68f8fee7d3eedeb7881fdd409f23a0bbd9c254 pushed and deployed through successful [workflow 48413224648](https://github.com/peterspace/stemfra-platform/actions/runs/48413224648). Seven release tests, full workspace typecheck, all nine builds, preflight, nine deploy jobs and router passed. Public release.json on all nine apps and sites.stemfra.com/__release match the commit. Local tracked application source is clean and matches remote main; existing private untracked evidence preserved. Only the two approved aspect-square to h-11 source changes were committed.

Live browser checks: Maison Lune multi-service and Argyle single-service calendars show compact date cells with available dates; Smart Site modal also shows compact cells. Public unpublished Smart test tenant returned no available dates, so that check verifies layout only, not time selection. Earlier local mobile/date/time acceptance is retained; no end-to-end production transaction repeated. No booking, cancellation, payment or refund submitted. Read-only Hostinger configuration check confirmed all seven held activation gates false; no Server deployment/configuration changes. Peter wants sandbox payment testing on the deployed flow next, then a separate main-account switch after acceptance; neither payment-mode change nor activation performed in this release.

## 2026-12-10 Mobile availability and time selection verified locally

Completed real local browser checks at 390 x 844 on Maison Lune (multi-service), Argyle & Sons (single-service) and Sandbox Review Barbershop Smart Site (modal). Selected December 11, then 10:00 AM on Salon, 09:00 on Barber and 10:00 on Smart, and reached each empty customer-details form. Salon showed automatic assignment to Elise Vasseur. Calendars, three-column time grids and details fields fit the mobile viewport. Smart modal body scrolls to its details/payment controls. No Confirm click, customer details, booking, cancellation, payment or refund submission. Browser viewport override restored. No push/deployment or production activation changes.

Empty Salon availability traced to ignored `stemfra_templates/stemfra_salons/.env.local`: VITE_SERVER_URL pointed at localhost:4000 with no listener, while the existing API was healthy on localhost:4059. Corrected only that ignored local value to port 4059; real dates/times returned after reload. Fresh native-browser sessions also returned Barber and Smart dates/times without source or data changes. Previous stale DOM inspection had reported those dates unavailable; fresh rendered UI is the acceptance evidence. Existing 44 px shared calendar source correction remains local. No additional application code change, so prior passing typecheck/builds remain applicable. Production gates untouched and off. Local Smart review: http://localhost:5185/?site=sandbox-review-barbershop.

## 2026-12-10 Booking calendar sizing corrected locally

Compared Maison Lune, Argyle & Sons and Sandbox Review Barbershop Smart Site booking calendars locally and in production at 1280 x 720. All three matched before the fix: square date buttons expanded with calendar width (about 93 px on Salon/Smart, 72 px on Barber). Replaced only `aspect-square` with `h-11` in the shared single-service and multi-service calendars. Local date cells now measure 44 px high and month grids 276 px high; theme, flow and availability rules unchanged. Shared customer rescheduling uses the same single-service date picker.

Workspace typecheck and Salon, Barber and Smart Site production builds passed with explicit configured production service origins (build only, no deployment). Existing bundle-size warnings remain. Desktop browser geometry verified on all three local flows. Local dates were unavailable during final review, so downstream time selection was not revalidated. The browser viewport override did not change the actual 1280 px viewport; mobile remains unverified. Prior release smoke checks stopped at service selection and missed this date-step defect. No push, deployment, booking, cancellation, payment, refund or activation changes. Local review: http://localhost:5175/book?site=maison-lune. Production still serves the original sizing.

## 2026-12-10 Application release verified in production

Server ae94944, Platform 02c33e9 (CMS, six templates, Smart Site, Marketplace and router) and Websites 7351bb5 deployed. All three final workflows succeeded; public revisions and Server running-source digest match the local application release. Corrected CI runner/dependency setup, literal Hostinger configuration transfer/size/asynchronous readback and Pages Worker packaging. Final Server 143 tests, PostgreSQL 24 and Platform 7 passed; production browser smoke checks passed. All seven held payment/refund gates remain false. Marketplace catalogue remains gated off. No payment, refund, cancellation or appointment change. [Release evidence and scope](PRODUCTION_RELEASE_2026-12-10.md).

## 2026-12-09 Platform GitHub secrets added and verified

Using Peter's signed-in GitHub session, added all five repository secrets to peterspace/stemfra-platform: CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY and VITE_GOOGLE_MAPS_KEY. GitHub success messages and a page reload confirmed all five persisted names. Cloudflare values came privately from existing approved local configuration; public values came from the deployed CMS Cloudflare production configuration. Supabase project match and anon role checked; Maps provider restrictions remain independently unverified. No workflow execution, push, deployment, payment, refund or activation. Existing production gate values untouched.

## 2026-12-09 Approved GitHub and Cloudflare settings applied

Added five Server release secrets; disabled seven native Cloudflare production auto-deployers with served deployment IDs unchanged; configured Smart Site public edge variables; prepared empty Marketplace Pages target, DNS, domain association and Worker bypass. Domain initializing; no application deployment. Platform Actions settings remain inaccessible (documented credential API404), so repository configuration is still unverified. Seven payment/refund activation gates remain false. No push, workflow dispatch, payment, refund or appointment change. [Applied settings and remaining access gap](RELEASE_RELIABILITY_2026-12-09.md).

## 2026-12-09 Release reliability implemented locally; external setup blocked

Server/Platform remote main reconciled while preserving development work; recovery stashes retained, indexes empty. Added pre-deploy tests/builds, exact environment validation, read-only provider/schema checks, tested-artifact deployments, API-contract/revision/source-digest checks and private-evidence packaging guards. Canonicalized five already-applied migration filenames without hosted SQL changes. Server139 tests, native PostgreSQL24 and Platform6 passed; nine Platform apps, router/edge compilation and clean Websites production build passed. Docker and first actual CI execution remain unverified; no push/commit/deploy/transaction.

**Do not push Platform yet:** seven existing Cloudflare native Git production deployers bypass CI and require disabling. Missing Server release secrets, Smart Site edge vars and Marketplace target/domain also require setup. Automatic approval review rejected the persistent GitHub/Cloudflare configuration write as outside local-only authorization; no settings changed. Platform secret API404 and default gh signed out; repository access required. All new payment/refund activation stays off. [Full implementation, evidence and exact approval plan](RELEASE_RELIABILITY_2026-12-09.md).

## 2026-12-09 Environment parity corrections implemented locally

Fixed the identified Websites/CMS/shared API configuration gaps: explicit Whop mode and environment plan bindings, shared checkout return/response/provider mode, configured origins without live fallbacks, API-controlled card setup with a separate off-by-default gate, explicit domain attachment and deployment mappings. CMS magic links historically support HTTP localhost; CMS_URL now validates by NODE_ENV, with public HTTPS required in production. No hosted Auth settings changed.

88 isolated backend tests and CMS typecheck passed; Websites client/SSR/prerender build and local dev/compiled checkout and CMS card-form browser checks passed. No card save, terms acceptance, payment, cancellation, refund, push, deployment or activation. Production secret provisioning, remote-main reconciliation and prior payment release gates remain pending. [Details](ENVIRONMENT_PARITY_FIXES_2026-12-09.md).

## 2026-12-09 GitHub release/configuration and main Whop audit (read-only)

Fresh main Whop reads verify BasicUSD50/StandardUSD199/BusinessUSD299, expectedaccount,30dayrenewals,0initialfee/no trial. Pricing plans already correct; no provider plan/key changes made. Their3*_PROD bindings and Basicseedmap are locally staged but absent from server repository Actions secrets.20actual runtime-referenced secret names absent from63repo secret names, including dedicated tenant/management/refund settings; off gates may stay unset, optional origin normallyunset. Org-secrets/Actions-vars access403 and platform secret access404, so inherited/platform/provider-hosted configuration NOT verified.

Server and platform main each2commits ahead of local; AI1ahead. Server remote updates overlap local purchase files; integrate before release, no forcepush. Independentrepos, mainpush triggersdeployments, Business/Pay have no remote.48local private values compared in-memory to eligible textfiles,0matches; .envignored; identity/SSN/passport verification screenshots untracked and not content-cleared for publication. Plan-change flags not yet deploymentmapped; local setup-call/transfer vars also absent. No staging, commits, fetch, pushes, secretwrites, payments/refunds, deployment or activation. [Full audit](GITHUB_RELEASE_CONFIG_AUDIT_2026-12-09.md).

## 2026-12-09 Production booking-management/refund deployment mapping fixed locally

At Peter's request added four missing runtime mappings to server deploy.yml: CUSTOMER_BOOKING_MANAGEMENT_ENABLED and CUSTOMER_AUTO_REFUNDS_ENABLED use matching *_PROD secrets/defaultfalse; BOOKING_MANAGE_TOKEN_SECRET and optionalBOOKING_MANAGE_PUBLIC_ORIGIN use matching *_PROD secrets. Updated workflow/env-example setup comments for stable32+character signing key, tenant-domain default, HTTPS-only override and management/queue/reconciler dependencies. Existing activation mappings unchanged; no live secrets/runtime configuration touched.

Workflow YAML parsed; isolated rendered-production check confirmed six related defaultsfalse, disabled links/routes/refund core/worker blocked, missing signing key fail-closed, real HTTPS tenant-domain link and localhost-production override rejection.18focused isolated regression tests passed; diff check passed. No .env or real credentials loaded by test harness, no server startup/provider/network/payment/refund calls. No UI source changes, no push/deploy/activation. Local wiring gap resolved; actual production configuration/provisioning and release gates remain pending. [Detailed gates](PRODUCTION_PAYMENT_GATES_2026-12-09.md#deployment-mapping-fix-9-december-2026).

## 2026-12-09 Production payment readiness review (read-only)

Existing fullUSD40 request00da7c05-c7fe-463c-ad10-5ec5287adaa4 freshly read aswaiting_for_funds/attemptnull; no balance check or refund dispatch. Accepted appointment/partial/queue evidence reused. Remaining: funded fullrefund, new class paid completion and customer-email automatic cancellation/refund end-to-end, distinct customer/business and selected launch-currency coverage, approved production release/live merchant/webhook/worker verification. Found definite deployment gap: workflow replaces runtime environment but omits CUSTOMER_BOOKING_MANAGEMENT_ENABLED,CUSTOMER_AUTO_REFUNDS_ENABLED,BOOKING_MANAGE_TOKEN_SECRET and optionalBOOKING_MANAGE_PUBLIC_ORIGIN; .env.example contains them. Fix wiring with flags stillgated before release. No application edits, transactions, deployment or activation. [Detailed gates](PRODUCTION_PAYMENT_GATES_2026-12-09.md).

## 2026-12-09 Enabled Business checkout handoffs verified; test settings restored

After Peter explicitly authorized the temporary setup, enabled Business entitlement and Front Desk ONLY on Sandbox Review Barbershop and created one labelled one-seat class. Used the actual Business barbers template at localhost5174 and localAPI4059, not the external synthetic preview. Found and corrected the ignored barbers .env.local VITE_SERVER_URL from4000 to4059; this local origin alignment remains, with no application-source/UI substitution. Smart Site remains a Basic template without Front Desk UI by design; Business review used the existing branded template.

Real Front Desk appointment summary offered both payment options, and Pay online now reached existing checkout with Sandbox Customer/email prefilled. Appointment22December2026 10AM NewYork,$40USD. Real class calendar showed21December10AM with Peter/Last spot; selected session, submitted details form, chose online and reached shared checkout,$25USD. Refresh retained names/email and reused the same order. Both billing Continue actions obtained real sandbox quotes and mounted provider-controlled card fields, correct totals and$0tax; Submit Payment stayeddisabled, no card details or policy acceptance submitted. URL keys onlysite/handoff, no PII.

Created exactly2 unpaid sandbox checkout holds: appointmentorder8535370c-70de-4a5b-8b34-2f762c436ade / booking1f857746-5ac7-464f-a503-7e06b9dfbf7b; classorder242517a8-b51f-490c-87d7-04366ac1aaa8 / booking9cf5b79e-16f5-43b4-bdbf-953f60227540 / session4efd1e1f-2e82-423e-87cb-355fe2aa6d9b / service575b9c1b-3fd4-42f1-858d-4b9f77661a0a. No payment_id, attempt or confirmation_sent_at. Expired ONLY these two unused holds through the existing expiry engine, then restored Basic and FrontDeskfalse; archived the temporary class/service. Fresh browser homepage verified0Chatbuttons/0testclass. Existing paid15December booking and prior18December1PM QA booking unchanged. No payments, refunds, confirmed appointments, confirmation emails or production activation submitted. Production payments_enabledfalse, original sandbox merchant collection setting unchanged.

Migration20261209172556 remains applied/verified; all24 isolated PostgreSQL tests passed again against the renamed file. Both actual-account handoff acceptance gates now COMPLETE; provider payment transaction and production activation remain deliberately pending. No push/deploy. Checkout tabs retained for UI review, but their holds are expired. Production-parity skill used; yellow testing label removed previously from external fixture and absent in actual routes.

## 2026-12-09 Class-seat migration applied; enabled-account checkout check pending

Applied the authorized class_checkout_seat_guard migration to verified stemfra-ops project acxepovfklgthxmteqxr, recorded version20261209172556. Renamed the local SQL file and isolated test reference to match the hosted version, SQL unchanged. Hosted guard body MD5 matches local7ffb5efe52a13853a4949962712132ba; migration SHA2563bb45c5c36ba2ce102320342b3c624cb98a1e54c59aca98d2c642b2f0e440dda. Readiness true; trigger enabled; fixedpg_catalog private definer has no client/service EXECUTE, readiness service-only. Security advisor categories unchanged. Existing statement mutex/schema checked before apply. Existing24 isolated database tests reused for identical SQL.

Enabled-Business handoff acceptance remains pending. Only sandbox merchant is bound to Sandbox Review Barbershop, currently Basic with Front Desk false; sandbox checkout config enabledtrue, site production payments_enabledfalse. Automatic approval review REJECTED temporary Business entitlement/Front Desk enabling plus labelled class fixture insertion as outside its interpretation of testing an already-enabled account. Rejected transaction did not execute; no fixture/session/access changes made. Explicit temporary-test-setup approval requested asynchronously; do not retry until answered. Read-only discovery found no explicitly Business-enabled site with a sandbox merchant. No payment/refund/appointment submitted; production payments activation pending.

Peter requested removal of the yellow testing label and use of production-parity. Removed the label from the external /tmp preview, reloaded browser tab30 and verified no label. No such label exists in shared template/customer source. Temporary preview still uses synthetic API responses; do not present it as enabled-account acceptance. Production-parity skill read and applied; proceed with real customer routes/sandbox account when approved. No app push/deploy.

## 2026-12-09 Front Desk appointment and class checkout handoff implemented locally

Peter requested Pay at venue plus Pay online now in Front Desk, with customer name/email transferred to the existing website checkout, and refunds via the booking confirmation email. Explicitly included online class payments. All seven template checkout routes reuse existing TenantCardCheckout inside business chrome; selection/customer/notes stay in same-origin sessionStorage, no PII in URLs. Explicit venue action completes through existing cores; new online actions no longer create in-chat Stripe cards. Refund intent and paid cancellation refer to secure email management; unpaid cancellation/rescheduling preserved.

Class checkout now creates pending seats without emails and uses a new atomic capacity/duplicate-customer guard. Migration20261209164140_class_checkout_seat_guard.sql passed24 isolated PostgreSQL tests and is LOCAL ONLY, NOT applied to shared Supabase. A service-only readiness RPC keeps class online start fail-closed without it.72 isolated application tests and full platform typecheck passed. Actual shared components browser-verified with isolated synthetic local API responses for appointment/class prefill and refresh; two flows produced two starts/orders. Real Smart Site route's missing-transfer state verified with navbar/footer. Enabled-tenant/provider-paid acceptance remains open because QA Front Desk remains disabled; no entitlement/payment flags changed.

No shared appointments/orders/emails, charges, cancellations or refunds created. No push/deploy/hosted migration. Production payments activation pending. API4059 restarted with jobs/SMS/reconciliation disabled. Temporary labelled fixture preview localhost5197 remains for review, outside product source. [Detailed implementation and acceptance](FRONT_DESK_CHECKOUT_2026-12-09.md).

## 2026-12-09 Front Desk payment/refund scope check only

Peter clarified direct Front Desk refunds are unnecessary unless card payment is part of its booking widget, and requested inspection before further edits. Inspected frontdeskBooking resolveCardRail/payAtVenueAllowed/confirmStep, FrontDeskChat PaymentCard, siteChatController completeBooking, createBookingIntent and local flag presence. A legacy Stripe Elements in-chat card/complete-booking implementation exists, but ONLINE_PAYMENTS_ENABLED is unset locally and defaultsfalse. Current Front Desk uses pay-at-venue (auto/always) or booking-page handoff when prepayment is required. The newer tenant Whop checkout is not integrated with FrontDeskChat. No charge/provider calls performed; no production flag inference from local configuration.

The direct policy-refund preview/cancellation branch and model instructions added earlier ARE present in frontdeskManage/frontdeskBrain. Recommendation: defer direct chat refund handling until a supported chat card-checkout flow is explicitly in scope; keep cancellation/rescheduling and direct paid-booking users to the secure website/email management flow. Inspection only, no application edits or rollback yet. Production payments activation pending; no refunds/appointments changed.

## 2026-12-09 CMS, mobile, email and Front Desk follow-up

Peter authorized the next checks. Actual CMS reschedule on the labelled QA booking moved it to18 December2026 13:00 New York; reassigned to temporary QA staff and restored Peter. Temporary staff/link/rules removed, count0. Fixed stale CMS staff candidate cache, tenant scoping, pending-hold busy detection and fail-closed query errors. Final QA booking45 minutes,$40 USD owed at venue, confirmed/payment none, original cancellation reference17 December15:00UTC, zero payment orders. Existing paid booking unchanged. No charges/refunds/collections/cancellations.

Customer details/team/calendar/time/review fit390px without horizontal overflow; mobile proposal not saved, viewport reset. Resend marks latest test confirmation delivered; business/time and signed booking/site/customer/expiry verified privately. Opened the actual delivered-email management link in browser and saw18 December1:00pm. No token printed in docs.

Front Desk now shares scheduler previews and staff rules, requires cached confirmation/reconfirmation for changed details, and asks on ambiguous same-service appointments. Corrected prompt conflict that escalated ordinary policy cancellations to manual review.68 isolated application tests passed; CMS typecheck/syntax/diff checks passed. API4059 restarted with jobs/SMS disabled. Live chatbot remains unverified because QA site's Front Desk is disabled (403 verified); did not enable it or change entitlement. Refund automation tested with isolated sandbox/provider doubles only, no provider refund issued. Production payments activation pending; no push/application deployment. [Detailed acceptance](BOOKING_FOLLOWUP_ACCEPTANCE_2026-12-09.md).

## 2026-12-09 Supabase rescheduling migration applied and new test booking verified

Peter explicitly authorized applying the validated migration to Supabase and creating/rescheduling a new test booking, without refunds or production payments activation. Verified configured/connected project stemfra-ops (acxepovfklgthxmteqxr), existing trigger/schema compatibility and pre-change advisor baseline. Applied atomic_appointment_reschedule successfully as version20261209155827. Local SQL filename now matches that recorded version (was20261209160000); SQL bytes unchanged, SHA2565b9d64e5dc42220a3128a2b2b357414fb0d18bb10b89e8f7bff4dea951a06ad8. All four deployed function body hashes match local validated SQL. Four scheduling triggers enabled; RPC security-invoker, service-role EXECUTE only, private functions remain inaccessible to client roles. Post-change security advisor categories/counts unchanged, no new findings.

Created one labelled SQL fixture booking ed013d82-ad69-4e3c-92be-78d15a7dddf8 on Sandbox Review Barbershop, using its existing service/staff/customer. No customer fields changed. Initial17 December2026 10:00 New York,45 minutes,$40 USD pay at venue (payment_status none). Browser exercised actual customer management date/time/review/confirm against localhost5185/API4059 and hosted RPC, moving to18 December11:00. Caught and fixed shared UI stale success heading: callback now updates parent date/staff from saved response. Second move of the SAME new test booking to18 December12:00 verified updated heading without reload. Final DB17:00–17:45UTC, confirmed, same customer/service/staff,45 minutes,4000 cents, payment_status none, currencyUSD, collect_in_person true; original refund_policy_starts_at remains17 December15:00UTC. Two member-reschedule audit entries; zero tenant payment orders. Stale repeated request returned409. Existing paid booking33c66388-cd9e-4e16-b280-e180a1e5ff83 remains15 December14:00UTC, confirmed/paid. No cancellation/refund/charge actions; site payments_enabled remainsfalse. Normal reschedule notifications invoked for client/owner, both the approved test inbox; inbox delivery not checked. Local API owner SMS/background jobs remaindisabled.

All21 isolated PostgreSQL tests passed again using the renamed migration; full platform workspace typecheck and diff checks passed after the display fix. Browser tab25 retained on corrected success screen. Existing58 application regression acceptance from prior step reused (no backend source change this step). Supabase migration/shared test-save gate COMPLETE. Application code remains local, no push/application deployment; production payments activation remains pending. See [database acceptance](RESCHEDULING_DATABASE_ACCEPTANCE_2026-12-09.md#hosted-migration-and-browser-verification-9-december-2026).

## 2026-12-09 Isolated rescheduling database validation complete

Validated and fixed the atomic scheduling guard on disposable PostgreSQL17.7 with synthetic data only. Initial tests found RLS-hidden conflict and stale-snapshot gaps; corrected with private scoped conflict triggers and fail-closed snapshot handling. A burst exposed table-lock upgrade deadlocks; replaced them with a shared transaction advisory mutex acquired before row locks. Final result:21 database tests passed; twelve competing inserts gave1 success,11 conflicts,0 deadlocks, and retry could not duplicate. Shared application engine saved/read back against the real local RPC.58 application regression tests passed. Private-function access, retained table RLS, original duration/payment/policy/deadline, reminder handling, concurrent class/booking/metadata writes, rollback and class enrollment verified. All disposable databases stopped.

[Detailed evidence and repeat command](RESCHEDULING_DATABASE_ACCEPTANCE_2026-12-09.md). Read-only hosted schema metadata was used to match column types/constraints; no hosted records copied or changed. No appointments/cancellations/refunds/emails submitted to shared services. Peter clarified existing bookings are tests; they remain intact. Local SQL validation gate complete. Migration is still unapplied to shared Supabase, so shared-site saves remain fail-closed until rollout is separately authorized. Production payments activation remains pending. No push/deploy.

## 2026-12-09 Shared booking-widget rescheduling, local preview

Implemented customer team/date/time/review using selectors extracted from the original BookingForm. Current qualified staff is preselected, solo teams skip staff selection, and the monthly calendar/time controls are the same components used for initial booking. Service, customer, duration and payment are retained. All active templates inherit the shared BookingManagement flow and their existing business chrome. Before opening rescheduling, status is refreshed. Grouped appointments warn that only the selected booking moves.

Customer/member/Front Desk rescheduling core and CMS reschedule/staff/calendar mutations now share a server engine. It checks active qualified tenant staff, working windows, time off, existing appointments/payment holds, scheduled classes, original duration and stale starts. Availability excludes the booking being moved. Month queries fail closed on errors. CMS conflict-check errors also disable Save. The original cancellation reference is preserved by the prepared atomic database operation; no refund is triggered by rescheduling.

Validation: full platform workspace typecheck passed; 57 isolated scheduling/cancellation/refund/auth/financial tests passed together, plus the subsequently added explicit-reschedule-confirmation test (10 scheduling/route tests passed on rerun). Local Smart Site browser reached calendar, time and before/after review for original15 December2026 09:00 versus proposed16 December10:00, Peter Okeme. Confirm new appointment was NOT clicked. No appointment, cancellation, refund, email, provider or hosted database mutation was performed. Local API4059 restarted with background jobs/SMS disabled. Production payments activation remains pending; no push/deploy.

Remaining gate: `20261209160000_atomic_appointment_reschedule.sql` is a local migration ONLY. No local PostgreSQL/Docker executable was available to validate SQL/concurrent writes, and it was not applied to a hosted database. Save fails closed without this RPC. Validate schema compatibility, concurrent booking/class writes, deadlock/retry behaviour, accepted-policy reference preservation and permissions on an isolated database before enabling saves/release. Browser acceptance covers read-only single-staff desktop flow; multi-staff is unit checked, not exercised against a multi-staff browser tenant. CMS server checks are implemented/typechecked, but no CMS save was submitted. Generic task blocking remains unsupported because no task scheduling source exists in this path.

## 2026-12-09 Rounded booking footer buttons

Booking detail footer actions now share12px rounded corners: Mark completed, Mark no-show, Edit, Cancel booking and Resend confirmation (also Reactivate when shown). Styling scoped to the action group, with existing colours, disabled states and handlers unchanged. Browser screenshot and diff check passed. No action/refund submitted; local only and production activation pending.

## 2026-12-09 Customer and notes reference cards

Peter requested the Payment section styling also encompass Customer, Customer's note and Your notes. Booking detail modal now groups those sections in one rounded light-grey container with separate rounded white cards and matching heading/padding. Existing customer name/contact/copy/history/notes fields remain, customer-supplied notes remain read-only, and owner notes retain the original textarea, dirty state and Save notes handler. No notes saved and no refund submitted during this visual review. Browser verified all three cards and retained the modal for review. CMS typecheck and diff checks passed. Local only, production activation pending.

## 2026-12-09 Refund payment panel reference styling and currency

BookingDetailModal Payment section now mirrors checkout reference styling: light-grey rounded container, white rounded card,18px heading and purple Refund action aligned right. Refund toggles an accessible expanded section with a rounded amount field, explicit currency-code label, retained queue/balance guidance and purple Approve refund button. Cancel collapses the amount section; no refund/booking status logic changed. Browser verified collapse/expand and retained the open form; Approve refund was not clicked.

Removed hardcoded USD formatting in the detail modal. Currency now prioritises booking metadata online_payment_currency (captured from the original payment); service currency is a fallback for historical bookings missing the capture, then existing legacy USD fallback. The same resolved currency is used for the cancellation decision panel. Refund engine already binds its currency to the original payment order; it is not inferred from business/customer country or converted on refund. Two local checks passed, including captured CAD taking precedence over a later USD service setting and GBP/legacy fallbacks. CMS typecheck and diff checks passed. All changes local, no refund submitted, production payments activation pending.

## 2026-12-09 Refund UI and dashboard review

After Peter signed in to the sandbox booking owner account, selected Sandbox Review Barbershop instead of Clean Cuts. Both dashboard views reflect18 total bookings and2 today; upcoming list includes15December09:00. Main dashboard shows USD120 collected. Range/month booking figures use appointment start times up to now; today includes the full day and total is all-time, so these totals are not identical. No analytics aggregation semantics changed.

Found and corrected main DashboardPage upcoming feed using viewer timezone. It now mirrors Smart dashboard and calendar with site.time_zone (UTC fallback), so09:00NewYork remains09:00rather than17:00in a Moscow browser. Browser verified after HMR. Opened paid9December09:00USD40 booking and expanded Refund form in separate tab; did not click Approve refund or change any booking status. Dashboard and refund tabs retained for UI review. No refund, push/deploy or production activation. Full USD40 queue acceptance remains pending funds. CMS typecheck and diff checks passed.

## 2026-12-09 Direct plan actions and hidden default card

Peter requested removing the bottom Cancel/Schedule plan change controls and submitting via each tier's Upgrade/Downgrade button. Cards are now non-interactive articles with a dedicated action button, avoiding accidental submission from clicking card text. Each action passes its own tier directly and retains a duplicate-request lock, pending/error/card guards and backend ownership validation. The X closes the modal; an existing scheduled change still offers Cancel scheduled change. No provider scheduling request was submitted during this UI review.

Peter also requested omitting the renewal card field when unnecessary. A known default or sole owned card is selected automatically and the picker stays hidden; if no unambiguous card exists the existing CMS custom picker remains available. Payment methods remains the place to change cards. The established billing rule is unchanged: the request submits in one click, but plan effectiveness and charge remain at next renewal, with no proration or charge today. This does not implement immediate paid entitlement activation.

Browser verified the simpler dialog with two dedicated Upgrade buttons, no bottom Cancel/submit row and no card picker for the single saved Visa. Source changes local; no plan scheduled, push/deploy or production payment activation. CMS typecheck and diff checks passed.

## 2026-12-09 Plan-change renewal card picker

Manage subscription now reuses the existing CMS custom Select instead of native select. Uses the same card-setup/default-card source as Payment methods; preselects the recorded default when present among owned cards, otherwise the sole saved card. With multiple cards and no known default, leaves selection explicit rather than guessing. User changes are preserved across refetches while that card remains available. Browser verified Visa4242 preselection, custom checked option and enabled Schedule plan change after choosing Standard. No scheduling button clicked, no card/default/subscription mutation. CMS typecheck and diff check passed. Changes local; production activation pending.

## 2026-12-09 Approved payment options container

Peter approved the preview: payment options sit in a rounded light-grey container with a subtle border,20px padding,18px heading and12px spacing. Both shared booking forms use this treatment. This supersedes the earlier request to match the24px Your details heading for Payment. Browser screenshot and diff checks passed. No booking/payment submitted during this visual edit; all changes local, production activation pending.

## 2026-12-09 Shared booking confirmations and details labels

All active templates use the shared BookingForm or MultiServiceBookingForm. Both now render the approved reference completion design through one BookingConfirmation component, for online payment and Pay at venue, including legacy successful returns. Multi-service appointment lists and partial-failure warnings remain intact. Gyms remains the deferred empty placeholder. The full platform workspace typecheck passed for this shared change. A local server-render check of the shared venue confirmation passed; browser recovery of the existing paid booking displayed the shared card correctly.

Actual Pay at venue submission on the unpublished sandbox site correctly returned Site not live. No booking was created by that attempt. The publication guard was preserved; this is not a passed end-to-end venue booking test. No site was published and production payment activation remains pending. No further card payment was submitted.

Peter then requested Payment match the font, size and colour of Your details, and Confirm booking become Confirm. Both shared booking forms now use their existing details-heading classes for Payment and the shorter confirmation label. Browser verified the matching headings and CONFIRM button in the Smart details step, retained open for review. Latest Smart Site and Salons typechecks passed, covering both shared booking forms after the label/heading edit. All source changes remain local; no push/deploy. Full USD40 refund acceptance still awaits funds.

## 2026-12-09 Paid booking confirmation UI

At Peter's request, completed sandbox card payment on order5558d339-fcb9-4920-bb3b-9085f6ea7e50 and browser reached confirmed booking for15December2026 at09:00. Confirmation now matches the existing checkout reference completion card: rounded white panel on grey, green34px CheckCircle2, centred heading/date/message,14px grid spacing and54px vertical padding. Reuses reference tokens and retains existing confirmation behaviour/copy; venue/legacy confirmations unchanged. No production payment activation, push or deploy. Full USD40 refund acceptance remains pending funds.

## 2026-12-09 Local-business currency display

Peter confirmed these services are local businesses. Removed the All prices in USD note; retained simple narrow-symbol prices using the order currency. Browser verified the service heading, total and tax without the note. This supersedes the earlier currency-note preview. No payment/currency configuration changed; production activation remains pending.

## 2026-12-09 Currency display preview

Tenant checkout uses narrow currency symbols for heading, amount due and tax, with one dynamic All prices in USD currency note below the service heading (currency follows the order). Peter requested this comparison. Browser verified $40.00 and $0.00. Display only; charged currency unchanged. Local only, production activation pending.

## 2026-12-09 Smaller checkout heading

Service/price heading reduced from24px to20px in shared tenant checkout CSS at Peter's request. Browser screenshot and diff check passed. Local only; production payments activation pending.

## 2026-12-09 Payment service heading

Shared tenant checkout heading now shows the dynamic service name and formatted price (Men's haircut · US$40.00 in the reviewed booking). Removed Pay for your appointment and the duplicated small service/price line. Browser verified, diff checks passed; local only, production activation pending.

## 2026-12-09 Checkout purple controls

Edit, consent text and payment buttons now use the reference checkout purple #6339e6. Edit has no underline in normal/hover/focus states; payment buttons retain white text and disabled opacity. Shared tenant CSS only, browser screenshot and diff checks passed. No payment submitted or production activation.

## 2026-12-09 CMS cancellation policy and template coverage

Cancellation and refund policy is now in the CMS Legal group using the existing Privacy Policy section editor, Save/Discard controls, unsaved guard, SEO and live preview. An authenticated, site-scoped idempotent initialiser adds missing pages/sections without replacing owner edits; this avoids a bulk remote migration. Existing and future sites acquire the page when their CMS page list/editor is opened. Six full templates and Smart Site expose the policy route; their own legal-page design and footer are retained. Gyms remains an empty deferred placeholder. Marketplace directory profiles retain their existing separate legal links and do not gain a broken tenant-policy link.

Normal policy pages render the saved published CMS content. New appointment checkouts capture that wording with the numeric refund policy and a content-sensitive version; existing checkout links retain their accepted snapshot. Editing prose does not alter automatic refund percentages: the CMS reminder directs owners to keep wording aligned with Booking settings. No refund calculation, production activation, push or deployment changed.

Browser verified the fresh unpublished acceptance site's CMS editor, a saved text edit surviving reload and appearing in the Barbers tenant page/live preview, then restored the original wording. 32 focused policy/checkout checks passed and the new local CMS endpoint returned401 without authentication. Workspace typechecks passed: the full run found one optional footer-link type mismatch in Marketplace; it was corrected and that workspace passed on rerun. All other workspaces passed the full run. Return to the existing Smart booking payment popup for continued UI review. Full USD40 refund remains pending funds.

## 2026-12-09 Linked tenant cancellation policy

Tenant checkout now retains the required agreement checkbox with a Cancellation and refund policy link instead of the full policy paragraph. The link opens a separate page using each template's existing legal-page layout, preserving checkout progress. All seven booking templates expose /cancellation-policy. Booking links render the policy snapshot captured for that order; a page without an order renders the current business policy. The public endpoint returns legal text/version only, checks site visibility and order/site/environment ownership, and exposes no customer details or checkout credentials. Existing acceptance enforcement is unchanged.

Verified locally: Smart checkout link opened the correct Moderate policy in a separate tab; 15 focused policy tests and the full platform workspace typecheck passed. No card payment submitted, no push/deployment, and production payments activation remains pending. Full USD40 refund acceptance remains pending funds.

## 2026-12-09 Quiet payment-control focus styling

Removed heavy outer focus/active rings and focus shadows from tenant checkout inputs, dropdown triggers/search/options and buttons, scoped to the payment popup. Subtle border/background keyboard-focus feedback remains. Browser screenshot verified custom dropdown search without the black ring. CSS-only diff checks passed. No payment, feature activation or deployment. Approved layout and behaviour retained.

## 2026-12-09 Custom billing state/province dropdown

Peter requested no native dropdown in the tenant payment popup. State/province now uses the existing custom country-picker visual pattern: rounded trigger, searchable scrollable menu, selection marker, arrow/Enter selection, Escape dismissal and focus return. Opens upward to remain within the modal. Country remains custom; selecting Canada changes to province options and clears the prior US state. Required-state validation retained through a non-native validation proxy. Approved payment layout and carried name/email preserved. Browser checked state search/keyboard selection, Canadian province menu, country reset and final upward placement. Smart-site typecheck and diff checks passed. No payment submitted, no production activation. Popup retained for review.

## 2026-12-09 Booking customer details carried into payment

Peter requested the approved payment popup retain its design while reusing the first name, last name and email already collected by the booking widget. Shared BookingForm now carries those fields in the order-scoped checkout draft; billing fields initialise from that draft and remain editable. Draft is confined to the existing site/order-bound sessionStorage entry, preserving reload recovery without copying another booking's identity. No server billing/customer contract changed. Earlier checkout holds without this saved customer data cannot recover a prefill from the new code alone.

Payment choices now read exactly Pay online now and Pay at venue, without added descriptions or amounts. Online continuation reads Continue (Continuing… while preparing). Venue booking confirmation behaviour is unchanged. Browser verified a fresh15December09:00USD40hold, order6bc8b193-cfe8-46d5-8216-8bd3cfe2d568: UI/Review and the test inbox carried into billing and survived reload. SMS remained unchecked. No card entered or payment submitted. Smart-site typecheck and diff checks passed. The updated payment popup remains open for Peter's UI review. Local only; production activation remains held.

## 2026-12-09 Standard homepage and FAQ pricing correction

Peter requested the main website offer change from USD299 to Standard USD199. Local homepage hero and closing CTA, Websites offer card/hero, header description, six vertical solution pages/SEO/FAQs and signup-preview copy now promote Standard at USD199. Related Subscribe/solution links explicitly select Standard. AI Front Desk inclusion removed from Standard-specific descriptions; Business remains USD299 with AI included in the three-tier pricing, FAQ and legal comparison. No provider price or production activation changed. Browser verified homepage USD199, closing Standard USD199 copy and expanded pricing FAQ. Websites client/SSR build and99-route prerender passed; diff checks passed. Booking walkthrough remains open at its date step; no new booking or payment submitted. All changes local, no push/deploy.

## 2026-12-09 Consolidated payment acceptance

**Local payment work is accepted within the tested scope. Full USD40 refund acceptance remains pending available funds. Production payments activation remains explicitly pending.** Basic/Standard/Business subscriptions, fresh-account CMS setup, account-correct login handoff, next-renewal plan changes, tenant booking payments, recovery/decline, policy flows, actual Moderate partial refund and daily FIFO queue acceptance are recorded in the consolidated status below. Setup validity is 10 minutes; template offers select Standard USD199. Discovery/demo calls may start.

The [current payment acceptance and release handoff](PAYMENTS_LOCAL_ACCEPTANCE_2026-12-09.md) is the status source of truth. Earlier entries below are historical checkpoints, not additional current blockers. It retains the exact full-refund next action, Strict monetary-variant coverage and external/natural-renewal/design-migration limits. Latest 39 focused checks, full platform typecheck, CMS and Websites builds passed; evidence is carried forward, not rerun for this documentation update. No transaction, balance check, push, deployment or activation occurred.

## 2026-12-09 Fresh-account CMS accepted; checkout account handoff corrected

Fresh-account acceptance completed for eenglishwithpeter+launch1209@gmail.com. Peter entered/submitted the password. Purchase98f480e9-0c5b-4d97-86f6-70440647f940 is complete; site77ea979f-7c7e-468a-afe9-67bb105a8612, fresh-account-launch-acceptance. Password sign-in passed through the actual CMS login. Business name Fresh Account Launch Acceptance is saved and rendered. Four-stage setup saved contact/address/description, changed Men's haircut to USD40, retained solo owner, completed Basic branding with no AI option. Local Smart5185 preview rendered after generation and reopened through a site-scoped handoff; reviews correctly show an empty state rather than fictional testimonials. Site remains unpublished. CMS Billing verified Basic USD50/month, renewal 8 January 2027, alias billing email and Visa4242. Invoice pay_MHjVIkOgi7XxHY shows Paid USD50. No additional charge or refund this turn.

Confirmed Peter's observation: initial Log in click reused the old CMS session and showed the original owner's sites. Signed out and signed in as the new alias to verify actual ownership. Fixed future checkout handoffs: Log in now points to CMS /login with the purchase email and site ID. CMS does not auto-redirect an existing mismatched account; it identifies both accounts and keeps the sign-in form available. Matching account continues to the purchased site's setup. Google return preserves the same expected-account intent; Google OAuth itself was not exercised. Browser verified mismatch stays on login and matching alias reaches/reopens the correct saved preview. No forced sign-out based on a URL parameter, ownership bypass or access expansion.

Setup validity is exactly 10 minutes per Peter's request, replacing the original two-minute timeout. API4059 session72949 loaded this and the support-call corrections with operational jobs and owner SMS off. Grants remain process-local and are invalidated by API restart; multi-instance/durable handoff is not claimed. No password or code recorded in documentation.

39 focused setup/identity/purchase/plan-change/Meet tests passed; full platform workspace typecheck passed. Websites client/SSR build and 99-route prerender passed. CMS production build passed with existing large-bundle warnings. Standard USD199 template cards/links remain locally accepted; Business USD299 unchanged.

Discovery/demo calls may start using CLIENT_CALL_READINESS_2026-12-09.md. No local blocker remains in the tested appointment-site purchase/setup/billing scope. Remaining acceptance: funded full USD40 tenant refund and Strict USD20 money movement; real external setup-call calendar/email delivery; natural monthly renewal (only accelerated sandbox boundary tested); Basic design migration remains separate scope. Production release/configuration, subscription/tenant payment/plan-change activation all remain pending explicit authorisation. No push, deployment, public publishing or client outreach.

## 2026-12-09 New-account recovery and final local checks

Peter entered a new password and clicked Continue to login for purchase98f480e9-0c5b-4d97-86f6-70440647f940, but the verified setup grant had expired. Source inspection established a two-minute in-memory TTL, not a new payment failure. Extended the opaque purchase-bound setup window to10minutes and restarted only isolated API4059 (session96290), with operational jobs/owner SMS disabled. Existing process-local grants still expire on API restart; no durable cross-instance handoff or production rollout is claimed. Requested fresh email verification for the same paid alias; awaiting newest code. Business name to retain: Fresh Account Launch Acceptance. Do not charge again. Do not record passwords or verification codes.

39 focused local setup/identity/purchase/plan-change/Meet checks passed. Websites client/SSR build and99-route prerender passed after Standard template pricing and call-confirmation copy fixes; no deployment. Full platform typecheck running. Five actual adapter/email-builder checks cover Meet link propagation to text/HTML/calendar, tenant isolation and no sent timestamp on mailer refusal. Real external setup-call delivery remains unverified; no host calendar event was created in this test. Production subscriptions/tenant payments/plan changes remain held. Full refund remains pending funds, untouched. Discovery/demo calls can proceed using the call runbook.

## 2026-12-09 Remaining local launch checks and Standard template pricing

Discovery and demonstration calls can proceed using the existing runbook. Checked setup-call date/time selection and contact form in the real local Websites UI, including Moscow time labels. Found and fixed a real handoff bug: supportMeet created/persisted a Google Meet link but returned nothing, so booking confirmation omitted it. The adapter now returns the same event/link. Booking confirmation no longer stamps confirmation_sent_at when the mailer returns false. Corrected both setup-call messages to describe Stemfra confirmation/joining details and an attached calendar file, rather than promising a separate Google invitation. Five isolated actual-adapter/confirmation-builder tests cover link persistence, text/HTML/ICS, visitor timezone, tenant isolation, missing calendar and unsent email. These are local tests, not evidence of external email delivery or an actual host-calendar event. No call booking, calendar event, client outreach or test notification was sent by this check.

Peter requested template offers use Standard USD199, not Business USD299. Updated the three shared template-offer consumers (gallery/home showroom, editorial demos and preview modal) to request the Standard catalogue offer. Shared template Start links explicitly select plan=standard and retain template, vertical and country. Real browser gallery showed USD199/month across all categories; destination cart verified StandardUSD199 with the selected starter preserved. Business subscription price remains USD299. Local gallery retained open. No provider plan price or production flag changed.

Fresh-account browser acceptance is in progress with Peter-authorised Gmail alias eenglishwithpeter+launch1209@gmail.com. One Basic USD50 sandbox payment confirmed, purchase98f480e9-0c5b-4d97-86f6-70440647f940. Email verified through the real UI; reached new-account business-name/password screen. Fresh Account Launch Acceptance entered. Browser control handed to Peter for password entry and Continue to login. Do not submit another payment. Password creation, subsequent login and CMS provisioning remain pending his completion; no password or OTP is recorded here.

39 focused setup/identity/purchase/plan-change/Meet tests passed. Latest Websites build result is recorded below when collected. Source remains local; production subscriptions, tenant online payments and plan-change activation stay pending. Full tenant refund remains pending funds and was not rechecked. Natural monthly renewal, automatic Basic design conversion and real setup-call delivery retain their separate limits.

## 2026-12-09 Standard and Business checkout; deferred CMS plan changes

Standard USD199 and Business USD299 sandbox purchases passed payment, email verification, existing-account setup, saved details and billing/invoices. CMS now schedules upgrades/downgrades at next renewal without proration or an immediate charge, with owned saved-card selection and cancellation. Actual accelerated sandbox replacement payments passed Standard-to-Business USD299 and Business-to-Standard USD199; both reconciled once, invoice histories preserved, AI entitlement enabled/removed accordingly. Delayed provider membership responses repair the existing payment without a second charge.33 focusedtests and CMS production build passed (bundle warnings). See [acceptance and operating limits](WEBSITE_PLAN_CHANGES_2026-12-09.md).

Existing website design/content are preserved; automatic Basic one-page/multi-page conversion is not implemented. January renewal was exercised with a guarded disposable-site boundary harness, not a naturally elapsed month. New-account password entry and setup-call delivery remain unverified. Full USD40 tenant refund still waits for funds, untouched. All changes remain local; production payments and plan-change activation remain explicitly pending. No push, deployment or client outreach.

## 2026-12-09 Final local call checks and restored CMS

Peter reported an empty-response browser page at HTTP localhost5180. Existing CMS listener was healthy and serves HTTPS. Opened https://localhost:5180/setup?site=8f8db402-f650-46b2-a613-c2a3851d60fa in a fresh visible tab9, verified saved contact/address/description, then settled rendered Basic website preview. No data loss or new charge. Existing ignored CMS_URL/VITE_CMS_URL already use HTTPS after the previous correction; old HTTP error tab is stale. Use the retained HTTPS tab. No certificate/security bypass performed.

Completed local launch checks:24purchase/provisioning/clone/Basic tests and14setup-progress/validation/customer-identity/publish tests passed. Fixed actual Basic paid provisioning to omit source site_testimonials before its atomic transaction, preventing fictional template reviews on future Basic customer sites. New isolated orchestration regression proves reviews omitted, service/solo-owner rows retained, source fixture unchanged. Existing sites/templates/reviews not mutated; yesterday's and current sandbox fixtures can still show their inherited demo content and must be described as test examples. No schema migration, remote data cleanup or production publishing performed. Existing browser payment/form/mobile acceptance and builds remain applicable; new server-only change syntax/diff checks passed.

Call readiness: discovery/demo calls may start with the existing runbook/CRM. Local BasicUSD50payment/email/account/setup/billing/invoice acceptance is complete. Production Basic CTA/subscription release is still required before self-service sales, and production tenant payments activation remains explicitly pending. Separate full sandboxUSD40refund approval still awaits funds; not retried or rechecked this turn. New-user password-entry browser acceptance and real setup-call submission/email/meeting delivery remain unverified separately; do not claim them passed from page render or isolated tests. No client calls/emails, push/deployment, production flag change or new financial action.

## 2026-12-09 Basic subscription accepted again; tenant popup uses checkout reference

Basic acceptance: local Pricing Subscribe selected /checkout?plan=basic and USD50 monthly, business type required, no AI inclusion. Started isolated Websites preview5196. API purchase route was disabled by its process configuration; restarted isolated4059 with MANAGED_WEBSITE_PURCHASE_ENABLED=true and WHOP_WEBSITE_CUSTOM_SANDBOX=true, keeping operational jobs/owner SMS/tenant worker in this process off. Separate tenant refund worker remains unchanged. Ignored local CMS_URL and Websites VITE_CMS_URL corrected from HTTP to HTTPSlocalhost5180 to match existing TLS CMS; production configuration untouched. API now session60258; Websites1831; existing CMS67605 and Smart4685.

Submitted one authorised public4242 sandbox subscription, purchase499da565-8190-4905-af99-fc75065959b3. Read-only Whop readback: pay_HhRusbqjglDjYv paid/succeeded USD50, plan_JZ1AoMDCL0M6k, membershipmem_LfLG5HUIGBWRQX. Peter supplied email verification code; verified through real UI, never documented code. Created Basic Checkout Acceptance site8f8db402-f650-46b2-a613-c2a3851d60fa for existing account. Existing signed-in CMS reached new site's setup, saved business contact/address/description, changed Men's haircut toUSD40, completed all four stages. Reloaded preview, content generation finished and site rendered. CMS Billing explicitly BasicUSD50/month, renewal8January2027. Invoice lists same provider payment PaidUSD50. No AI control in Basic setup/dashboard. Site remains unpublished. Initial HTTP handoff failed before the local origin correction; signed-in HTTPS continuation passed. Fresh-tab recovery without the session key correctly refused to resume. New-user password creation and production publishing not exercised this turn. Preview still inherits seed demonstration testimonials: do not present them as actual business reviews; customer-content cleanup remains a publication review item.

Tenant payment popup: Peter explicitly requested the Websites checkout screenshot/source as the component/design standard. Reused reference section cards, typography/spacing, rounded fields, step indicators, exact SVG brand paths, first/last name, searchable country selector, US states/Canadian provinces, reviewed address summary and Edit/Continue behaviour in the shared archetypes checkout. Scoped styles retain tenant accent; secure card tokenisation, exact-amount quote refresh, hold recovery and existing approval logic preserved. Appointment receipt copy and cancellation-policy agreement replace website-subscription wording. Manual address entry retained because tenant Google Places configuration is not established; address autocomplete is the remaining reference difference. The whole-page brand/header/order-summary layout is adapted to the existing appointment modal, not a new checkout route.

Browser acceptance: new sandbox holdc01463d8-b8e2-45c4-9f4a-9907f4d3b408,12December10AM, no payment submitted. Desktop screenshot reviewed; quoteUSD40/tax0 and provider-controlled card fields rendered, Moderate policy and disabled Submit before card/agreement shown. Edit restores entered billing values. Country search and Canada selection reset state/postcode and show provinces.390px mobile screenshot verified single-column fields; viewport reset. Tenant popup and Basic paid invoice retained.25focused Basic/purchase tests and28tenant quote/policy/flow checks passed. Smart typecheck and production build passed with bundle warnings; full workspace typecheck passed. No push/deployment, production flags, live payment, client outreach or refund submission.

Production Basic subscription and tenant payments activation both remain pending release/configuration/approval. Existing full sandbox refund queue approval still awaits funds, not rechecked in this task.

## 2026-12-09 Client-call readiness checked; production activation held

Fresh read-only public browser checks: homepage leads with Business US$299/month; pricing Basic US$50 and Standard US$199 Subscribe buttons are disabled, while enabled Business Subscribe points to /checkout?country=US. Discovery/demo calls can proceed; do not promise immediate Basic self-service subscription or route Basic buyers through Business checkout. Contact and setup-call availability render; no appointment submitted or notification delivery tested. Public design examples are demos, not customer evidence.

Completed independent readiness work: four isolated real-controller refund authorisation tests added (customer/staff denied, cross-tenant denied, owner ID accepted independently of billing email). All78 focused checks passed. CMS and Smart production builds passed with explicit public origins and bundle-size warnings. No product source changes, provider refund/charge, client contact, push/deployment or production activation this turn. Existing funded full-refund gate remains pending, not rechecked. See CLIENT_CALL_READINESS_2026-12-09.md for current checklist, call runbook and intake guidance. Existing CRM reused.

## 2026-12-09 Daily FIFO refund queue implemented and sandbox accepted

Owner approves once; local sandbox tenant refunds now use a durable queue. Waiting approvals automatically retry daily using only the bound merchant/currency available balance, oldest approved_at then UUID first. Whole refunds only; no skipping an unfunded head and no cross-business/currency funding. Server-only tables tenant_refund_requests/groups/events and service-only SECURITY INVOKER RPCs applied to verified server projectacxepovfklgthxmteqxr (same configured API project). This is an additive shared schema change, not production activation. Browser table reads/writes and anonymous RPC execution denied; RLS enabled. Security advisor's no-policy INFO is intentional for server-only tables. Unrelated existing advisor warnings were not changed.

Daily cadence is durable next_run_at per merchant/currency/environment,24hours after each run. Existing tenant worker wakes every60seconds and claims due groups with a5minute database lease; transitions renew/fence the lease, and claims prevent replicas or manual actions from double spending. Batches page50until drained or funds/review block, then release. Restart does not reset schedule. Queue flag WHOP_TENANT_REFUND_QUEUE_ENABLED defaultsfalse; local ignored sandbox.env explicitlytrue. Production deploy mapping defaultsfalse; no live secret/flag changed, no push/deploy. Both queue flag AND tenant reconciler worker must run for processing. Local API operational jobs remainoff, owner SMSoff. API session53015, receiver53622, CMS67605, Smart4685, existing restricted tunnel96792.

Durable approval key prevents replay creating another request; one active refund per payment. Exact approved cumulative target, original payment, approval actor/time, attempts and state events retained. A new provider attempt is permitted only before first dispatch or after definite balance refusal and fresh readback. Unknown/submitting/processing outcome never triggers another POST; reads reconcile, ambiguity becomes needs_review and blocks younger refunds. Existing webhook, payment-level fence and provider readback reused. No reliance on provider key retention beyond24hours; API pin unchanged. Old legacy/Strict obligations are NOT automatically enrolled. Owner-only enqueue/status routes preserve tenant checks; all new tenant manual refunds join same queue when enabled. Booking status and money status remain separate.

Actual sandbox acceptance:
- Owner CMS approved USD1 against order2c9cf4bd-ac88-4c0e-ad13-1145b25ba3f7/paymentpay_sbbgGUMRrNw9B4/booking0136a81f-cfcd-47e9-a2b1-0c770f3de5b0. Request946e06fe-2952-43c8-9bc4-b2bae76fb85f queued, then existing background worker automatically submitted once (no second click or forced run). Attemptc3ee6ccf-ab8e-497e-944e-0166e8601a3f succeeded. Whop partially_refunded/refundedUSD1. Signed refund.created msg_sQlcW0ogJtHZb0OT4HPMolkB, resourcerf_3IfaUXslyqKtEeN, done first attempt/noerror. Replaying approval key returned same succeeded request. Available balance6.63, pending263.98.
- Owner CMS recorded business cancellation of Dec11 10AM booking448dc109-90c6-4047-89ed-8d56b0560213/order69891f28-608b-47ea-8856-f7215fbb383f/paymentpay_u0n4u64e5t1XhA: fullUSD40due,0retained. Explicit Approve and queue USD40 clicked once. Request00da7c05-c7fe-463c-ad10-5ec5287adaa4 remains waiting_for_funds, attempt_idnull, original payment refunded0. Sandbox-only forced next-day pass verified low funds without provider submission; immediate normal second pass claimedfalse. Approval is preserved for future automatic daily settlement checks. Worker must remain running for that to occur; no claim that tomorrow's real funded full refund has already completed.
- CMS reopened booking showed waiting status, approval date, disabled duplicate approval, and daily-queue explanation. Generic approval now says Approve refund and distinguishes queued from issued success; status refreshes every30seconds. Main CMS Reports1–11December browser verifiedUSD289/eight paid transactions, affected9AMrowUSD39; waiting10AMfullrefund stillUSD40. Queued amounts do not reduce revenue prematurely.

Validation:74focusedtests pass, including FIFO head blocking, zero-to-funded retry, concurrency, crash/timeout/unknown outcome, external refund readback, environment gates and multi-page draining. CMS and full platform workspace typechecks passed. Real database transaction asserts exclusive claim and daily schedule; tests rolled back. Initial server-only schema permissions checked live. No new customer charge. Only USD1 additional sandbox refund; originalUSD30partial acceptance retained. Full monetaryUSD40 success still awaits available funds.

Remaining production gate: review/release implementation and schema, dedicated live tenant config/webhook/worker monitoring, explicit queue/reconciler activation and authorised deployed verification. No production activation. Operational enhancements such as proactive overdue reminders/customer completion outbox and a dedicated manual exception-resolution screen remain separate; current needs_review status blocks unsafe retries and is visible to owner. Provider refund notifications are not replaced.

## 2026-12-09 Daily refund queue researched and proposed

Peter requested explanation, external research and proposal before implementation. Reviewed actual refund/reconciler/cancellation code and official Whop, Stripe, Adyen and AWS docs. Recommend durable owner-approved exact-amount queue, daily per-merchant/currency/environment FIFO allocation of whole refunds, durable worker claims/leases and attempt history, existing preflight and webhook reconciliation, notifications/overdue visibility. Whop current docs state24-hour idempotency retention/cached4xx; existing API pin2026-10-15-1 must be verified before enabling retries. Unknown outcomes must never be blindly retried after expiry. No code, financial operation, scheduled automation or production activation changed in this research turn. Full design and sources appended to docs/research/APPOINTMENT_REFUND_POLICIES_2026-12-08.md. Await decision on proposed build.

## 2026-12-09 Refund available-funds guard and timing implemented

Inspected refund adapter/worker: settlement does NOT automatically dispatch an unpaid refund obligation. Owners must initiate it again after funding. Processing/unknown requests are reconciled through provider reads without a new refund POST; explicit insufficient-balance rejection requires new owner request.

Implemented preflight in tenant refunds using validated bound merchant's matching-currency breakdown.available. Excludes pending, total and converted funds; malformed/missing/ambiguous balance fails503, insufficient returns409 before a processing request is claimed or money dispatched. Existing provider not_enough_balance handling, request history and unknown-outcome fences preserved. Actual sandbox read-backed preflight for first new USD40 booking refused on USD7.63available, no request created; refund POST explicitly disabled in this verification harness. No new money action.

Shared customer copy now targets eligible refunds within3business days of request with settlement-delay/contact language and separate bank-credit timing; not a72-hour guarantee or automatic schedule. Generated checkout/FAQ and owner CMS panel updated. Four existing member account cancellation prompts updated. Cancellation emails for agreed online-payment bookings now include same server timing text in plain text and HTML; rendered locally, not sent. CMS saved FAQ browser verified. Paid snapshots/preset percentages unchanged.

65focusedtests passed including available-only/invalidcurrency/malformedbalance/exactfunds/manualretry guards and receiver isolation. Initial receiver test required sandbox escalation for loopback binding; rerun all65passed. CMS and full platform workspace typechecks passed. API restarted safely with all operational jobs and owner SMS disabled, now session8908. No productionchange, push/deploy.

Remaining gaps documented in APPOINTMENT_REFUND_POLICY.md: no aged refund reminder/deadline tracking; no automatic dispatch after settlement; full refund pending funds; owner/customer role separation not independently tested; processor expenses and concurrent balance changes remain relevant. Keep live activation/release gates unchanged.

## 2026-12-09 Three new USD40 payments accepted; full refund waits for settlement

Peter requested refreshing the existing checkout before further handoff. Reloaded same unpaid order; re-entered billing and reviewed USD40/tax0. Direct nested iframe fill still failed, but keyboard navigation from policy checkbox (Shift+Tab to CVC, expiry, then number) succeeded. Completed all three public4242 sandbox payments autonomously, once each, through real customer UI. Moderate policy agreed and SMS unchecked, test inbox eenglishwithpeter@gmail.com. No custom card API or hosted checkout fallback.

All three booked Dec11 New York, confirmed/paid in site_bookings and orders paid:
- 09:00: order `2c9cf4bd-ac88-4c0e-ad13-1145b25ba3f7`, payment `pay_sbbgGUMRrNw9B4`, booking `0136a81f-cfcd-47e9-a2b1-0c770f3de5b0`.
- 10:00: order `69891f28-608b-47ea-8856-f7215fbb383f`, payment `pay_u0n4u64e5t1XhA`, booking `448dc109-90c6-4047-89ed-8d56b0560213`.
- 11:00: order `3fecbf40-06f5-4e58-9139-62551bbef3e6`, payment `pay_W7gfBnoZDTrSlj`, booking `95d92637-64ed-4f6a-b38d-2f7a114ac63d`.

Each provider paid/succeeded USD40/refunded0. New net proceeds USD112.89 are PENDING dated11December, not available. Fresh merchant balance USD7.63available/USD263.98pending: USD151.09dated10December plus USD112.89dated11December. Full USD40 refund still cannot be funded now. No full-refund request submitted, no new cancellation decision or waiver, no top-up. Resume one new booking's full refund after actual available balance reaches USD40; preserve all existing refund history and do not auto-retry prior rejected legacy request.

Browser confirmed each booking. Main CMS Reports custom1–11December verified USD290 online/eight paid transactions: earlier USD170 after partialrefund plus three USD40 rows. Defaults ending9December exclude these future appointment dates by design. Signed payment deliveries for first/second done attempts1/noerror; latest third delivery `msg_ViOpMchpE87ltQyzW9hOwLUh` received pending attempts0 on final read, so its inbox completion is not yet claimed. Bookings already confirmed through existing reconciliation. Owner and guest billing email both use requested test inbox; merchant routing uses dedicated child biz_Rz3wbz8D799ZlJ, not billing email. Separate customer identity acceptance is not established by this same-email test.

No application change, production activation, commit/push/deploy or extra payment beyond requested three. Existing partial-refund acceptance remains passed. Browser2 report and4 third confirmation retained.

## 2026-12-09 Three-payment full-refund test started; card entry blocked

Peter authorised three new USD40 sandbox bookings, then a full refund of one. Fresh child merchant balance remains USD7.63 available / USD151.09 pending dated10December. New payments may also remain pending; three paid bookings do not establish immediately available refund funds. Created first checkout through actual customer booking UI: order `2c9cf4bd-ac88-4c0e-ad13-1145b25ba3f7`, Dec11 09:00 New York, Men's haircut USD40/tax0, Moderate accepted, notes Full refund acceptance booking 1 of 3. Test email eenglishwithpeter@gmail.com and SMS unchecked. Billing reviewed. No Submit Payment click or successful new charge yet. Browser4 retained on custom checkout with provider card fields. Browser tool cannot focus nested Basis Theory fields: semantic fill reports target token mismatch, native AX/coordinate input reports fractional iframe coordinates, pressSequentially loses focus. Temporary viewport test did not resolve and was reset. Native Codex app access was refused and not used. Manual card entry needed (public sandbox4242,12/30,123), then resume this order before creating remaining two bookings. Do not duplicate or claim three payments/full refund completed. Keep existing partial-refund acceptance intact. No production/code change or top-up work.

## 2026-12-09 Moderate sandbox refund passed

Executed exactly one USD30 refund through the owner CMS cancellation panel for booking `70f5b222-c6e2-4c6d-a7c2-ebb2fd5071cd`, order `7af1a645-de72-41ae-b213-2b6fc31ea22e`, payment `pay_fAAuOqX95HDKpn`. Waiver remained off. Provider readback paid/partially_refunded, refunded USD30; persisted request `06fff5d5-a111-4dec-be12-d2fdc4fd2763` succeeded. Actual signed refund.created delivery `msg_IwT4VoRtXYBDqxQE6hUmQB2t`, resource `rf_DxsCSQ2Bhk41CVO`, completed first attempt without error at 08:09:08 UTC. Booking remains canceled/payment paid with refunded_total_cents=3000 and its original Moderate decision/snapshot unchanged. Browser panel shows USD0 further due and USD10 retained, with no Issue refund button. Main CMS Reports for 1–9 December browser verified USD170 online across five payments, including this transaction reduced from USD40 to USD10 and all four others USD40.

Merchant available balance moved USD37.63 to USD7.63, exactly USD30; pending remains USD151.09, settlement dated10December. Payment amount_after_fees remains USD37.63 on the original USD40 charge: original processing expense USD2.37. No additional refund fee appeared in the observed balance debit. Thus this booking retains USD10 gross / USD7.63 after original processing expense; this is a sandbox observation, not a universal fee quote. Full refunds and Strict USD20 monetary refund remain untested and unfunded by the current USD7.63 available. No second refund, top-up, production activation, commit, push or deployment.

After Peter explicitly confirmed tunnel restoration, restored official cloudflared and updated only existing dedicated sandbox hook `hook_OiTFLQc2DEQ0Q` to the temporary restricted receiver. Public health200, unrelated refund route404, unsigned webhook401; secret, event set and API pin preserved. Current URL is in ignored WHOP_TENANT_WEBHOOK_URL. Tunnel session96792 remains running with receiver32629, API77711, CMS67605, Smart4685. Operational jobs and owner SMS remain off. No Whop dashboard login was needed. Existing 62 focused checks/typecheck/build evidence retained; no application code changed. Production credentials/webhook/origins, explicit release and deployed verification remain separate gates. Parent review/camera remains separate. Before stopping this temporary setup, disable only its dedicated hook, then stop tunnel/receiver.

## 2026-12-09 Development services restarted; refund balance refreshed

No existing listeners on4059/4057/5180/5185. Restarted API4059 session77711 with BACKGROUND_JOBS_ENABLED=false, WHOP_WEBHOOK_QUEUE_ENABLED=false, WHOP_TENANT_RECONCILER_ENABLED=false, OWNER_SMS_ALERTS_ENABLED=false. Smart5185 session4685. Isolated receiver4057 session32629 with tenant reconciler enabled and owner SMS disabled. CMS5180 session67605. CMS initially failed because temporary /tmp/stemfra-local-tls certificate was deleted; restored a30-day localhost SAN certificate signed by the existing local mkcert CA, private key0600, without installing/changing trust settings. Existing ignored certificate paths preserved. CMS browser loaded authenticated Sandbox Review Barbershop dashboard at https://localhost:5180/; Smart-site navigation active. API/receiver/Smart health reads200. No old process killed, no code or production change.

Fresh sandbox merchantbiz_Rz3wbz8D799ZlJ balance read: USD37.63 available, USD151.09 pending settlement dated10December, USD188.72total. Funds now cover either ModerateUSD30 or StrictUSD20 obligation, not both; original legacy fullUSD40 remainsUSD2.37short. No refund submitted. Next recommended acceptance: restore/verify the temporary restricted public webhook tunnel (none restarted this turn), execute one eligible policy refund, reconcile provider/event/booking/report/fees. Original full-refund acceptance still needs sufficient available funds. Do not treat pending balance as available or restart top-up research. Existing policy/3DS/recovery/decline acceptance is retained. Production credentials/webhook/origins, explicit release approval and deployment verification remain separate.

## 2026-12-08 Checkout recovery and card decline passed

Completed the two requested actual Whop sandbox tests through the customer UI. No refund was submitted.

- Recovery: order `0cf1db74-ca94-41e1-b98d-0140392150d1`, payment `pay_Tzb8W3l0vJ4U0Z`, booking `fbed58fa-e52f-458c-87c7-fd913294dafb`, Dec9 10:00 New York. Server read observed processing at18:45:55.801UTC. Closed browser20 while it displayed Checking your payment, before customer confirmation. With the checkout still closed, read-only checks found paid/succeeded USD40 and booking confirmed/paid. Confirmation recorded18:46:00.718UTC, orderpaid18:46:01.05UTC; signed event `msg_BMxbT4nUr29mpkPzrTVGWmql` done first attempt at18:46:07.343UTC. No manual engine.status/sweep invocation or second submission. Provider list has exactly one payment matching this order. This establishes checkout departure/recovery; no claim that the browser never dispatched its initial status request before closure.
- Decline: official public sandbox card4000000000000002. Order `5e82914a-19c2-4b8b-b066-5a2927d55e84`, payment `pay_YIRC2Yi2C51M5b`, booking `1663266b-ced8-4bf4-b991-560b3fff7899`, Dec9 11:00 New York. Provider open/failed; orderfailed; bookingcancelled/paymentfailed; confirmation_sent_atnull. Customer UI explicitly says payment not completed, booking not confirmed, Start a new booking. Exactly one payment matched this order. Signed payment.failed event `msg_4FExt69GKRr3pwErrxlEzVD9` done on its first attempt with no error.
- CMS Reports custom rangeDec1–Dec9 browser verified USD200 online, five paid appointments/transactions. Declined payment excluded; no refund deducted. Default month-to-today endsDec8 and correctly showsUSD120, because report date selection uses appointment dates. Native calendar advanced end date toDec9; no product change needed.

No application code changes, production configuration changes, push or deployment. Existing62focusedtest/workspace-typecheck/build acceptance retained; not rerun for this provider acceptance-only turn. Local owner SMS remains disabled and automated outreach remains unchanged. Browser20 closed intentionally; browser21 decline recovery screen and11 USD200 report retained.

Remaining launch payment gate: actual refund success when funds are available, including refund event/fees/booking/report readback. Keep legacy originalUSD40 refund separate from ModerateUSD30/StrictUSD20 obligations. Live tenant credentials, live webhook/origins, feature enablement and authorised deployment verification remain separate from sandbox acceptance. Parent review/camera remain provider-controlled. Discovery/demo calls can proceed within the verified scope.

## 2026-12-08 Issuer authentication and return accepted

Peter completed the official simulator password and supplied the website confirmation. Read-only provider verification: replacement order `b4f1ccde-26ad-498d-9a6a-62a6448574a9` paid; payment `pay_wgYUUR8bMYZdwy` paid/succeeded USD40 on sandbox merchant `biz_Rz3wbz8D799ZlJ`, refunded0. Booking `c15dea62-90bf-4b0b-bac0-f10777a10c71` confirmed, Dec9 09:00 New York. Actual signed payment.succeeded delivery `msg_WdNaw9pbdKdWxEELIx6Ov2ex` done on first attempt with no error. This completes the actual issuer challenge, return and confirmed booking acceptance. Prior timeout remains failed/unpaid and must not be retried. Four actual successful USD40 appointment payments now exist, USD160 gross; report display not refreshed in this verification turn. No new payment/refund submitted, code change, push or deployment.

Remaining: actual closed-checkout recovery and provider decline acceptance, monetary refund once available funds permit, production credentials/webhook configuration and authorised release. Parent review/camera remain separate provider steps. Manual client discovery/demo readiness is documented in serverdocs/CLIENT_CALL_READINESS_2026-12-09.md. Do not label local sandbox acceptance as production payment activation.

## 2026-12-08 Client-call readiness and independent payment acceptance

Created serverdocs/CLIENT_CALL_READINESS_2026-12-09.md with verified demo scope, concise call introduction, next-step checklist and exact payment/release dependencies. Existing acquisition implementation remains DONE per Peter's prior decision; no duplicate outreach system, new campaign, call/email, automatic switch or production release. Public HTTP reads: websites.stemfra.com200/title Branded Websites with Online Booking | Stemfra; cms.stemfra.com200; api.stemfra.com/health200. These are reachability checks, not a production purchase. Dated Basic purchase/CMS save-reopen acceptance retained without another website subscription payment.

Actual tenant signed-event acceptance now verified: Moderate pay_fAAuOqX95HDKpn delivery msg_VdhYILcBuq2WWSkiqLGcvfJa and Strict pay_JxiImVXeKZLq5K delivery msg_zqBI3j0wSqqh1x4W51BpxKyA both payment.succeeded/done/attempts1 in tenant sandbox inbox, no error. Synthetic placeholder remains review and does not count. Re-ran62focusedserverchecks, all passed. CMS and Smart production builds passed with public release origins supplied explicitly; local localhost values correctly refused by production build validation. CMS marketplace origin blank because separate marketplace launch remains gated. Existing bundle-size warnings only. Full workspace typecheck already passed preceding turn.

Prepared missing live tenant environment mappings in server.github/workflows/deploy.yml: dedicated live key/account/CMS origin/return origins/site domain/webhook secret and reconciler flag. Payments, checkout and reconciler defaultfalse; sandboxfalse; preview allowlist empty. No secrets entered or remote configuration changed. YAML parsed with Ruby standard YAML; disabled-config check returnsnull without credentials; diffcheckpassed. Missing Node/Python YAML modules were not installed. No push/deploy.

Independent bank challenge started through real customer UI using official Whop sandbox5385308360135181 fixture, expiry12/34,CVC123,USD40tax0. Order8d421d81-fec3-4192-a87a-6949ec0c514c, booking8cf2e145-794e-4da5-9ef9-56575bc90a49, paymentpay_qqpYrNu9eeiXGe; provider readback open/incomplete, requires_actiontrue. Actual issuer simulator rendered. Automation cannot safely focus deeply nested fractionaliframe password input; both semantic/native attempts failed. User needs enter official public test password Checkout1! then Continue. Browser20 retained atchallenge. Do not create another attempt or claim3DSsuccess. After user completes, verify outcome and independent checkout-departure recovery, ideally leave checkout before customer confirmation; no refund required. Actual closed-checkout provider acceptance and decline remain open (isolated checks passed). Actual refund remains pendingavailablefunds. Parentverification/camera and authorisedproductionrelease separate. Manual client discovery/demo calls can proceed within verified scope; do not promise online payments activated before remaining gates.

## 2026-12-08 Both actual policy cancellation flows accepted

Strict payment `pay_JxiImVXeKZLq5K` provider-readback paid/succeeded USD40, refunded0, child `biz_Rz3wbz8D799ZlJ`. Order `e38f6f6f-9b8a-467a-942c-a5085504d9c7`, booking `b3801ba9-600e-4354-9e41-504a61aaba36`, Dec8 15:00 New York. Browser website confirmed booked; CMS confirmed/paid. Customer cancellation preview USD20 due/USD20 retained, then saved through Confirm cancellation. CMS readback cancelled/stillpaid with Issue USD20 refund left untouched. Reports browser verified USD120 online, three USD40 transactions including original Dec7 and Moderate, no monetary refunds sent. Moderate actual case already accepted USD30due/USD10retained. Actual refund execution remains pending funds. Saved site policy restored Moderate and read back; Strict checkout retained its own agreed snapshot after settings change.

Peter explicitly authorised agent sandbox Submit clicks to avoid delays. Agent submitted only fresh sandbox/public-test-card payment after verifying old attempt expired/unpaid. Old replacement `ee9d5379-9e00-453e-b810-c77c75fc5a04` expired, payment_idnull; user click correctly refused before charge. Found UI recovery gap: pre-token409 left Submit available with inline hold-expiry error. Shared TenantCardCheckout now retains HTTP status and invokes existing status recovery on409, exposing Check payment/Start a new booking when expired; no sandbox-specific UI. Reloaded old checkout visibly offered expired recovery. Exact post409 catch branch not separately forced in browser; Smart typecheck passed and seven isolated policy flow tests passed again. Full platform workspace typecheck passed after the expiry recovery change; both repository diff checks passed. No provider refund, top-up, production change, commit or push. Browser11 reports and20 successful confirmation retained. Owner SMS remains disabled on both local payment services.

Next payment gate: when funds are available, perform explicitly authorised monetary refund and verify provider/refund history/booking/report reconciliation. Do not mark obligations refunded prematurely. Original legacy USD40 full-refund test remains separate from new USD30/USD20 policy obligations. Remaining signed-event/closed-browser recovery/issuer-challenge acceptance and production release gates remain; tomorrow's client calls should demonstrate verified features without promising payments/refunds already production-ready.

## 2026-12-08 Strict replacement checkout ready; target 9 December

Old Strict order `80a88e95-6823-445f-ab86-415bfd2b9c88` confirmed expired with no payment ID; total review correctly refused the expired hold. Created replacement through actual Smart customer booking flow for Dec8 14:00 New York, USD40, notes identifying Strict acceptance. New order `ee9d5379-9e00-453e-b810-c77c75fc5a04`, browser20. Strict terms agreed following Peter's instruction to complete; total USD40/tax0 reviewed; public sandbox4242 card entered, expiry12/30. Submit Payment enabled and left for Peter. No charge submitted by agent. Restored saved CMS policy to Moderate after Strict checkout snapshot created; button readback confirms Moderate. Next: Peter submits, then reconcile payment, record Customer cancellation (USD20 expected due), verify booking/report. Actual refunds still pending funds. Do not retry the expired order.

Peter wants to round up by tomorrow, 9 December, and start calling clients. Continue independent local acceptance and document exact provider/release gates. Client demonstrations and outreach preparation can proceed using verified features. Do not promise production online-payment/refund readiness until monetary refund, applicable webhook/recovery/challenge checks, production configuration and authorised release verification are accepted. Parent review/individual camera are separate provider steps and not a guarantee for tomorrow. No outreach, push or deployment authorised/performed by this target-date statement alone.

## 2026-12-08 Moderate paid cancellation accepted; Strict browser test pending

Whop readback confirms the new Moderate USD40 payment `pay_fAAuOqX95HDKpn` succeeded for sandbox merchant `biz_Rz3wbz8D799ZlJ`, refunded USD0. Order `7af1a645-de72-41ae-b213-2b6fc31ea22e`, booking `70f5b222-c6e2-4c6d-a7c2-ebb2fd5071cd`; agreement saved. Peter submitted the payment and supplied the website confirmation. CMS showed confirmed/paid at Dec8 noon New York. Recorded Customer cancellation through the actual CMS preview/confirm flow: cancelled, still paid USD40, refund due USD30, retained USD10. Did not select Issue refund. Reports after cancellation show USD80 online, two paid appointments/transactions (including the original Dec7 USD40), with no premature refund deduction. Reports do not have a separate refund-due metric; obligation is in booking detail.

Smart/barber customers request changes/cancellation by replying to their confirmation email; the business records Customer cancellation in CMS. There is no guest self-service cancellation page to claim tested. Four membership templates have separate authenticated account cancellation. Seven new isolated integration tests in `tests/appointment-refund-flow.test.js` passed: both presets, customer ownership, timely/late/no-show, business cancellation, frozen policy and report accounting. These use provider/database doubles and are not additional actual provider payments/refunds.

Strict checkout `80a88e95-6823-445f-ab86-415bfd2b9c88`, booking `273dec1d-65f5-4d23-a860-af2abeac4c95`, Dec8 13:30 New York, tab20 still awaiting customer policy agreement and Review payment total; no Strict payment acceptance yet. Saved business setting restored Moderate, while checkout snapshots retain their original preset. Next: user accepts Strict policy, review total, enter public sandbox card and user submits; reconcile before recording cancellation (expected USD20 due), then verify booking/report. Check expiry/unpaid state before any retry. Actual monetary refunds remain pending funds, per Peter. No top-up investigation, production release, commit or push.

Local API4059 session22557 and isolated receiver4057 session42060 restarted with `OWNER_SMS_ALERTS_ENABLED=false`; API operational jobs and tenant worker disabled, receiver tenant reconciler enabled. Old processes verified by port/cwd before termination. Tunnel23817, CMS19639 and Smart29755 retained. Browser11 reports verified USD80;20 Strict checkout retained. Earlier session IDs below are historical.

## 2026-12-08 Cancellation policy milestone

Local Moderate(default)/Strict CMS settings and FAQ save/reopen accepted on sandbox site.55focusedtests and workspace typechecks passed. Policy snapshot/consent, owner waiver and business-cancellation100%refund rules implemented. Provider refund, new paid-booking browser journey and existing webhook/recovery/challenge gates remain open; this is not production release approval. Top-up investigation stopped per Peter. [Policy reference](APPOINTMENT_REFUND_POLICY.md).

## 2026-12-03 Full active checkout reference audit

Traced stemfra_client's complete active payment route through wallets, billing, provider card fields, confirmation, email verification, account setup and CMS login/setup. Verified identical entry, billing/address/country controls, CSS, assets, wallet functions, provider action helper, verification/account function and SDK versions. Restored the original confirmation layout and Check again control, removing the extra recovery panel. Necessary plan/origin and observed quote/retry fixes remain. Live browser inspection showed BOTH Apple Pay and Google Pay on the parent checkout and on websites.stemfra.com. Earlier placeholder-only explanation was incomplete; the local sandbox differs in eligibility. No production form/payment submitted. Three-tier source remains local. Latest Websites build/prerender passed. Audit: CHECKOUT_REFERENCE_AUDIT_2026-12-03.md.

## 2026-12-03 Retry key correction before Basic payment acceptance

Peter's second Submit was rejected by Whop HTTP400 idempotency_key_mismatch: the previous expiry recovery had reused a purchase-wide key with a new quote. The sandbox ledger again returned zero payments for purchase 3bfc1932-da6e-4991-9049-ea1e7767d99c; no payment ID or paid snapshot existed. Corrected locally: generate and persist an attempt UUID when claiming a fresh attempt, use it in the provider idempotency key, and reuse that exact key for uncertain retries. Legacy uncertain attempts retain their original key. A mismatch never automatically releases a payment fence. After the read-only zero-payment verification, the specifically rejected legacy attempt was released for another reviewed submission. Eighteen focused tests pass, including key stability, distinct fresh attempts and conservative legacy handling. CMS activation still awaits confirmed payment; do not mark the purchase paid or submit a payment through a script.

## 2026-12-03 Submitted Basic attempt rejected because its quote expired

Peter submitted purchase 3bfc1932-da6e-4991-9049-ea1e7767d99c. The API received Whop HTTP400 quote_expired. Read-only sandbox ledger verification found zero payments for that purchase, and the purchase had no saved payment ID or paid snapshot. CMS activation cannot proceed without a confirmed payment.

Fixed locally: a definitive quote_expired response releases only its matching unpaid attempt; network/unknown outcomes retain the payment fence. Status exposes a review-total recovery action. Card Submit now refreshes its quote immediately and stops if the displayed total/tax changes. Recovered the same purchase and refilled the public test card; Submit Payment is enabled. No new purchase or payment was submitted by the agent. Peter must perform the final payment click, then continue receipt and CMS activation checks. Sixteen focused tests and the Websites production build/prerender passed. Original stemfra_client was not changed; its wallet availability logic is retained in Websites.

## 2026-12-03 Websites checkout separation and appointment-first Basic

Local implementation now separates Basic US$50, Standard US$199 and Business US$299 in the custom checkout, provisioning, billing reconciliation/recovery and AI entitlements. CMS signup links use the Websites origin; CRM-derived claim/pricing links are generated by the API. Existing parent marketing source, subscriptions and release gates are preserved. Peter confirmed Basic launches first for barbershops, salons, massage and spas; class booking remains gated.

Hosted preparation completed: three hidden variants in each verified Whop environment; six inactive price rows; four inactive Smart templates and four separate unpublished test seeds; assigned-Smart-template rendering read policy; empty Smart Pages project; new Websites Apple Pay registration verified ready by Whop. No new application deployment or payment was made. Smart already lives in the platform workspace. Its local deployment workflow and API/Worker routing updates remain unshipped; the currently deployed tenant Worker lacks Smart routing. The stemfra-admin token returned 404 for the peterspace/stemfra-platform API, so workflow Secrets access is unverified.

54 focused tests and three isolated tier reconciliation tests passed. Websites build/prerender, CMS typecheck/build, Smart build and Worker typecheck passed. Standard US$199 and Basic US$50 sandbox card fields were browser-verified; Smart preview and booking entry rendered. Basic checkout is pending, with no card submission. Finish that same sandbox payment by manual browser action, then verify CMS activation, save/reopen, booking and entitlements before rollout. Detailed records, environment keys and remaining gates: [checkout separation](WEBSITES_CHECKOUT_SEPARATION_2026-12-03.md).

## 2026-11-21 Marketplace handoff and Branded card test

Marketplace claim and new-business checkout passed isolated tests. Browser acceptance reached the US$20 cart. Full payment, email, authenticated CMS setup and publication remain pending a dedicated sandbox plan and Smart seed. Hosted marketplace database changes remain on hold.

Peter requested one US$5 real-card payment through Branded website checkout. The previously recorded hidden Whop plan renews every 30 days. The custom checkout supports a private offer, but the local server environment has neither the private plan binding nor its access token. Live offer, amount due including tax, renewal handling and payment receipt remain unverified.

## 2026-11-09: Billing acceptance status

Use the [current billing checklist](ROADMAP.md#2026-11-09-managed-website-billing-checks) for completed Managed Websites sandbox checks. Both custom embedded flows passed in sandbox. Marketing and CMS have separate production switches for the embedded custom UI, with the previous hosted path as a fallback. The [checkout status](WHOP_ELEMENTS_CHECKOUT.md#managed-website-checkout-status) records what is needed before a real-card test. Issuer challenge, failed renewal, expiry, and refund acceptance are separate. Stemfra AI local implementation and sandbox acceptance have their own [runbook](../../stemfra_ai/docs/MANAGED_WEBSITE_BILLING_PARITY.md).

## 2026-11-05: Marketplace booking boundary

Marketplace customers book online and pay the business directly at the appointment. The marketplace does not collect card details, take deposits or process appointment payments on behalf of tenants. Tenant online checkout settings are excluded from marketplace profiles, and the shared booking form submits a reservation only. Package and gift purchase prompts are hidden on marketplace profiles. Business software subscriptions and standalone website settings are unchanged. Hosted reservation and notification acceptance is still required before release.

## 2026-11-05: Marketplace local review milestone

Local marketplace implementation is ready for Peter's review on localhost5186 with temporary Stemfra identity. Public API and staff/owner controls are implemented behind MARKETPLACE_ENABLED=false; migration tested in isolation, not applied to the shared database. No public listings, new prices or launch activation. Follow [implementation runbook](MARKETPLACE_IMPLEMENTATION_2026-11.md) for migration, eligible inventory, branded auth, owner/booking/email/mobile and hosted acceptance gates. Existing managed website and separate AI releases are unaffected.

## 2026-11-04: Future marketplace launch dependency

Follow the [beauty/wellness marketplace plan](BEAUTY_WELLNESS_MARKETPLACE_PLAN_2026-11.md) for the new brand, shared branded CMS, directory sourcing/claims and seven delivery gates. This is a future planning arc, not launch authorization. Existing CRM leads must not be bulk-published; provenance and pilot approval precede directory release. Existing managed-website and separate AI release gates remain in force.

## 2026-11-04: Proposed website tiers are planning only

See [website service tiers](WEBSITE_SERVICE_TIERS_2026-11.md) for the agreed four-offer direction and maintenance-only managed scope. Package definitions, transition rules and costs must be resolved before implementation. No launch, live pricing or provider switch changes are authorized by this discussion.

## 2026-11-04: Acquisition complete; CRM alignment reconciled against source

**Customer-acquisition implementation: DONE.** Peter confirmed all needed implementation is complete. This closes the implementation bucket, including the demo/VSL and acquisition funnel work; it is not a claim of real customer acquisition, campaign activation, new message/call delivery or first-cohort results. Read-only code review confirms the existing claim-email path, outreach sequencer, Claim routes, lead coverage/funnel reporting and signup conversion binding. Do not reopen these as unbuilt work based on older launch rows.

**Core CRM commercial and website-billing alignment: IMPLEMENTED.** Fresh source inspection confirms product selection and subscription forecasts, actual provider-aware website subscriptions, test/environment separation, currency-safe revenue summaries, regional catalogue administration, Whop event/review/retry UI and existing custom-project quote/milestone/invoice views. Frontend Billing, RevenueWidget and OfferEditor/catalogue changes are present in the local working tree but absent from the CRM's current HEAD; implementation completion must not be described as a verified CRM production deployment. No new application code or operational actions were needed for this status correction.

The September P44 recipe/build-fee/single-ledger proposal is historical, not the current implementation checklist. Current AI credits/subscriptions remain owned by the independent AI backend. Product-specific script/template filtering and the optional cross-product CRM workspace/intake bridge are not confirmed complete by this CRM review; reconcile them with the parallel AI session before calling them missing requirements or building replacements. AI production release, first real production payment and first-cohort measurement remain separate.

## 2026-11-04: Customer footer identity follow-up

Commit4b06592 removes starter business identity from new customer footer defaults and repairs still-inherited values on Finish, preserving design and owner edits. Existing paid test repaired and browser/database verified;20 focused tests pass. No new payment, site, publishing or AI change. See [current website journey](../../docs/user-journeys/managed-website-purchase-to-setup.md) and root handoff for deployment status.

## 2026-11-04: Managed website signup release and hosted acceptance

Production payment-first website signup deployed and explicitly enabled by Peter; activation run41734352333 succeeded at e0b7b08, hosted config enabled=true. CMS245672e/marketingf16db72 deployed. Existing paid sandbox purchase completed hosted setup, database resume, owner recovery and active KES30,000 subscription checks without another payment. Sandbox existing delivery replay200/Active and durable idempotency verified. Older-purchase audit found no stranded paid record. Shared sign-in/password-reset style deployed. Full evidence/limits: [website journey](../../docs/user-journeys/managed-website-purchase-to-setup.md). This does not release AI, change Airwallex or certify a new production payment. Whole-menu/AI holds remain separate. Earlier dated pending statements are historical.

## 2026-11-04: Customer footer identity follow-up

Commit4b06592 removes starter business identity from new customer footer defaults and repairs still-inherited values on Finish, preserving design and owner edits. Existing paid test repaired and browser/database verified;20 focused tests pass. No new payment, site, publishing or AI change. See [current website journey](user-journeys/managed-website-purchase-to-setup.md) and root handoff for deployment status.

## 2026-11-04: Managed website signup release and hosted acceptance

Production payment-first website signup deployed and explicitly enabled by Peter; activation run41734352333 succeeded at e0b7b08, hosted config enabled=true. CMS245672e/marketingf16db72 deployed. Existing paid sandbox purchase completed hosted setup, database resume, owner recovery and active KES30,000 subscription checks without another payment. Sandbox existing delivery replay200/Active and durable idempotency verified. Older-purchase audit found no stranded paid record. Shared sign-in/password-reset style deployed. Full evidence/limits: [website journey](user-journeys/managed-website-purchase-to-setup.md). This does not release AI, change Airwallex or certify a new production payment. Whole-menu/AI holds remain separate. Earlier dated pending statements are historical.

## 2026-11-03: Managed website production billing activated

At Peter's explicit request, activated the tested configuration without repeating production payment tests. Set the five server Actions secrets WHOP_ENABLED_PROD, WHOP_WEBHOOK_QUEUE_ENABLED_PROD, WHOP_SAVED_CARD_ENABLED_PROD, WHOP_ACCESS_LIFECYCLE_ENABLED_PROD and WHOP_ACCESS_EMAILS_ENABLED_PROD to true. Existing main deployment run [41617152201](https://github.com/stemfra/stemfra-server/actions/runs/41617152201) succeeded at commit 522e00f89caea1332733f86e80b5a426d44f6f9b; public health returned HTTP 200. Read-only schema inspection confirmed the five required Whop RPC definitions exist; no migration or database mutation was run.

Production webhook hook_JtQVtNSnhJPQJ is now Active after saving and reloading its dashboard. Endpoint is https://api.stemfra.com/api/whop/webhook, dated API version 2026-10-15-1, all events selected, sub-account events off. Renewal reminders and duplicate invoice email remain disabled. AI remains held and Airwallex unchanged. No production charge, sample event, replay or email test was performed; first signed production delivery is unverified by request. This supersedes earlier paused-switch status, not the separate remaining marketing/CRM release review or local-only sign-in alert fix.

# Stemfra Launch Plan (phased, barbershop first)

> **2026-10-12 planning update:** the immediate work is the revised [ROADMAP P48 plan](ROADMAP.md#revised-plan-managed-websites-custom-software-and-ai-2026-10-12): $299 service scope/copy, additive local previews, journey reconciliation, billing, then gated validation/release. Historical commission-era launch steps below are evidence from their dates and must be reconciled in P48.4/P48.5 before reuse. No launch switches, outreach, payment activation or release holds changed today. ElevenLabs work remains on hold until Peter confirms.

_Created 2026-08-18 from Peter's launch plan. This is the ACTIVE launch arc. Phase 1
= barbershops (100-lead test run this week), then vertical by vertical. Status marks
are updated as items ship. Companion docs: ROADMAP.md (backlog), OUTREACH.md
(prospecting), VOICE_AGENT.md (Mark), STACY.md, GUIDED_TOURS.md, DOMAINS.md,
COMMISSION_MODEL.md. NOTHING is pushed to GitHub until Peter approves._

## Standing decisions (Peter, 2026-08-18)
- **Phased launch, barbershop first.** 100 barbershop leads = the test run.
- Airwallex `invoice.paid` webhook + tax-aware ledger: **suspended until approval**;
  NOT part of the launch (stays in ROADMAP). Does not affect the tested bank-transfer
  invoicing loop.
- Owner SMS alerts + the Front Desk live-verification items (member reschedule/cancel
  in a signed-in chat, multi-line slot card, human Shift+Enter/paste): **tested during
  the launch test**, not pre-built.
- Supabase auth-email SMTP + branded templates (Part A/B in SUPABASE_AUTH_EMAILS.md):
  **do AFTER the launch-plan tasks** in case something changes. Regenerated exports are
  current + em-dash-free (2026-08-18); still a Peter dashboard action.
- The **product demo video demos the TENANT'S WEBSITE**, not the CMS (the CMS is the
  tool they manage it with).

## The 10 launch tasks

| # | Task | Status | Notes / where it lives |
|---|---|---|---|
| 1 | **VSL/demo and customer-acquisition implementation** | ✅ DONE, Peter confirmed4November2026 | All needed acquisition implementation is complete per Peter. Source review confirms existing Claim/outreach/sequence/funnel infrastructure. No new campaign, call, email or independent media render was performed in this status pass; operation and real customer results remain separate. |
| 2 | **Prospecting sequence = max 3 contacts until decision** (1 email → 2 Mark call → 3 follow-up email; 1/week) | ✅ 2026-08-19 (deployed) | `crm_settings.leadgen_sequence` = touch 1 (day 0, branded Claim email via `send-outreach` mode `claim`) → Mark call +7 (read-gated) → Claim touch 2 +14 → stop; 21-day window. `lib/claimSend.js` (Gmail HTML + text + pixel + `List-Unsubscribe`), sequencer step kind `claim_email`. Verified: touch 1 sent to Peter's test lead; Claim page click registered in the CRM **Funnel** tab. **Measurement:** `marketing_events` (sent/open/click/engage/signup_start/signup_complete/unsubscribe) + `GET /api/leadgen/funnel` + CRM Funnel tab. Master switches stay OFF until launch (`leadgen_sequencer`, `leadgen_auto_send`, `leadgen_auto_call`). |
| 3 | **Update Stacy + all CMS routes** | ✅ DONE (code pushed + deployed 2026-08-18; Peter pasted S5) | `lib/cmsRoutes.js` reconciled with the CURRENT IA: Payments routes → in-nav `/billing/payments`; +labels/analytics/customers/reports/subscribers/promotions/schedule/billing*/support/whatsNew/giftContent/privacy; all 53 entries verified to resolve. `siteCompleteness` now deep-links address/phone→Location, headline→Hero. **NEW `CMS_GUIDE`** (37 owner-tasks → sidebar `where` + route) → Stacy's context as `cms_map` (Stacy-only; Front Desk never gets it) so she answers "where do I change X?" from real routes. CMS `StacyPanel` ROUTE_LABEL rewritten to the current IA wording (Website →/Account → Billing …). **Peter action:** paste `n8n-workflows/stacy-build-prompt-S5.js` into the Stacy Build Prompt node (adds the CMS-map guidance clause; replaces the stale "(Content, Services, Settings)" line). |
| 4 | **Re-walk the CMS tour** | ✅ 2026-08-18 (platform `d5e6f94`, deployed) | Main tour step 8 targeted a REMOVED anchor (bookings-calendar → bookings-grid, line kept); step 3 copy + voice updated for the Website group; Style tour top-to-bottom + a Buttons & labels step; SectionFrame `<id>-header` anchors; voice script no longer records the voiceless workflow tours. Walked live (main + Style). GUIDED_TOURS.md §5c. |
| 11 | **Tenant edge prerender (SEO / link previews / AI-KB crawl)** | ✅ LIVE 2026-08-18 (platform pushed `a3c7cac`+`792c0d9`; verified in prod: rourke-sloane 0 → 4,439 chars, hit on 2nd request, argyleandsons.click, umbra blog post, ellaris-spa 9.9k chars; browser hydration clean) | Found by the Stemfra AI session: tenant pages returned a 3 KB SPA shell with 0 visible chars (stemfra.com prerenders, tenants didn't). New shared Pages Function `functions/[[path]].ts`: per-host, per-request edge prerender (full head via the shared `resolveSiteHead` + semantic body: sections, priced menu, team, reviews, address/hours, blog), edge-cached 5 min, falls through to the shell on any failure; `_routes.json` in all 6 templates. Verified locally on the real data (rourke-sloane 0 → 4,612 chars). Verify after deploy: `curl -sA Mozilla -H 'accept: text/html' https://rourke-sloane.stemfra.com/ | grep -c '<p'` + `x-stemfra-prerender` header. Then tell the AI session to re-crawl. Follow-up: purge-on-publish (today = 5-min TTL). |
| 5 | **Legal pages: terms of use + booking policy, privacy, cookies** | ✅ code + data 2026-08-18 (NOT pushed; ⚠ deploy client + platform BEFORE server) · ⏳ Peter/counsel read-through | **Marketing pages** (Terms/Privacy/Fees/Refund → "Last updated: August 18, 2026"): fixed stale facts (Paddle → invoices/bank transfer, 4 → 6 verticals, no external booking/Square, receipt upload → auto-matched bank reference + "I have paid", "confirmed in writing" → self-serve); NEW Terms §4a Your Account, §4b Your Content and Your Customers' Data (owner = controller, Stemfra = processor, leaving/export), §4c AI Assistants; NEW Privacy §5a data we process for hosted businesses + the REAL subprocessor list (Cloudflare/Supabase/Cloudinary/Hostinger/Twilio/Resend/Google/OpenAI/Airwallex/Payoneer/Porkbun/Stripe) + honest cookies. **Tenant pages** (all 18 sites, 90 sections, live-verified): removed the public "This is template text…" line, dated August 2026, privacy now covers SMS reminders + Stemfra-as-processor + honest cookies, cookies page no longer claims analytics; the review reminder moved into the CMS legal editor. **Acceptance capture**: `legal_acceptances` table + `lib/legalDocs.js` registry; signup REQUIRES one tick (Terms+Privacy+Fees) on both forms; server stamps version/time/ip/UA (e2e verified, test account removed). Peter: read the four marketing pages once (they are drafts by me, not counsel; the DE LLC / arbitration / liability sections were left as they were). |
| 5b | **Google sign-up/sign-in for owners** | ✅ code 2026-08-19 (pushed) · ⏳ Peter: Supabase Auth → URL Configuration → add `https://cms.stemfra.com/**` and `http://localhost:5180/**` to Redirect URLs, then one real Google sign-up test | CMS login already had Continue with Google. Sign-UP: the wizard's account step offers Continue with Google → Supabase OAuth → returns to `/signup?…&oauth=1` signed in → "Signed in with Google as …" + consent → `POST /api/onboarding/signup-authenticated` (Bearer JWT = the owner; `onboardCustomer({existingAuthUser})` reuses the auth user, same terms/test/claim gates, host attached). Verified locally up to the Google redirect. |
| 6 | **CRM: record lead-gen city/state coverage** (state by state across the US; start = 100 barbershop leads) | ✅ code 2026-08-18 (server + ops, NOT pushed) · ⏳ Peter: n8n insert-node change | New `leadgen_runs` ledger written by `/api/leadgen/trigger` BEFORE n8n fires (the old activity_feed run log had silently never landed: 0 rows), `leads.leadgen_run_id` link, `GET /api/leadgen/coverage` + `POST/PATCH /runs`; CRM Lead Pipeline → **Coverage** tab (50 states + DC covered/uncovered, per-city table with runs/found/approved/contacted/won, recent runs, Log a run for manual sweeps). Verified live in the CRM preview. **Peter action:** add `leadgen_run_id = body.run_id` to the n8n Supabase insert node (server docs/LEADGEN.md) so per-run counts populate. |
| 7 | **Update Mark voice call** | ✅ code 2026-08-19 (pushed) · ⏳ Peter: one live test call | Knowledge (`lib/conciergeContext.js`, both the structured Concierge context and Mark's spoken brief): pay-at-the-business booking (no "card payments at booking via Stripe"), SMS + email alerts, the Claim page ("stemfra dot com slash claim … try the live sample site and claim it in a minute"). Outbound call context (`lib/leadgenCall.js buildLeadContext`): describes the "Claim your website" email that was sent (date, subject, opened or not) instead of the old AI draft, goal = get them to claim, and a new **`[ACTION:resend_claim]`** (voiceController) that resends touch 1 to the call's own lead on request (guarded: outbound lead calls only, never unsubscribed). Sequence step 2 (call, +7, read-gated) unchanged. **Peter:** call Mark once from your registered number to re-verify the identified-caller path (Marcus Argyle contact carries your number) and once as a prospect. |
| 8 | **Create a new barbershop END TO END via UI** (email → dedicated page → signup → onboarding → CMS → publish → domain) | ✅ REHEARSED IN PROD 2026-08-19 (test tenant kept for Peter's review) | Path exercised on the real stack with the test lead "Peter's Test Barbers": Claim email (touch 1) → `stemfra.com/claim/<uuid>` (countdown bar, live demo, offer) → CLAIM MY WEBSITE → `cms.stemfra.com/signup` prefilled (starter + name + business) → account + site `peter-s-test-barbers` provisioned (Classic NYC clone, 10 pages, legal ledger 3 rows, `is_test` auto-flag via @stemfra.com) → CMS dashboard → Publish checklist (required ✓, 3 recommended nudges) → **live** at `peter-s-test-barbers.stemfra.com` (edge prerender 4.4k chars) → Domain search (`peterstestbarbers.com` $15, alternates priced; NOT purchased). CRM Funnel row: clicked ● engaged ● signup ● signed up ● published ● converted. **Bugs found + fixed:** (1) public signup never attached the preview host (dead "View site" until publish) → attach at signup; (2) claim→lead linkage used an invalid `engagement_status` (CHECK) → lead never flipped won → fixed (`closed`) + error logged; (3) publish wrote no `site_activity` audit → added; (4) a syntax slip in the hotfix, caught + fixed within minutes. **Login for review:** peter+rehearsal@stemfra.com / Rehearsal-2026! (test tenant; purge with Clean up test data when done). |
| 9 | **Demo/test data isolated from real-user data** (leads, sites, payments, monitor, reports) | ✅ code 2026-08-18 (server + ops, NOT pushed) | ONE predicate `lib/testData.js` (`siteKind` = real / demo (`is_starter`) / test (`is_test`)) now used by the commission meter, auto-collect + membership-renewal sweepers, compliance/books rollups, admin site list + monitor. Test tenants: staff **Mark as test** (CRM Customer Sites kebab, `POST /api/admin/sites/:id/test-flag`) or automatic at signup for `TEST_EMAIL_DOMAINS` (stemfra.com, example.com). `leads.is_test` (backfilled 2) hidden from the pipeline by default (toggle). Kind badges + filter on Sites/Monitor. **Clean up test data**: `scripts/cleanup-test-data.js` (dry-run default, `--apply`) + `POST /api/admin/test-data/cleanup` + CRM button with preview→confirm; scope = test sites (+orphan owner), test leads, test legal records, smoke runs; never demo/real. Dry run today = hcltech + hcltech-2 (Peter's call to purge). Use a test-domain email for #8. |
| 10 | **Release-checklist advice** | ✅ | See below. |

## FINAL END-TO-END TEST — ✅ RUN 2026-08-20 (persona "Clean Cuts" / eenglishwithpeter@gmail.com)

Result per leg (details + the 10 bugs it caught: SESSION_HANDOFF 2026-08-20 block):
1 lead ✓ · 2 touch-1 email ✓ (opened; Promotions — content-driven, accepted) · 3 Claim page ✓ ·
4 signup ✓ email/password (Google = Peter later) · 5 Stacy ✓ (contact form card, headline draft,
Open-place rows) · 6 publish ✓ (gate now REQUIRES billing details + tenant-own name/address/
phone/email vs the clone source) · 7 domain ✓ cleancutsbarber.click $4 + $4 invoice + propagation
flow + ACTIVE w/ SSL · 8 email forwarding ✓ hello@ → inbox (arrived) · 9 booking ✓ emails
(brand fixed); SMS accepted by Twilio, carrier receipt pending · 10 Front Desk chat lead ✓ ·
11 Mark call — Peter, later · 12 commission dry run ✓ $36 GMV → $1.80 · 13 setup-call OOO
blocked ✓ (re-verify open after Aug 27) · 14 funnel dots ✓ · 15 cleanup PENDING (CRM Clean up
test data + Airwallex: VOID the $4 domain invoice and any pending Clean Cuts charges + let the
.click lapse).

Multi-site "+ New site" is HIDDEN in prod builds until ROADMAP P19 closes (billing per business,
fees stamp, is_test inheritance, theme pick). Sequencer sweeps every 5 min; domain activation
floor 10 min.

## FINAL END-TO-END TEST (before the first 100 leads) — agreed 2026-08-19

**Persona:** `englishwithpeter@gmail.com` (already on the server's TEST_EMAILS allowlist →
the tenant auto-flags `is_test`; purge later with Clean up test data), phone = Peter's
mobile (the one on the Marcus Argyle contact, so Mark's identified-caller path works),
business: a fictional NY barbershop. Peter drives the inbox/phone; Claude drives the CRM
and verifies every stage in the DB/Funnel. Team is out of office Aug 19–27 (CRM → Setup
Calls), so the "book a setup call" leg is verified as **blocked with notice**, then
re-verified open once the period is removed.

| # | Leg | How | Proof |
|---|---|---|---|
| 1 | Lead in the CRM | Lead Pipeline → Add Lead (business, first/last, email above, phone, state NY, vertical barber) or a real Fetch Leads run with a seeded row | lead exists, Coverage unaffected |
| 2 | Outreach email (touch 1) | Review Queue → Approve with "Send at the recipient's local time" ON (queued for 11:00 ET) or **Send now** | inbox: "{Business}, this website is for you"; Funnel: sent; open pixel → opened |
| 3 | Claim page | click CLAIM MY WEBSITE in the email | `stemfra.com/claim/<uuid>` loads with the name, countdown, live demo; Funnel: clicked |
| 4 | Signup | CLAIM MY WEBSITE → CMS signup prefilled → **Google sign-up** (Peter) and email/password (fallback) | account + site provisioned (`is_test`), legal ledger 3 rows, lead **won**, Funnel: signup start → signed up |
| 5 | Stacy onboarding | CMS dashboard → Stacy checklist: set name/brand, services, team, hours, address, hero copy; ask "where do I change X" (CMS map) | checklist progress; content saved; Stacy answers from `cms_map` |
| 6 | Publish | Publish page (required ✓) → Go live | site live at `{sub}.stemfra.com`, prerender 200, `site_published` audit |
| 7 | Domain purchase (REAL, cheap) | Settings → Domain → search a cheap TLD (.xyz/.online ≈ $5 first year) → Register | Porkbun order, apex + www attached (www fix), CF zone + Email Routing, `billing_charges` adjustment invoice email (PDF + reference), domain live with SSL |
| 8 | Email forwarding (optional) | Settings → Domain → Email forwarding: alias → Peter's inbox | Cloudflare verification mail, alias works |
| 9 | Test booking (visitor) | on the live site: book a cut (Peter's phone + email) | booking confirmation email + SMS to Peter; CMS Bookings shows it; owner alert |
| 10 | Front Desk chat | ask prices/hours, book a FREE service in chat; leave details | lead in CMS Inbox; booking card; `agent_conversations` |
| 11 | Mark call | Lead Pipeline → Call with AI on the test lead (outbound) + Peter calls in from his number (identified path) | Mark knows the Claim email, offers resend; identified caller greeted; OOO: no transfer, "back Aug 28" |
| 12 | Commission loop | mark a booking collected → month-end invoice preview (`/commission/run` dry run) | invoice email correct (5% only) |
| 13 | Setup-call booking | `/book-a-call` during OOO → notice + no slots; after removing the period → slot books a Meet | `setup_calls` row / Meet event |
| 14 | Measurement | CRM Funnel row for the lead: every dot ● through Published; Coverage row if via Fetch Leads | screenshot |
| 15 | Cleanup | Customer Sites → Clean up test data (preview → confirm) | tenant + lead + ledger rows gone; the purchased domain stays in Porkbun (let it lapse) |

Then: flip `leadgen_sequencer` / `leadgen_auto_send` (/ `leadgen_auto_call` if wanted) in the CRM and
run the first **100 barbershop leads** (Fetch Leads → review → approve; sends at 11:00 local).

## Release checklist (my additions to Peter's 10, ordered)

**Must, before the 100-lead test:**
1. **Push + deploy every repo.** ✅ ALL THREE pushed + deployed 2026-08-18 (server + client:
   Argyle prod fix; platform `792c0d9`: make-editable arc, Worker code, Functions
   X-Forwarded-Host, tours, edge prerender; all 7 Pages projects green). "Local-done is not shipped" (the sms-consent lesson). Post-deploy healthchecks:
   `/health`, `/api/cms/site-uploads/healthcheck`, `/api/export/healthcheck`, `/api/public-config`.
   ⚠ **Client build rule (learned 2026-08-18):** every real client route MUST be in
   `routes.js PRERENDER_PATHS` (404.html disables the Pages SPA fallback), and never commit a
   `routes.js` that imports an untracked file (a week of silent build failures).
2. **`COMMISSION_SCHEDULER_ENABLED=true`** in deploy.yml at launch or invoicing never
   runs; decide the flip date. `RECON_ENABLED` is NOT in deploy.yml yet (add at arm time).
3. **Domain routing at scale (the wildcard Worker) — ✅ BUILT 2026-08-18, awaiting
   Peter's deploy.** Pages caps custom domains at **100 per project (Free)** and
   `attachSiteDomain` attached EVERY `{subdomain}.stemfra.com` as a Pages custom domain,
   so every provisioned site burned a slot. Now: `stemfra_platform/workers/tenant-router/`
   (ONE `*.stemfra.com` wildcard Worker: host → vertical → the vertical's Pages bundle;
   new site = DB row only, unlimited subdomains). Verified locally against real origins.
   **Rollout (README in the worker dir):** deploy platform (Functions honor
   X-Forwarded-Host) → `scripts/setup-tenant-wildcard.js --apply` (wildcard DNS + bypass
   routes; dry-run verified) → `wrangler deploy` (Workers-scoped token) → verify → set
   `TENANT_WILDCARD_ROUTING=true` in deploy.yml. Rollback = delete the Worker route.
   **Decision (Peter 2026-08-18): provision ON CLAIM (after commitment), not per lead** —
   so the 100-lead test is safe even before the Worker is live. Cloudflare-for-SaaS
   Custom Hostnames for BYO domains = the (b) follow-on, not launch-blocking.
4. **Provisioning seeds the new sections for NEW sites** — the gift-certificates page +
   the Umbra flagship bands (found 2026-08-17): today a fresh site falls back to
   hardcoded defaults until seeded. Add to `provisionSite`/the seed clone.
5. **Measurement from day 1** — the marketing event tracking (below) must exist before
   the first email goes out, or the test run teaches nothing.
6. **Terms acceptance capture** at signup/claim (timestamp + terms version) — required
   by the "accept our terms of use" step in the claim flow (task 5).
7. **Resend ceiling** — free tier = 100 emails/day shared across ALL transactional +
   auth mail (outreach goes via Gmail/n8n, not Resend). A launch week can exceed it;
   upgrade before, not after a bounce.
8. **GSC "Validate fix"** on the two canonical/redirect reasons — the fixes are LIVE (2026-08-18);
   Peter clicks Validate in Search Console.

**Should, before real tenants:**
9. Uptime + error alerting on api.stemfra.com (`/health`), the CMS and the template
   Pages projects; a written rollback (Supabase PITR/branch + redeploy previous SHA).
10. `support@stemfra.com` routing + the Voice support-intent path checked live.
11. `frontdesk_enabled` default for NEW tenants decided (on for demos; on/off for real).
12. The 2 foreign uncommitted files in stemfra_client (`GlobalAssistant.jsx`, `Youtube.jsx` +
    the two `/youtube` lines in `routes.js`): still LOCAL, Peter's call (commit = a public
    unlinked `/youtube` banner-review page; discard = drop the draft). Main builds fine either way.
13. Supabase auth SMTP + branded templates (Part A/B) — after the tasks, per Peter.

## Marketing funnel — BUILT 2026-08-19 (no traffic yet; Peter's call when to send)

**Shipped (client + server + CMS, committed, deploy = push):**
- **Prospecting email** (`templates/transactionalEmails.js prospectClaimEmail`, touch 1 + 2; previews
  `/dev/preview/claim-1|2`): approved v7 (Bentley brochure anatomy, hero-fold mockup, "Built for you",
  offer box, "Click Claim…", CLAIM MY WEBSITE, 5% note). Caller supplies `claimUrl` + `unsubscribeUrl`
  from `lib/claimTokens.js` (`claimUrlFor(leadId)`, `unsubscribeUrlFor(leadId)`).
- **Signed lead tokens** (`lib/claimTokens.js`, HMAC, no PII in URLs; secret `CLAIM_TOKEN_SECRET` →
  falls back to `N8N_WEBHOOK_SECRET`).
- **Offer resolver** (`lib/claimOffer.js`): greeting (skips generic "Owner"), business, vertical →
  FEATURED demo from the DB flag (fallback demoLinks FLAGSHIP) + its hero-fold mockup, honest bonus
  deadline (send time + 7d, never resets), CMS signup URL prefilled (`starter`, `claim`, `company`,
  `first`, `last`, `email`). Bonus copy = `BONUS` const (today: free custom domain first year).
- **Public endpoints** (`routes/claim.js`): `GET /api/claim/:token` (offer), `POST /api/claim/:token/event`
  (first-party funnel events → new `marketing_events` table; cta/signup_start also flip the lead warm),
  `GET /api/claim/unsubscribe/:token` (do_not_email + page).
- **Claim page** `stemfra.com/claim/:token` (`stemfra_client/src/app/pages/Claim.jsx`, noindex, served via
  `_redirects` `/claim/* → /claim/index.html 200`): sticky claim bar with countdown + bonus (or "still
  free" when expired), hero (Built for you / Congratulations {name}, this website is yours) with the
  mockup, LIVE demo in a browser frame (try a booking), offer checklist + 5% line, how it works, CTAs →
  CMS signup. Events: claim_page_view / claim_cta_click / claim_see_live_click.
- **CMS signup** reads `claim` + prefill params, sends `claimToken`; `onboardCustomer` marks the lead
  `won` / `converted`, links `contact_id`, logs `signup_complete`.
- Verified locally end to end with a real lead token (page → CTA → CMS prefilled).

**Not yet:** Mark's knowledge (#7),
per-prospect hero render (brand override + capture; only if opens without clicks), CRM funnel view
over `marketing_events`, the demo's own promo popup inside the frame (consider `?embed=1` to mute).

### Original discussion (kept for the record)

**Peter's proposal:** cold email = 3 bullets on the offer + a hero screenshot + a link
to a personalized dedicated page (name in the URL/page) that lets the prospect **try
the live demo website**, then **"Claim this website"** → onboarding; a Hostinger-style
**countdown** (e.g. 24h bonus); links to more templates + terms/privacy on the marketing
site; **native event tracking** (page view → CTA click → signup start → onboarding
complete) via utm/reference per lead, optionally Microsoft Clarity for behaviour, NO
Facebook SDK; the guided tour on the tenant site visible on demo sites only (usable in
the video); the demo video shows the tenant website, not the CMS.

**Claude's read (opinion, for the discussion):**
- **Strongly agree with the shape.** This is the parked "preview-then-publish"
  conversion engine (platform CLAUDE.md), now concrete. Free-to-experience, claim to
  own, 5% commission = the right frame.
- **Prefer option B (dedicated page ON stemfra.com hosting the preview) over option A
  (popup injected into the demo sites).** B keeps the demo sites clean product, gives
  one place for terms acceptance + analytics + brand, and needs no demo-only mode in
  the tenant templates. The existing marketing preview screen already renders one site
  per page; put the horizontal countdown/claim bar directly under the navbar (the
  Hostinger pattern Peter described).
- **Countdown must be honest.** The core offer is free forever, so the countdown should
  tie to a REAL bonus (e.g. free domain first year / priority setup) with the deadline
  stored per lead from send time, not a fake timer that resets on reload. Otherwise it
  costs trust with exactly the small-business owners we want.
- **Personalization via a signed lead token, not raw name/email in the URL.** Token
  resolves server-side to the lead (name for the greeting, prefill for signup, the
  countdown deadline, attribution). No PII in query strings (house rule) and it makes
  every event attributable to one prospect.
- **Native tracking = a `marketing_events` table** (lead token · event · page · utm ·
  ts): `email_open` (existing pixel) → `page_view` → `cta_click` → `signup_start` →
  `onboarding_complete` → `published`. One CRM funnel view answers "did the email
  work / did the page work / did onboarding work". Clarity optional on top. Reuse the
  DMT-style event pattern; keep it first-party.
- **Screenshot in the email** = the existing prepared-masters/mockup pipeline
  (MARKETING_MOCKUPS.md) rendering the demo's hero; same asset on the dedicated page.
- **Auto-provisioning a claimable site per prospect** is where the Pages 100-domain cap
  bites (checklist #3). Decide: provision on claim (after commitment) vs pre-provision
  per lead. Pre-provision needs the wildcard Worker first.
- **Demo-site guided tour** = a `metadata.demo_tour` flag on the site, default on for
  Starters/demos, off for real tenants; the same tour engine as the CMS one.

Draft email (Peter): "Hey {Name}, this website is for you. Claim it now for free" →
[hero image] → [Claim] → dedicated page: "Congratulations {Name}! Here is what we are
giving for free: free domain, SMS, hosting, … We only take 5% of the bookings you make
on the website after claiming it." → Try it out (interact) → Signup → links to offer /
terms / privacy.

### Basic checkout acceptance update, 2026-12-03

Sandbox payment verified paid/succeeded and Smart barbershop site provisioned for the existing buyer account. CMS acceptance awaits correct-account sign-in; the prior unrelated QA session was signed out without editing its setup. See the current SESSION_HANDOFF.md block. Production rollout remains pending.

## 2026-12-03 Basic CMS setup and save/reopen acceptance

Signed in as the existing buyer and verified Sandbox Review Barbershop opens, not the unrelated QA site. Browser saved fictional business phone +12125550123, email eenglishwithpeter@gmail.com, 123 Main Street, New York NY 10001, and a sandbox description. Changed Men's haircut to USD40 and saved the solo owner's sandbox biography. Completed all four stages, reached rendered Smart preview, and returned to the dashboard. Reopened from a full page load: business fields, service price and biography persisted. Billing displayed USD50/month and Jan 2, 2027 renewal. Basic has no AI Front Desk control or customer chat; adjusted Branding description locally to omit AI wording when not entitled. CMS typecheck passed after the copy fix. Booking dialog opens but dates are disabled while previewing. Site remains unpublished, so completed public booking and production release are not accepted yet.

Peter asked why setup was repeated: the repeated passes were intentional save/reopen verification. Existing Smart navigation uses /setup as its business/services/team/look editor. The wizard briefly shows its intro before asynchronous saved-step recovery; Start resumed the saved preview. No data loss observed. No navigation redesign was implemented; Peter intends to discuss CMS changes next. Existing billing label Managed website and internal Smart naming remain under the pending naming-parity discussion.


## 2026-12-03 Saved setup transition fixed locally

SetupWizard now waits for saved progress before rendering its initial view when /setup has no explicit step. Returning buyers go directly to their persisted stage without the setup introduction flashing or accepting an early Start click. Explicit step links and first-time introduction behavior are retained; the wait uses the existing Preparing your setup treatment and a retryable error notice. Browser verified the Basic buyer opening /setup showed Preparing your setup, then restored /setup?step=4 with Branding directly. CMS typecheck passed. Design unchanged; no push or deployment.


## 2026-12-06 Subscription management popup implemented locally

Restarted API on 4059 with background jobs disabled and CMS on localhost5180. Billing Manage subscription now opens a native modal matching the approved neutral three-card layout. It loads Basic/Standard/Business prices from the existing public website-plans endpoint, identifies the current plan from subscription.metadata.website_plan_key, and keeps the actual membership management URL under Manage billing in Whop. Billing now displays Basic for the accepted sandbox purchase instead of Managed website. Suspended subscriptions retain their direct payment-recovery action. Other billing details, cards and cancellation controls are unchanged.

Browser verified the authenticated buyer, Basic USD50 current plan, Standard USD199 and Business USD299 comparisons, selected summary, Escape dismissal and reopening/reset. CMS typecheck passed. No payment or subscription mutation, push or deployment. This is partial upgrade implementation: Continue is disabled with a clear unavailable message. Whop's current membership-update reference supports renewal-price/cadence/payment-method changes but does not establish a verified selected-tier portal redirect. Existing purchased-tier entitlements and Basic-to-branded content/template transitions also need integration before upgrades can be enabled. Do not imply selection changes the subscription. One-site restrictions and account switching were not implemented in this scope.


## 2026-12-06 Upgrade billing rule and Whop capability investigation

Peter selected immediate prorated-difference payment while keeping the existing renewal date. Added Upgrade CTA treatments to Standard/Business cards for the current Basic buyer; Manage billing in Whop is now the CMS primary purple without an underline. Browser verified both changes. Plan selection still does not mutate billing; Continue remains disabled.

Current Whop Update Membership reference explicitly restricts renewal_price to lowering the existing price, and installed SDK has no purchased-plan switch field. A direct increase/plan switch is not supported by that inspected path. Replacement-membership orchestration remains unimplemented and requires verification of exact renewal-date preservation, prorated collection and duplicate-renewal prevention before any payment is taken. Opened the actual existing sandbox membership management URL; it reports the current browser account has no access and asks the buyer to switch/sign in. Next action is Peter signing into Whop sandbox with the checkout buyer, then inspect available native management actions. No payment, subscription edit, push or deployment was performed.


## 2026-12-06 Next workstream: website businesses receiving customer payments

Peter requested discussion next, then building and sandbox-testing online customer payments for businesses hosted by Stemfra, using the previously discussed Whop connected-business model. Keep this separate from Basic/Standard/Business subscription billing and the current upgrade investigation. Existing policy is recorded in BEAUTY_WELLNESS_MARKETPLACE_PLAN_2026-11.md, Future StemfraPay policy (approved 5 November): pay at venue stays the default; Pay online requires the business/individual's applicable Whop verification, and both options remain available after enablement. Existing subscription-webhook records have sub-account events off and do not establish tenant payment coverage.

Status: queued for discussion and implementation, not enabled or sandbox accepted. Review existing CMS Payments controls, tenant checkout, connected-account ownership/verification, provider country eligibility, funds destination, processing fees, booking/payment reconciliation, failed/cancelled/SCA flows, refunds/cancellations, payouts visibility and webhook isolation/idempotency. Define the accepted scope before build; preserve existing payment/provider release gates. Test business A/B isolation, confirmed/declined/pending/replayed payments and no unpaid confirmed bookings. No remote configuration or customer-payment capability was changed by this documentation update.


## 2026-12-06 Tenant Whop payment implementation audit

Inspected Stemfra Pay's actual contracts/API/card code and roadmap, seller research, CMS Payments and legacy payment routes, and booking holds/confirmation. Pay has local monthly-offer/card foundations, not an accepted connected-merchant implementation. CMS online settings remain guarded legacy Stripe; reusable booking holds exist but use Stripe-specific provider references. Peter directs implementation and sandbox acceptance in Websites/CMS/API first, then feed verified results into Stemfra Pay. Plan and acceptance gates: stemfra_server/docs/TENANT_WHOP_PAYMENTS_2026-12-06.md. No provider/schema/payment changes. Start with merchant capability verification and site-bound onboarding, then one-service payment plus booking reconciliation. Subscription upgrades remain a separate pending task.


## 2026-12-06 Tenant payment foundation and unresolved Whop permission save

Peter approved processing fees only, zero added Stemfra commission, for the first full-payment appointment flow. Added isolated WHOP_TENANT_* config (off by default), server-only site/sandbox/merchant mapping migration draft, owner-authorized status route and fail-closed merchant/payment policy helpers. No migration applied, no tenant checkout/charge/onboarding enabled. Six local policy/config tests passed plus syntax checks. These are foundations, not completed payment integration.

Read-only sandbox account/list requests under the existing configured key returned403 company:balance:read. Peter explicitly authorized adding Read company balance to Stemfra Sandbox Integration. Browser checked only that permission and clicked Save twice. The editor returned to editable state with no visible error; after reload the checkbox remained off and API still403. No key rotation, new credential, other scope or production change. The sandbox key editor remains open for Peter to try the same Save action manually. Need verified persisted permission before account capability and connected-business sandbox acceptance can proceed. Do not report the permission or the payment flow as completed.



## 2026-12-06 Tenant key verified and merchant onboarding prepared

Verified WHOP_TENANT_API_KEY appears exactly once and is nonempty in ignored server .env; no secret output. New key successfully retrieved expected sandbox parent biz_JXJPD9Q4Ta5thq and listed accounts. Only parent exists; parent accept_card_payments active, verification profiles null. This does not establish a verified tenant seller. Existing subscription key unchanged.

Applied tenant_whop_accounts migration to verified stemfra-ops project acxepovfklgthxmteqxr: server-only site/environment mapping, unique merchant binding, RLS enabled and anon/authenticated privileges revoked. Added owner-only connect endpoint, persistent creation claim to prevent concurrent/uncertain duplicate account creation, provider binding validation, and configured CMS return/validated Whop onboarding URLs. Disabled SDK retries for account creation. Added CMS business connection card using existing form tokens; legacy Stripe flag remains off. Configured ignored local WHOP_TENANT_* sandbox settings and restarted only port4059 with background jobs disabled. No customer payment collection enabled.

Validation: 11 focused policy/onboarding tests passed; API syntax checks and CMS typecheck passed. Local CMS returns200; unauthenticated tenant endpoint401. Browser verified Payments settings and prepared Sandbox Review Barbershop / US with Connect business payments enabled. Next action: Peter must click Connect business payments because it creates a connected financial account, then complete any required Whop verification/terms. Provider onboarding-link permission, seller capability and actual appointment checkout/reconciliation remain unverified/unimplemented. No payment, production enablement or push. Once Peter returns, inspect outcome before retrying; an uncertain account creation intentionally retains the mapping claim for reconciliation.



## 2026-12-06 Connected seller reconciled; HTTPS and onboarding permissions

Peter clicked Connect business payments. Read-only reconciliation found exactly one child biz_Rz3wbz8D799ZlJ, parent biz_JXJPD9Q4Ta5thq, metadata bound to site311ffed8-32bc-4a5b-ae42-2682811ecd95. DB mapping matches. No duplicate merchant. Child card capability active but individual/business verification null; online collection remains disabled. Onboarding link failed400 because Refresh URL must start with https://.

With Peter's explicit approval configured HTTPS localhost CMS via optional CMS_DEV_TLS_CERT/KEY, external temporary certificate files, and ignored local config. Added strict HTTPS tenant origin validation before provider calls, existing-seller resume without repeated name/country, safe setup failure logging, and regression tests. API4059 restarted with background jobs off, CMS5180 servesHTTPS. Fifteen policy/onboarding tests, syntax checks and CMS typecheck passed. Browser reached localhost certificate warning; manual approval required, never bypass automatically.

Peter explicitly approved payout:account:read on dedicated sandbox key. Added exactly that sixth scope, entered user-supplied security code, and browser confirmed API key updated successfully. Provider retry then requires payout:account:update. That seventh scope is awaiting explicit approval; do not silently add transfer/withdrawal permissions or assume read alone is sufficient. No successful onboarding link, verified seller, customer payment, deployment or push. Next: resolve approved scope, certificate warning and HTTPS-origin CMS sign-in, resume existing seller, then real sandbox checkout/booking reconciliation. Production verification does not verify sandbox seller.



## 2026-12-06 Hosted onboarding scope bundle remains blocked

Peter subsequently approved payout:account:update. Browser selected only Update payout accounts, showed7selected total, saved and confirmed API key updated successfully. Fresh provider attempt progressed to another required action: payout:withdraw_funds. This withdrawal scope was NOT requested, selected or saved. Do not describe hosted onboarding as working or request further one-at-a-time permission expansion without first resolving the complete scope model. The official Whop Ko-fi tutorial documents broad payout-portal scopes, including withdrawals/transfers; it does not establish a narrower account_onboarding permission contract.

HTTPS CMS browser now shows NET::ERR_CERT_AUTHORITY_INVALID for the temporary localhost certificate. User must handle that warning manually; do not bypass. After user returns, check HTTPS CMS authentication and existing seller state. Full appointment checkout implementation/provider acceptance remains incomplete. Alternative production deployment does not merge sandbox/live merchant verification, and no push has been authorized/performed in this step.

## 2026-12-06 Broad sandbox permissions saved; real CMS verification handoff works

Peter approved broad non-advertising API access on the separate tenant-payments sandbox key. Explicitly selected237 of261 UI permission checkboxes, leaving24 advertising/pixel/audience/tracking/conversion controls off. Did not inherit Admin or import hidden user-only ad_pixel:manage. Browser security verification completed and API key updated successfully. Fresh SDK onboarding-link creation now succeeds to sandbox.whop.com. No production key change, transfer, withdrawal, refund or customer charge.

Peter approved localhost certificate and signed into HTTPS CMS as eenglishwithpeter@gmail.com. Restored correct Sandbox Review Barbershop context (HTTPS initially defaulted to Clean Cuts; no merchant connection made there). Browser verified connected verification-pending state and Continue verification without repeated name/country. Restarted only local API4059 with jobs disabled, clicked Continue verification, and browser reached actual Whop sandbox Verify identity page for child biz_Rz3wbz8D799ZlJ. First screen asks Personal bank account vs Business bank account, with Continue. User must choose/complete identity and payout setup; do not invent personal/bank data or mark verification approved locally. Token-bearing link was redacted from output and not stored in docs.

Implementation added stable metadata.external_id for future seller idempotency supported by pinned API compatibility, explicit environment-bound onboarding destination validation, and unexposed server-side service quote adapter with verified merchant/card gate, tenant/service price validation and zero application fee. Nineteen focused tests pass and API syntax checks pass. Quote adapter is not wired to public booking/checkout yet. Full sandbox customer payment, booking ledger/reconciliation, signed tenant webhook acceptance and refund handling remain incomplete. No push/deployment. Next action after Peter completes verification: read provider merchant status before enabling payment, verify CMS return, then wire and exercise held appointment custom checkout. Detailed permission evidence: stemfra_server/docs/TENANT_WHOP_PERMISSION_REVIEW_2026-12-06.md.

## 2026-12-06 Business verification screenshots captured

Peter chose Business bank account and Single-member LLC for the fictional US Sandbox Review Barbershop example. Browser is back at the required EIN step, blank. No EIN, personal identity or bank details entered, and no verification approval submitted. No documented Whop sandbox EIN test value was found in the focused official-source search; do not treat the field placeholder as a supported test credential.

Captured and visually inspected three genuine Whop sandbox screenshots in stemfra_server/docs/assets/whop-verification/: 01-account-type.jpg, 02-business-details.jpg and 03-business-tax-id.jpg. Screenshots contain no token-bearing address bar or real tax/bank details. Observed client preparation: choose account type; provide legal business name, incorporation country and business structure, with optional website/social profile; US LLC flow then requests EIN. This is only the observed first three screens, not a complete verification guide. Later screens and the personal route remain unverified. Next: establish supported sandbox identity data before advancing EIN, then capture subsequent steps for client guidance.

## 2026-12-06 Sample EIN accepted by form; representative screens captured

Checked official sandbox guidance, Create Verification API examples, and Whop's KYC integration guide. No documented guaranteed-success sandbox EIN or SSN fixture found. Official Create Verification examples use business_tax_identification_number 12-3456789. Used that published example only in the existing sandbox hosted form; Continue advanced to representative details. This proves format/form acceptance only, not valid EIN or KYB approval.

Continued with explicitly fictional representative Sandbox Review, DOB1990-01-01, existing test address123 Main Street / New York / NY /10001 and reserved fictional phone+12125550123. No real identity/bank details used. Screens reached and captured: representative legal name, birthday, home address, phone and full SSN. SSN remains blank. Do not use the 000-00-0000 placeholder as a supported test credential, and do not treat the API's illustrative123456789 as a documented success fixture. No final verification submission, identity document, charge, transfer, payout, production change or push.

Saved and visually inspected screenshots under stemfra_server/docs/assets/whop-verification/: 03-business-tax-id-sample.jpg and04-representative-name.jpg through08-representative-ssn.jpg. Browser remains at SSN. Country/structure-specific observed journey now has8screens; later document/review/outcome steps and personal route remain unverified. To advance responsibly, establish Whop-supported sandbox identity data; do not ask Peter to paste a real SSN into chat.

## 2026-12-06 Documented sample personal tax ID advances to review

Fresh official-source review found no guaranteed-success sandbox SSN fixture. Whop Create Verification API explicitly illustrates tax_identification_number123456789 (https://docs.whop.com/api-reference/verifications/create-verification). Used this public sample only in the existing sandbox SSN field, with the previously fictional representative data. Continue passed form validation and reached Does everything look correct? with Looks good. This is form acceptance, not valid SSN, verified identity or business approval. Never present the sample as an official sandbox approval trigger.

Captured and visually inspectable step09-verification-review.jpg under stemfra_server/docs/assets/whop-verification/. Review displays Business bank account, fictional business/representative, address, DOB, reserved phone and masked sample EIN/SSN. User must perform Looks good because it submits reviewed financial-account identity details. No click on Looks good, no document upload, final identity approval, payment or payout. Later screens remain unobserved. After Peter submits this review, inspect provider/UI state and capture remaining steps without assuming success.

## 2026-12-06 User submitted review; identity document upload reached

Peter clicked Looks good. Browser moved to Which ID do you have?: Driver's license (front/back), Passport (photo page only), Residence permit (front/back). Captured10-identity-document-type.jpg. Continued with default driver's-license choice and reached Take a photo of the front, with Take photo, Upload a file and Continue on your phone. Captured11-driver-license-front.jpg; both images copied to docs/assets/whop-verification and visually inspected. No document uploaded and no camera/liveness action taken. Review acceptance is not identity approval.

Read official whopio/whop-tutorials/kyc-verification README and public repository tree. No downloadable document fixture found. README explicitly states hosted flow includes camera liveness, requires a person to complete it using provider test documents, and has no API bypass (https://github.com/whopio/whop-tutorials/tree/main/kyc-verification). Do not fabricate an identity document, upload an arbitrary/generated ID, reuse another provider's fixture without support, or ask for a real ID for this fictional business. Need a provider-supported test document and manual liveness to continue. Browser remains at driver's-license front upload. Later back-photo/liveness/outcome screens have not been observed or screenshot. No payment, payout or production change.

## 2026-12-06 Official provider test document collection located

Research found Sumsub's official sandbox document collection: https://docs.sumsub.com/docs/verification-document-templates, linked from https://docs.sumsub.com/docs/test-in-sandbox. Whop KYC overview https://docs.whop.com/developer/verification/overview shows Sumsub-hosted session URLs. This establishes the documented provider relationship, not explicit Whop acceptance of each fixture in the current account_onboarding route. No Whop-hosted downloadable ID pack or Whop-specific fixture contract was found in the inspected docs/tutorial files.

Downloaded accepted identity-document sample German passport from https://sumsub.com/files/29346237-germany-passport.jpg to /tmp/stemfra-whop-test-documents/29346237-germany-passport.jpg, preserving filename and bytes. Visually inspected: Sumsub-watermarked sample; sample identity differs from the current fictional Sandbox Review representative. Sumsub instructs preserving original filename/content; don't edit, rename or screenshot it for upload. The US New Jersey license sample is listed under proof-of-address testing, not as the accepted identity-document sample. Do not describe either as Whop-guaranteed approval data.

No file uploaded, identity data changed, camera used or verification approved. Existing browser takeover remains at driver's-license front upload. If testing German passport, use the Passport document type, never upload it as a driver's license; record actual Whop acceptance/rejection and preserve the difference between provider sandbox result and real identity verification. Manual liveness still required per official Whop tutorial.

## 2026-12-06 Official Sumsub passport upload advanced to selfie

Peter explicitly authorized switching to Passport and uploading the official Sumsub sample to the existing Whop sandbox account. Switched ID type from driver's license to Passport; used browser file chooser to upload unchanged /tmp/stemfra-whop-test-documents/29346237-germany-passport.jpg. Browser showed the passport thumbnail and enabled Continue. Clicked Continue and reached Take a selfie at95% progress. This verifies upload/form progression only, not document authenticity approval, completed KYC or merchant readiness. Sample identity differs from fictional Sandbox Review, so final matching/result remains uncertain.

Captured12-passport-selected.jpg,13-passport-upload.jpg,14-passport-fixture-preview.jpg and15-selfie-step.jpg under stemfra_server/docs/assets/whop-verification; preview/selfie images visually inspected. Selfie page shows camera loading spinner and disabled Take photo. No camera permission granted by agent, no selfie/liveness performed, no fake camera or biometric bypass. Manual user camera action is the next step. Do not store a later real selfie/live-camera frame in repository screenshot evidence; capture non-biometric outcome UI instead. No payment/payout/production change or push.

## 2026-12-06 Sandbox identity approved; first connected-merchant quote accepted

Peter completed the selfie manually. Browser showed You're good to go / Your identity has been verified. Continue returned to https://localhost:5180/settings/payments?status=submitted with Sandbox Review Barbershop selected. CMS status refreshed to verified; online payment activation remains disabled/prepared. Captured and visually inspected non-biometric outcome screenshots16-identity-verified.jpg and17-cms-verification-return.jpg in stemfra_server/docs/assets/whop-verification. No actual selfie image retained.

Fresh SDK read for child biz_Rz3wbz8D799ZlJ confirmed expected parent biz_JXJPD9Q4Ta5thq, individual.status=approved, business=null, accept_card_payments=active and standard_payout=active. Separate business KYB approval is not established. Official Create Verification documentation explains individual KYC accepts business_name/business_structure for sole proprietors/single-member LLCs and supports business bank payouts; null business profile alone does not mean this chosen LLC flow is unfinished. Source: https://docs.whop.com/api-reference/verifications/create-verification (Body, CreateIndividualVerification). Automatic review initially rejected a quote due to the null business profile; after these official requirements and active capabilities were established, the same sandbox quote check was permitted. No workaround or charge executed.

Exercised real quoteService adapter with server-owned service4d3d3805-b2bf-4fd4-9aa5-60827a246982 (Men's haircut), price4000 USD cents, fictional US billing address and no application fee. Whop accepted quote pq_77Yq6KNpLBwZrS4: total4000 cents, tax0 USD, expiry2026-12-06T18:33:12.789Z. Quote is temporary and must not be reused after expiry. Existing service names are localized JSON objects, so production caller must resolve the locale to a string before passing the product title. All19 focused tenant-payment tests passed.

This is merchant onboarding and quote acceptance, NOT a completed appointment payment. No customer card token/charge, booking confirmation, fee settlement, webhook or refund acceptance has occurred. Public booking checkout, persistent order/attempt ledger, signed webhook reconciliation and failure/retry/SCA paths remain to implement and test; existing gates remain off. No production change, push or deployment. Next: wire the held-booking custom provider-field checkout to isolated merchant/order/attempt persistence, then prepare a browser sandbox card submission and reconcile the actual provider result. Do not label the full payment flow tested based on quote acceptance.

## 2026-12-06 Tenant appointment checkout integration, sandbox acceptance pending

Local first single-appointment flow now holds a booking, collects card details through Whop fields on the website, persists isolated quote/attempt/payment state and confirms only verified paid results. CMS connected/off/on/disconnect controls browser-tested. Zero application fee and legacy monthly commission exclusion implemented. Applied three server-only ledger/hold-guard migrations. Fixed legacy Stripe cleanup interference and Whop StrictMode mounting issue.24 focused tests and workspace typechecks pass; Smart build passed. Full sandbox card/booking acceptance is pending the user's manual Submit click after automatic review rejected agent submission. No payment or push. Dedicated signed webhook/provider-delivery, closed-tab and negative-path acceptance remain gated. See [tenant checkout evidence](TENANT_WHOP_PAYMENTS_2026-12-06.md).

## 2026-12-06 Sandbox payment submission audit

Submitted checkout f027c43b had expired with no payment attempt/ID; Whop returned zero matching payments. Booking canceled and no confirmation sent. No processing fee or Stemfra commission charged. Full card/booking acceptance remains pending. Prepared replacement order1c87f6a5 using the same USD40 appointment; manual final submission awaited. Peter deferred UI changes until functional testing completes. No source changes or release.

## 2026-12-06 First tenant sandbox payment acceptance passed

Fresh Whop readback: exactly one USD40 paid/succeeded payment, pay_1c7kFZt7PEER5u. Booking confirmed/paid for December7 at10:00 New York; browser confirmation captured. Peter confirmed customer/owner emails, CMS notification and SMS receipt. Provider fees totalUSD2.37, merchant netUSD37.63; no application/platform fee and no parent-platform payment ledger entries. Legacy commission dry-run excludes all4000 appointment cents and calculates0commission. First positive single-appointment sandbox flow passed. UI remains deferred; webhook/closed-tab, decline/SCA, refunds and production release gates remain open. [Detailed evidence](TENANT_WHOP_PAYMENTS_2026-12-06.md).

## 2026-12-06 Billing workflow reuse for tenant payments

Reused exact billing signature verification, durable inbox/retry worker and extracted financial readback. Existing CMS refund interaction retained; new merchant/order adapter and conservative refund request fencing implemented.34 focused tests and CMS typecheck passed; existing paid sandbox payment verified read-only. Manual full-refund acceptance prepared, no refund issued. Existing provider acceptance carried forward; unaccepted issuer challenge and account-specific webhook/configuration gates remain open. See TENANT_BILLING_REUSE_2026-12-06.md. No UI redesign, repeated charge or release.

## 2026-12-06 Reusable payment blueprint

Canonical guide: [CONNECTED_PAYMENTS_BLUEPRINT.md](CONNECTED_PAYMENTS_BLUEPRINT.md). Consolidates reusable provider workflows, tenant/domain adapters, recorded acceptance, remaining gates and Stemfra Pay adoption sequence. Documentation-only update. Existing manual refund handoff and production holds remain unchanged.

## 2026-12-07 Tenant recovery checks

Existing USD40 payment reconciled unchanged; refund panel prepared for manual submission. Four local regression cases added; final paid validation now checks the saved quote ID. Focused suite: 38 passing tests. Actual refund, dedicated child-account webhook/closed-tab delivery and issuer challenge remain open. No production change. See CONNECTED_PAYMENTS_BLUEPRINT.md and current handoff.

## 2026-12-07 Refund balance gate and restricted receiver

Actual fullUSD40 owner refund rejected by Whop400/not_enough_balance. No refund; confirmed paid booking andUSD40 report verified. MerchantUSD0 available,USD37.63 pending toDecember9. Exact rejection handling, history and restricted webhook receiver added;43 focused tests pass. Successful refund needs funding; dedicated tenant webhook/tunnel approval and actual delivery/closed-tab/challenge acceptance remain open. No production change. Details in current handoff and CONNECTED_PAYMENTS_BLUEPRINT.md.

## 2026-12-07 Restricted tenant webhook transport passed

Dedicated sandbox child-event hook and narrow tunnel verified: health200, unrelated refund404, unsigned401, Whop-signed test200/queued, duplicate inbox row prevented. Provider test uses nonexistent placeholder payment, correctly not fulfilled; actual payment adapter separately idempotent. Real event fulfillment/closed-tab, successful refund and issuer challenge remain open. Deposit session creation blocked by automatic review pending explicit approval. Existing AI/subscription hooks and production unchanged. See CONNECTED_PAYMENTS_BLUEPRINT.md.

## 2026-12-07 Funding alternative and refund recovery prepared

Approved USD40 deposit session created without charging; hosted page fails loading and returns no bank/crypto options. Existing sandbox parent USD funds provide an Add funds transfer alternative; final USD40 funding and CMS full-refund controls prepared for manual user action. Tenant-only worker now recovers pending refunds without reissuing them.46 focused checks pass; receiver worker active locally, main operational jobs and production gates unchanged. Actual refund/event/report and challenge/closed-tab acceptance await user financial steps. Details in CONNECTED_PAYMENTS_BLUEPRINT.md and current handoff.

## 2026-12-08 Funding not yet confirmed; tunnel restored

User-reported sandbox funding not reflected in merchant available balance or transfer history; no refund repeated. Repaired expired temporary tunnel and updated only the existing dedicated tenant hook after restricted-boundary checks. Actual refund/report/webhook and challenge/closed-page acceptance remain pending. No source or production change. See current handoff and CONNECTED_PAYMENTS_BLUEPRINT.md.

## 2026-12-08 Parent sandbox transfer prerequisite identified

Parent account transfer rail inactive with no verification profile; child merchant verified/transfer active. Parent dashboard requests verification to enable payouts/spending. Balance alone was insufficient; do not repeat funding before parent verification and active capability readback. No verification, transfer or refund submitted. Blueprint updated with source capability gate; functional acceptance still open.


## 2026-12-08 Parent review and refund-policy research

Parent sandbox business verification provider-confirmed processing with no open corrections; owner pending. Individual verification left for Peter. Funding/original refund success and actual refund webhook/report/fee checks remain pending capability/funds confirmation. Six-provider cancellation research documented in research/APPOINTMENT_REFUND_POLICIES_2026-12-08.md; policy/history design and tenant-only issuer/closed-page checks can progress independently. No policy implementation, production enablement, new transaction or Pay runtime change. See current handoff and connected-payments blueprint.


## 2026-12-09 Customer cancellation automation and refund choices (local)

Shared management routes/footer entry across all seven active templates, signed email links/recovery and Front Desk identity flow added. Accepted-policy customer cancellations persist an automatic refund outbox and reuse a stable queue key/cumulative target on retries. Owner dropdown now offers Full/Moderate/Strict/Custom with custom-only amount input. No real refund, cancellation email, hosted booking change, migration, push or production activation. Provider/email end-to-end acceptance and cross-booking reschedule concurrency remain release gates. See [implementation, checks and gates](CUSTOMER_BOOKING_MANAGEMENT_2026-12-09.md).


## 2026-12-09 Branded customer management UI (local)

All seven active templates now render management in their existing website navbar/footer and theme, with business identity/contact/policy links and primary/outlined action styling. Smart Site reuses homepage chrome. Full workspace typecheck and desktop/mobile browser checks passed; no cancellation/refund submission or production activation. [Evidence](CUSTOMER_BOOKING_MANAGEMENT_2026-12-09.md#business-website-branding-9-december-2026).


## 2026-12-09 Smart Site footer alignment (local)

Approved two-row footer applied to homepage and booking-management route through shared JSX/CSS. Existing business, social, legal and attribution content is grouped within matching content margins. Browser desktop/mobile review and Smart Site/Marketplace typechecks passed. No cancellation/refund submission or production activation. [Evidence](CUSTOMER_BOOKING_MANAGEMENT_2026-12-09.md#two-row-smart-site-footer-9-december-2026).
