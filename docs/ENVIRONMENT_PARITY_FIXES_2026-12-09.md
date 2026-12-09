# Environment parity fixes, 9 December 2026

Scope: the identified Websites subscription checkout, CMS card setup, shared API origins and deployment mapping gaps. Uses production-parity and environment-config skills. All changes remain local; existing unrelated edits are preserved.

## CMS magic links and HTTPS

The original N2 implementation is documented in WORK_2026-07-13.md (owner-email magic links) and WORK_2026-07-07.md (fresh HTTP localhost magic-link acceptance). lib/cmsMagicLink.js explicitly documented HTTP localhost in the Supabase redirect allowlist. Magic links were never universally HTTPS-only.

Current Supabase documentation also gives HTTP localhost redirect examples: https://supabase.com/docs/guides/auth/redirect-urls . The exact destination must match the Auth redirect allowlist. No hosted Supabase Auth settings were changed or freshly verified here.

CMS_URL is now the canonical validated origin, including owner-email links. CMS_PUBLIC_URL remains a compatibility alias only if CMS_URL is absent. NODE_ENV=development or test allows HTTP(S) localhost; production requires public HTTPS. Missing/unsafe configuration stops link generation before Auth calls and logs the variable name without its value. Owner-email callers retain normal sign-in fallback when link generation fails. Local HTTPS CMS remains configured for provider/browser transport, independently of Supabase magic links.

## Changes

- Whop mode must explicitly be true or false in WHOP_SANDBOX, independent of NODE_ENV. Removed literal legacy plan IDs; runtime plan bindings come from environment configuration or the existing environment-scoped catalogue. Catalogue/owner currency queries no longer silently assume sandbox when mode is missing.
- CMS saved-card setup uses API-provided environment and paid owner/membership bindings in that mode. Removed the frontend development-only switch and sandbox-only binding. WHOP_CARD_SETUP_ENABLED is a separate, default-off rollout gate; WHOP_SAVED_CARD_ENABLED remains required. New profile writes use whop_cards, retaining reads of existing account/membership-scoped whop_sandbox_cards records. No card was saved and no default method changed.
- Websites checkout uses VITE_SERVER_URL for both builds, and API-provided Whop environment for card/wallet elements. Both modes return to /checkout and receive the same embeddedCheckout shape. New buyer checkout fails closed when custom checkout is disabled, in either mode. Removed the development rehearsal route, fake OTP/account setup, sample card form, coupon rehearsal and build-selected provider mode.
- Browser returns use configured CLIENT_URL, CLIENT_ALTERNATE_URL and WEBSITES_ORIGIN. CMS returns use WHOP_RETURN_ORIGIN or CMS_URL in either provider mode. Retired the separate sandbox destination keys from the template. WEBSITE_DOMAIN_ATTACHMENT_ENABLED replaces the provider-mode-specific attachment exception and defaults off.
- Removed hardcoded live URL fallbacks in the identified CMS/email/claim/Twilio/lead-gen paths, access notices and legal-document registry. Twilio callback origin is resolved lazily at operation time so disabled integrations do not require it at import. No Twilio integration was called.
- Websites build config accepts explicitly configured localhost origins via VITE_ALLOW_LOCAL_ORIGINS, including a compiled production build. Public deployments leave this off. Local env uses it, sandbox API4059, Websites5196 and HTTPS CMS5180. Added preview5198 to local CORS configuration for compiled-build acceptance. Removed VITE_WEBSITE_SANDBOX_API_URL.
- Deployment maps card setup, domain attachment and plan-change gates with default false, plus setup-call/transfer settings and MARKETING_URL. No GitHub secrets, provider settings, deployed runtime or production gates were changed.

## Validation

- 88 isolated backend regression tests passed, covering explicit mode/missing configuration, magic-link destinations, paid bindings, checkout returns, card quotes, idempotency, Front Desk handoffs, booking management and automatic refund queue guards. Provider/Auth/database calls in these checks use doubles; no transactions.
- Updated historical owner-offer assertions for the existing USD new-subscription catalogue; existing legacy subscription currencies remain preserved.
- CMS TypeScript check passed. Websites full client/SSR/prerender build passed, including 99 routes. Final cleanup build also passed, and both dev/compiled forms were reopened and compared after that build.
- Workflow YAML parsed. Freshly extracted workflow environment passed the isolated disabled-management/refund/worker gate check; four new rollout mappings also have a regression assertion for off defaults.
- Browser: actual local Standard199USD cart, billing form and CMS Add a card modal opened against sandbox API. Form closed without saving. Compiled production build on localhost5198 also opened the same cart/billing/provider-elements flow against sandbox. No terms acceptance, card entry, payment, cancellation, refund or renewal-method update was submitted.

## Release remains pending

This is local code/configuration acceptance, not activation. Existing GitHub secret provisioning, unavailable inherited/Actions-variable verification, remote-main reconciliation and documented production merchant/webhook/worker/payment release gates remain open. Provision the new gates deliberately rather than treating deployment as activation. Domain attachment also now requires its explicit gate. Separate AI product checkout/credentials are outside this Websites/CMS change; do not copy their provider identifiers. No claim of a workspace-wide audit or a completed live checkout return/payment is made.

The configured Cloudflare PUBLIC_BASE_URL is callback infrastructure, not a magic-link requirement. No tunnel was started, provider webhook changed or callback transport exercised here. Local API runs with background jobs, owner SMS, webhook queue and tenant reconciler disabled for this review.
