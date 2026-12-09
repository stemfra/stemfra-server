# Checkout reference audit

3 December 2026. Peter requested a full review of the `stemfra_client` payment step and reuse of its exact implementation. This audit covers the active website checkout, not the separate AI checkout or a repository-wide review.

## Active route and complete chain

The active `/checkout` route in both applications loads `WebsiteCheckoutEntry`, which renders `WebsiteCartPreview` with `checkout` enabled. It does not load the older `WebsiteCheckout`, `WebsiteCustomCardCheckout` or `WebsiteSandboxCheckout` implementations. Those files exist but are not the reference for this route.

The active chain is Pricing/Subscribe, cart, payment methods, billing address, quote review, provider-controlled card or wallet, payment confirmation, email verification, business/account setup and the CMS login/setup link. The API endpoints remain the established website-purchase endpoints: start, card/quote, card/confirm, status, code, cart/verify and cart/complete. Purchase state and provider verification, not the return URL, establish payment.

## Source comparison

| Area | Result |
| --- | --- |
| Checkout entry | Identical |
| Payment CSS | Identical |
| Email, first/last name, country, street, optional second line, city, state/region, postcode | BillingAddress and CountryPicker functions identical |
| Address suggestions and manual entry | CheckoutAddress, addressPlaces and Google Maps loader identical |
| Country names and region options | Identical |
| Card-network, Apple Pay and Google Pay assets | Identical |
| Wallet eligibility, buttons and submission | WalletCheckout and WalletButtons functions identical |
| Provider confirmation token and next-action/SCA helper | confirmToken identical |
| Provider card fields, Submit Payment, terms and Whop branding | Same reference controls and layout |
| Payment status polling and Check again | Original confirmation layout retained; required rejected-attempt recovery uses its existing Check again control |
| Eight-digit email verification, resend, account/business form, password controls and CMS link | VerifySandboxEmail function identical |
| SDK versions | Both use @whop/elements and @whop/elements-react 1.9.0; React versions match |

The development-only visual preview is separate from this active connected checkout. It lists additional methods as visual options and is not evidence of provider availability.

## Browser verification and correction

Read-only browser inspection of the live `https://stemfra.com/checkout/` reached the billing form and showed both Google Pay and Apple Pay. The live `https://websites.stemfra.com/checkout/?country=US` also showed both in the same browser. No billing form or payment was submitted on either production site.

Peter was correct that the real parent checkout showed both. The earlier explanation referring only to visual placeholders was incomplete. The local sandbox's Google-Pay-only display does not establish that Apple Pay was removed; the identical wallet function renders provider-reported eligibility, and both verified live origins now visibly show both options. This browser check establishes button presence, not a completed wallet payment.

Production Websites still uses the previously deployed US$299 implementation. The three-tier source changes remain local and require acceptance/release; the browser check must not be described as a production Basic/Standard/Business release.

## Necessary differences retained

- New offer data and labels for Basic/Standard/Business, matching provider plans and versions, Basic's approved business-type selection, and plan-specific AI inclusion. Billing/payment controls retain the reference design.
- Explicit Websites return origins and CMS configuration instead of sending new Websites purchases to the parent marketing origin.
- Fresh quote validation when the buyer submits, stopping if total/tax differs from the reviewed amount. This addresses the observed provider quote expiry without introducing a different payment design.
- Correct persisted provider attempt keys and conservative failure recovery in the shared API. New attempts get distinct keys; uncertain retries retain their original key. Legacy uncertain attempts are not silently replaced.
- The development entry omits StrictMode because the installed provider card component created a duplicate singleton during development. This is not a production UI change.

The added standalone Review payment total panel was removed during this audit. The existing reference heading, error area and Check again button are used for recovery. No payment method, address field, terms link, verification step or post-payment account control was removed.

## Status

The second Basic submission was rejected for a reused idempotency key; provider ledger verification found zero payments for purchase `3bfc1932-da6e-4991-9049-ea1e7767d99c`. The fix passed 18 focused tests. The latest Websites production build and 99-route prerender passed after restoring the reference confirmation layout. No subsequent payment was submitted. Payment acceptance and CMS setup remain pending; do not mark the purchase paid or bypass provider verification.

See [checkout separation](WEBSITES_CHECKOUT_SEPARATION_2026-12-03.md) for provider preparation, configuration, seed records and remaining rollout gates.
