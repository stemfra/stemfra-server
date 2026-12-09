# Production payment activation, 10 December 2026

Peter authorized lifting the cancellation/refund holds, then explicitly authorized activating the completed, accepted payment features rather than preserving old production restrictions. Final deployed application revision: `f97db59f210f7a16c4c37cbaf1b95f4e88ee6253`. [Successful final workflow 48429859454](https://github.com/stemfra/stemfra-server/actions/runs/48429859454). Running source digest: `2fb624f2822788cf629bea192167468de3beb61b243c46547dd14b7f954ff34a`, verified against local application source.

## Enabled and verified

Production runtime readback privately matched the approved configuration, including credential/signing-secret equality. The following are true:

- WHOP_TENANT_PAYMENTS_ENABLED, WHOP_TENANT_LIVE_ENABLED, WHOP_TENANT_CHECKOUT_ENABLED and WHOP_TENANT_RECONCILER_ENABLED.
- CUSTOMER_BOOKING_MANAGEMENT_ENABLED, CUSTOMER_AUTO_REFUNDS_ENABLED and WHOP_TENANT_REFUND_QUEUE_ENABLED.
- WHOP_SAVED_CARD_ENABLED and WHOP_CARD_SETUP_ENABLED.
- WHOP_WEBSITE_PLAN_CHANGES_ENABLED and WHOP_WEBSITE_PLAN_CHANGES_PRODUCTION.

WHOP_TENANT_SANDBOX is false; the tenant flow uses the approved main-account key and dedicated signed webhook. Main tenant account/webhook and website subscription plans passed read-only provider checks. Background jobs are not disabled, so the existing reconciler starts the normal minute timer and durable queue schedules refund processing daily per merchant/currency. No worker was forced, no pending request was manually claimed and no payment, cancellation, refund, transfer, withdrawal or connected-account creation was submitted as a test.

The former production-only forced-false checks were removed for the activated features. CI now validates their actual dependencies: tenant credentials/mode, reconciler, normal background-job startup, booking-link signing secret, saved-card support and explicit main-mode plan-change configuration. Local offline release checks: 155 passed; normal CI validation, schema prerequisites, literal Compose transfer, container build, provider preflight and deployed-source verification passed. Existing development/browser/sandbox acceptance was reused, not replaced by a new production transaction.

Production had no booking-link signing secret before activation. A dedicated random secret was saved privately in GitHub Secrets and verified in deployed runtime. Preserve it across releases so emailed management links remain valid. No fixed booking-management origin override is configured; existing tenant website origins are used. The webhook resource ID is CI preflight metadata, not consumed by runtime, and was removed only from the runtime serialization whitelist to respect Hostinger's 8192-character limit. Final runtime is 8173 characters. All actual application settings and credentials remain present.

Local ignored feature settings were aligned to the accepted activation for the next local startup. Provider credentials/mode and local background-job settings were preserved; no local server/job restart occurred. The same application implementation runs in both environments, with environment-specific values injected through configuration.

## Settings still off

| Setting | Reason and scope |
| --- | --- |
| WHOP_RENEWAL_REMINDERS_ENABLED | Off in both local and production configuration. This is the separate advance-renewal email worker; its dated acceptance still records notification review/provider timing as unverified. It was not part of the completed payment transaction flows activated here. |
| WEBSITE_DOMAIN_ATTACHMENT_ENABLED | Off in both configurations. This controls automatic provider custom-domain attachment, a separate domain-provisioning rollout. Existing domain status/activation checks are retained. No domain or DNS changes were authorized or performed in this activation. |
| ONLINE_PAYMENTS_ENABLED | Off in both configurations for the legacy Stripe path, not the active Whop tenant checkout. It must not be enabled as a substitute for Whop. |
| WHOP_RECEIPT_EMAIL_ENABLED | Retired duplicate receipt-mail path; its implementation is inert. Whop owns the payment documents. This is not unfinished payment activation. |

Per-business ownership, main merchant binding, required verification, active card capability, explicit collection preference, accepted cancellation-policy snapshot and available refund funds remain normal product requirements. They are not added production-only holds. Sandbox merchant/order/refund data remain isolated from main mode. Enabling the queue does not manufacture available funds, rewrite agreed policies or bypass duplicate/unknown-outcome protection.

## Release coordination and local preservation

The activation was split into two pushes: edbf543 for management/refunds, then f97db59 for saved-card/plan changes following expanded authorization. Peter rejected this fragmented release process. Do not repeat it: finish reviewing all authorized local changes and configuration first, then perform one coordinated release. f97db59 is the single current deployed application baseline, not a second maintained implementation.

Peter separately requested `git add .` and local commits of all changes in six independent repositories: Server, CRM, Pay, AI, Business and Platform. Those local preservation commits do not establish production release of the other products. No additional push/deployment is authorized by that commit-only request. Existing unfinished product scope, acceptance limitations and external account boundaries remain recorded in each product's documents. The root workspace itself is not a Git repository.
