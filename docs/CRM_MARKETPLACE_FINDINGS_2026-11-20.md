## 2026-11-20: Requested 12-business photo refresh blocked by Apify authentication

Peter authorized refreshing the exact 12 real marketplace businesses and verifying CRM/marketplace images. Verified configured Supabase project is the expected acxepovfklgthxmteqxr; captured a private before-refresh backup at /tmp/stemfra-twelve-before-photo-refresh.json. Every lookup failed with Apify authentication error before any refresh write. A subsequent read-only /v2/users/me check returned HTTP 401. No returned photos, CRM refresh writes, data replacements, publication or deployment. Category images remain. Only server .env has an Apify credential in the checked repositories; the template specifies the admin@stemfra.com Apify account. A valid APIFY_TOKEN in the ignored server .env is needed before retrying; never paste it into chat.

Results: /tmp/stemfra-twelve-photo-results.json. Narrow retry script: /tmp/refresh-marketplace-twelve.cjs. Local acceptance API adapter now supports reading photo URLs from the authorized 12-record snapshot through the production photo projection, but its running process has not been restarted. After credentials are fixed, rerun the bounded refresh, restart only isolated API4016 with its existing mixed-data directory, then verify actual CRM and marketplace photos; those browser checks remain outstanding.

## 2026-11-20: Apify business photo retention implemented locally

The server lookup now requests `maxImages: 1` with image authors and reviews disabled. `placePhoto` normalizes the documented `imageUrl`, `imageUrls` and `images[].imageUrl` output, retaining only one HTTPS Google-hosted business photo URL. No reviewer images or author data are retained. Apify may return no image; the category fallback remains.

CRM refresh saves the URL on the existing `leads.raw_signal` snapshot and merges it into an existing exact-place `leadgen_places.record` for cached onboarding reuse. Sparse refreshes retain a prior exact-place photo. Known Google place IDs must match before a lead is refreshed. No new schema, media store or lead/client status was introduced. Cached lookup stays free; staff can use the existing full-record refresh action to fetch a missing photo.

CRM Business info displays the saved photo above the existing identity fields. After existing publication/completeness gates, unclaimed Google-sourced marketplace profiles resolve a photo from the lead with the exact existing source URL; only the validated photo is added to the public projection. Owner/curated images take priority. No CRM snapshot is exposed publicly, no photos are copied into marketplace persistence, and lookup failure leaves the category fallback available. Marketplace card/profile image-load failures also fall back to the category photo.

Validation: 11 lookup/photo/country tests and 16 marketplace/database tests passed. Marketplace typecheck/build and CRM lint/build passed with existing warnings. Photo-priority checks passed for saved cover, saved gallery and category fallback. CRM UI verified using the actual Business info component with an isolated fixture and mocked refresh, without authentication, database writes or Twilio. Evidence: `stemfra_platform/docs/marketplace/evidence/crm-photo-fixture-2026-11-20.jpg`.

No live Apify run, lead backfill, n8n workflow update, shared DB mutation, push or deployment was performed. Existing 12 real preview records still have category defaults until refreshed data is imported. Production marketplace migration/activation remains gated. Apify's current input schema lists image extraction as an additional-place-details charge; no old fixed-cost assumption is retained. Reference: https://apify.com/compass/crawler-google-places/input-schema and documented output at https://apify.com/compass/crawler-google-places.

2026-11-20 photo audit: Live read-only CRM Places query for the 12 displayed prospects found imagesCount only, no photo/image URLs. googlePlacesFinder requests maxImages: 0; leadGoogleRefresh explicitly normalizes facts without photos. Added presentation-only category photo defaults in marketplace data.ts, reusing existing stock assets. Actual imageUrl/profile photos take priority; category defaults reach both cards and shared SmartSiteView gallery with illustrative alt text, without writing stock images to CRM/business records. Browser verified all 19 card images loaded and Fade & Blade profile hero loaded. Marketplace build passed. No scrape, remote write or deployment.

## 2026-11-20: Populated local catalogue and expanded discovery grid

Current verification supersedes the earlier empty-cohort notes below. Reviewed 20 saved CRM/Google records and selected 12 with phone, address, full weekly hours and explicitly named services in their saved descriptions. Services were copied as reviewed names-only entries with source text retained in the local import; no invented menus or fresh scrape. September snapshots are not freshly verified business facts. This is a local preview, not public publication approval or a production sync pipeline.

The isolated API on localhost:4016 uses `/tmp/stemfra-marketplace-mixed-20261120` and `/tmp/stemfra-complete-prospects-20261120.json`. It serves 12 real prospects plus seven visible development fixtures. Fixture profile `is_test` maps through public `isTest` to the existing frontend `sample` identifier. Completeness checks remain in place; no shared database changes, billing changes, push or deployment.

Explore businesses now uses Tidy's four-column grid pattern with existing Stemfra cards: 19 cards in five desktop rows; three/two/one columns at smaller widths. Homepage carousel arrows removed; Recently viewed remains below the entire grid. Browser verified 19 cards, five rows and no desktop/390px horizontal overflow. Marketplace typecheck/build passed (existing bundle-size warning); server tests passed 16/16. Evidence: `stemfra_platform/docs/marketplace/evidence/explore-grid-2026-11-20.jpg`.

## 2026-11-20: Require complete prospect profiles

Peter requires phone, address, named services and opening hours before displaying CRM prospects. Public list and direct detail routes now enforce this for unclaimed profiles; all seven days must be supplied (closed days accepted). The five imported records lack structured services and are hidden, not deleted. Heading corrected to Opening Hours. Preserve reference headings exactly when cloning; do not paraphrase unless Peter requests it. No shared database changes.

# CRM prospects and marketplace: verified findings, 20 November 2026

## Scope and decision

Read-only source and database audit followed by Peter-authorized local prospect preview. No shared database writes, fresh Apify scrape, remote publication, ownership migration, billing, payments or deployment. The five selected records are September 17 snapshots, not freshly verified business facts. Public source approval remains open.

## Existing schema and workflows

- CRM sales progress already uses lead stage. Contacts already have `type` lead/client. The earlier suggestion to add another prospect/registered status is withdrawn. Contact type alone does not prove site ownership or booking readiness.
- Existing relationships include leads.company_id/contact_id, deals lead/company/contact references, sites.company_id/owner_contact_id and contacts.auth_user_id. Reuse these instead of a parallel identity system.
- CRM Convert to Deal in `stemfra-ops/src/hooks/useLeads.js` already reuses/links contacts and companies and creates a deal.
- `lib/onboardSite.js` currently creates a company during onboarding, even with contact reuse. Claim completion in `routes/claim.js` updates lead stage/won/outreach/engagement/contact linkage but does not complete company_id linkage. This is a reconciliation gap, not justification for duplicate schemas.
- Existing site ownership checks resolve owner_contact_id to auth_user_id, with active staff checks. Google `claimed` only describes Google ownership and must never grant Stemfra ownership.
- Local marketplace migrations already define draft/published/suppressed, source approval, owner visibility, claimed and booking_enabled. Bookability additionally requires a linked site. These remain independent existing controls, not new proposed statuses.

## Database observations from this audit

355 leads, 354 not marked test; 343 lead snapshots. No lead company_id/contact_id links populated at query time. 671 Places rows, 333 linked to leads. There were 30 sites with company and owner-contact links and 3 deals without lead/company links. Of 18 contacts, 13 were type lead (11 authenticated, 9 site owners), and 5 type client (5 authenticated, 1 site owner). These counts include mixed historical/test data and do not establish paid customer status.

Non-test lead/snapshot coverage: 344 business names, 352 lead phones, 14 emails; 340 snapshot addresses, 341 coordinates, 322 opening-hours records, 308 cities, 285 neighbourhoods, 341 categories, 202 descriptions, 62 websites, 25 Instagram and 21 Facebook values. Coverage is not correctness or publication approval.

## Google/Apify prefill

`lib/placesLookup.js` already maps saved Places records into candidate business details. `lib/googlePlacesFinder.js` supplies the existing hours converter and provider lookup. The server find path is database-first with a 120-day freshness window, followed by Apify when allowed. Current onboarding uses cached-only lookup and browser Google lookup; an older hook is not evidence that the current wizard always launches Apify.

`controllers/cms/googleProfileController.js` applies hours, missing socials and GBP metadata. Wizard saves handle name/address/phone. Existing use flow leaves lead notes/reasons identifying tenant use, but those text markers do not replace durable company/contact/site relationships.

Stored records contain image counts, not image URLs, and no structured service menus. Existing actor settings request zero images and reviews. Do not turn categories or descriptions into invented services, prices, staff or appointment availability.

## Implemented local preview

Five selected records: Top Liner Hair and Beauty Salon, Mala’s Beauty Studio, Chrystals Beauty Boutique, Salon MAE and Uppercuts Barbers & Stylists. All remain unclaimed with online booking disabled. Names, category mapping, full address, phone, description, coordinates and converted hours populate the existing catalogue/profile UI. Unknown photos and service menus remain empty. Other sampled rows had weak/stale descriptions or differing contact numbers and were excluded from this small cohort.

The external input is `/tmp/stemfra-prospects-20261120.json`; local PGlite data is `/tmp/stemfra-marketplace-prospects-20261120`. Neither is committed. Optional `MARKETPLACE_TEST_PROSPECTS_FILE` on the isolated host seeds a new local database using existing lead UUIDs; this is not a production sync/import implementation. Local published/source-approved flags exist only to exercise the real gated router, not to assert permission for public launch. Private CRM notes, contacts, email and consent were not imported.

Run from server with PORT=4016, MARKETPLACE_TEST_ORIGIN=http://localhost:5186, MARKETPLACE_TEST_DATA_DIR pointing to the directory above, and MARKETPLACE_TEST_PROSPECTS_FILE pointing to the input, then `node tests/marketplace-local.cjs`. Existing fixture database is preserved separately.

Unclaimed public projection now permits bounded description/hours/photos and names-only services, excluding staff, private fields and prices. SmartSiteView reuses its existing dialog for Call to book, selectable phone, Copy number, copied feedback and optional tel link. Clipboard denial has a local copy fallback. Registered booking flow is unchanged.

## Acceptance and next gate

14 server tests passed, including public projection and publication/ownership boundaries. Marketplace typecheck/production build passed with existing bundle-size warning. Browser verified five homepage cards, real profile description/address/hours, desktop and 390px phone popup, copied clipboard value, Escape dismissal and no mobile horizontal overflow. No phone call was placed.

Next architecture work remains an agreed plan: reconcile existing lead/contact/company/site links, define reviewed publication selection and idempotent source linkage, then feed the existing public listing projection. Do not implement another CRM-to-client channel or status model. This local preview does not complete continuous CRM synchronization or public source approval.

## Shared CMS confirmation, 2026-11-20

Inspected `stemfra_platform/stemfra_cms/src/pages/MarketplacePage.tsx`, its existing `/marketplace` route, and `stemfra_server/lib/marketplaceSite.js`. Marketplace already uses the existing CMS for listing visibility and directs owners to the existing website setup for services, team, photos and business information. Claimed profiles hydrate from the linked site and its existing content tables/sections. Keep those shared editors and records; do not build another marketplace content CMS. Marketplace visibility/review controls remain specific to discovery. Unclaimed prospects remain CRM-managed until linked through the existing claim/client workflow. This was a source-code check, not an authenticated CMS save-flow test.

## 2026-11-20: Apify credential restored and real photos verified

The updated server `APIFY_TOKEN` authenticates successfully (HTTP 200). Refreshed the exact 12 existing marketplace leads through the existing forced Google refresh. Seven returned exact-place photos: Top Liner Hair and Beauty Salon, Mala’s Beauty Studio, The Royal Barber, The Lion Grooming Room, Kings Grooming, Magic Scissors and Zain’s Barbers. Fade & Blade Rainham, Jay&zee barbers, G.E.N.T. and Hadi’s Barbers were unmatched; Head Zone timed out after the built-in retry. Those five retain category images and existing records.

Fresh database readback confirmed all seven photo URLs in both `leads.raw_signal` and the matching `leadgen_places.record`. Fields outside the existing refresh patch were unchanged, including sales/ownership data. Backups and per-business outcomes are private, ignored files under `stemfra_server/backups/marketplace-preview/` (`before.json`, `after.json`, `results.json`, `verification.json`, `prospects.json`). This durable directory replaces the cleared `/tmp` preview data. The local catalogue retains 12 real prospects and seven identified development fixtures; reviewed service names and original preview facts remain unchanged apart from photo enrichment.

Restarted marketplace on localhost:5186 (`npm run dev:marketplace`, session59543) and isolated acceptance API on localhost:4016 (session60885). API command from server: `PORT=4016 MARKETPLACE_TEST_ORIGIN=http://localhost:5186 MARKETPLACE_TEST_DATA_DIR="$PWD/backups/marketplace-preview/database" MARKETPLACE_TEST_PROSPECTS_FILE="$PWD/backups/marketplace-preview/prospects.json" node tests/marketplace-local.cjs`. Do not start the full server just for this preview because it has unrelated background integrations.

Browser verification: all 19 homepage card images loaded; seven use actual Google photos. All seven real-photo business page heroes loaded; Top Liner gallery also loaded. The actual CRM Business info component rendered all seven saved photos in a read-only local harness on localhost:4017 (session18874), using fresh database-exported records and a disabled refresh hook. This verifies the CRM component, not an authenticated deployed CRM session. Evidence: `stemfra_platform/docs/marketplace/evidence/real-photo-profile-2026-11-20.png` and `crm-real-photo-2026-11-20.png`. No application source changes, deployment or public marketplace activation in this turn. Existing migration/publication gates remain.

CMS confirmed in code: existing `stemfra_cms/src/pages/MarketplacePage.tsx` provides visibility settings and directs owners to existing website content editors. `lib/marketplaceSite.js` hydrates claimed listings from the linked site/content records. Reuse the Smart Website CMS; do not duplicate content forms or storage. Unclaimed prospects remain CRM-managed until claimed. No authenticated CMS save-flow test was performed.
