# Production application release, 10 December 2026

## Verified result

Peter authorized pushing the current local Server, Platform and Websites implementation to production. All three application releases completed. Local application source, remote application commits and production release identities were checked. No payment, refund, cancellation or appointment change was submitted. Production payment activation remains off.

| Application | Verified production revision | Workflow |
| --- | --- | --- |
| Server | ae9494473e93d540faba0a86f6bdbc41e5b2d64d | [Successful Server release](https://github.com/stemfra/stemfra-server/actions/runs/48407412973) |
| Platform: CMS, six templates, Smart Site, Marketplace and tenant router | 02c33e98133a9eea74f588cbf3d70c53c7c621e2 | [Successful Platform release](https://github.com/peterspace/stemfra-platform/actions/runs/48405835340) |
| Websites | 7351bb582b1cea9594cc9cb35e087b502722e9d0 | [Successful Websites release](https://github.com/stemfra/stemfra_websites/actions/runs/48403438314) |

Server GET /health returned the release contract booking-checkout-v1, the revision above and sourceDigest e72d022ff76352a5082ebc990d33d4b34e4bd8370b3959940903c41f1af9df04. The digest matches local application source. GET release.json returned the expected revision for every one of the nine Platform targets and Websites. GET sites.stemfra.com/__release matched Platform's revision.

Documentation-only bookkeeping commits may follow these application revisions using [skip ci]. They change no executable source or deployed artifact; the application revisions and source comparison above remain the release evidence.

## Release tooling corrections exercised

- Pinned release runners to Ubuntu 24.04. Added the official PostgreSQL Apt repository so the tested PostgreSQL 17 major is available independently of ubuntu-latest changes.
- Installed locked dependencies in the fresh Server deployment job before provider preflight.
- Replaced the vendor action's shell interpolation of environment values with a Node JSON request. The previous shell transfer stripped quotes from the Basic seed map, making Basic unavailable despite correct plan IDs.
- Maintained a checked runtime-key manifest, omitted empty optional entries and used literal Compose encoding for JSON, quotes, dollars and multiline values. Enforced Hostinger's8,192-character limit before provider calls. All nonempty values and explicit false gates remain supplied. CI-only and local tooling credentials are excluded from the runtime payload.
- Added an actual network-disabled disposable Compose container test. It verifies the received synthetic values instead of comparing Compose's reusable rendered configuration, which escapes dollar signs.
- Waited for asynchronous Hostinger environment readback before running the deployed revision/source check. The earlier 2630b3f run reported a premature readback failure, although its provider action completed and the API served it successfully. The final ae94944 workflow completed successfully.
- Packaged Pages Functions with Wrangler --outdir as executable modules in _worker.js/, replacing the deprecated --outfile multipart upload. Added syntax validation and a regression test that rejects multipart content. The compiled module passed local Wrangler deployment dry-run; the corrected full Platform workflow passed all publication and router checks.

Reference implementation evidence: [Hostinger action](https://github.com/hostinger/deploy-on-vps/blob/v2/action.yaml), [PostgreSQL Ubuntu repository](https://www.postgresql.org/download/linux/ubuntu/), [Compose environment syntax](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/).

## Validation

Final Server suite: 143 tests passed. Disposable PostgreSQL 17: 24 tests passed, both locally and in CI. Platform suite: 7 tests passed. CI typechecked and built nine Platform applications, compiled/validated Pages modules and the tenant router, then published and verified their exact artifacts. Websites built its client/SSR/prerender artifact and verified its public revision. Server CI built the actual container and passed configuration/provider/schema preflights without transactions or applying database migrations.

Browser checks: live Websites homepage and Standard checkout cart rendered correctly at $199 USD/month; live Argyle & Sons branding and booking service selector rendered; Marketplace homepage and CMS sign-in rendered. No form submission or authenticated CMS mutation was exercised. Reused prior local acceptance for the detailed checkout/refund/rescheduling interactions. Production UI inspection is a smoke check, not monetary end-to-end acceptance.

GET public website-plans returned Basic 5000, Standard 19900 and Business 29900 cents in USD, all available after correcting the Basic seed configuration. No provider payment was created by this read.

## Preserved holds and local-only material

Hostinger configuration readback confirmed all seven gates false: WHOP_TENANT_PAYMENTS_ENABLED, WHOP_TENANT_CHECKOUT_ENABLED, WHOP_TENANT_REFUND_QUEUE_ENABLED, WHOP_TENANT_RECONCILER_ENABLED, CUSTOMER_BOOKING_MANAGEMENT_ENABLED, CUSTOMER_AUTO_REFUNDS_ENABLED and WHOP_CARD_SETUP_ENABLED. Subscription/payment settings already active before this release were preserved; no new payment activation was authorized. Existing P48 and parallel-product holds remain unchanged.

Marketplace frontend source is deployed. Its public catalogue remains unavailable because MARKETPLACE_ENABLED is still off/unset. This release did not activate that gate. Gyms remains an unimplemented placeholder, retained in source but not a deployed application. AI, CRM and main marketing are independent products/repositories outside this three-repository release.

Credentials, private Whop verification assets, local Marketplace evidence screenshots and the pre-existing Supabase CLI cache edit were not published. No application source was omitted for being unfinished. Retained earlier recovery stashes and did not alter unrelated local servers or provider jobs.
