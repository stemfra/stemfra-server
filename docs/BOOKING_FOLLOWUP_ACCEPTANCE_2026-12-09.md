# Booking follow-up acceptance, 9 December 2026

## CMS scheduling and staff assignment

Exercised the actual authenticated Main CMS calendar and booking details in localhost5180, backed by local API4059 and the shared validated Supabase RPC. Only the labelled QA booking ed013d82-ad69-4e3c-92be-78d15a7dddf8 was moved. CMS changed18 December2026 12:00 to13:00 New York, maintaining45 minutes and$40 USD due at venue. Calendar showed1 appointment,$40 booked,$0 collected,$40 outstanding. Native date/time keyboard input was needed for browser automation to commit the time field; the actual CMS preview correctly showed13:45 before save.

Created temporary qualified QA staff860cb067-0861-423b-8e39-507684d453d1 with service link and working rules, reassigned the QA booking through the CMS, then restored Peter Okeme through the same control. Found that candidate cache keys omitted current staff/site/service/end-time, so reopening could show the assigned person. Fixed the key, enforced fresh refetch and fail-closed read errors, scoped service links to tenant, and included pending-payment holds among busy appointments. Browser verified Peter was offered after the fix and restoration succeeded. Deleted only the temporary staff/rules/link after verifying no remaining assignments. Remote readback confirms temporary staff count0.

Final QA booking:18 December2026 13:00–13:45 New York (18:00–18:45UTC), original staff f02d7489-0ec1-4250-ae13-e578cca9c3c7, confirmed, payment_status none,4000 cents, USD, collect_in_person true. Cancellation reference remains17 December15:00UTC. No tenant payment order exists for this QA booking. Existing paid booking33c66388-cd9e-4e16-b280-e180a1e5ff83 is still15 December14:00UTC, confirmed and paid. Site payments_enabled is false. No charge, collection, cancellation or refund submitted.

## Mobile and delivered email link

Measured customer management route at390x844: document viewport and content widths both390px for details, team/calendar/time/review. Reviewed screenshot of staff selection and stacked confirmation controls. Reached a19 December11:00 review without saving it. Closed temporary mobile tab and reset viewport.

Read recent confirmation metadata/body from Resend privately, filtering exact approved test inbox and reschedule subject. Latest message01a25b98-518e-75eb-80bc-fee203ce0a05, created9 December16:17:18UTC, is marked delivered. Business name and1:00PM were present. Verified signed management claims bind this QA booking/site/customer and expiry equals moved start+24h. The link uses the authorised localhost5185 origin, tenant query and fragment token. Opened that actual delivered-email link through a one-use localhost redirect; browser rendered the current18 December1:00pm appointment. Never logged/stored the bearer token in documentation. Provider delivery is verified; recipient inbox reading/opening is not claimed. Resend's read endpoints: [list sent emails](https://resend.com/changelog/list-sent-emails-endpoint).

## Front Desk fixes and checks

Found preview used legacy availability despite the save core being shared. Front Desk now uses the shared scheduler for qualified staff, original duration, self-booking exclusion and available slots. It validates a proposal before showing a card, retains explicitly selected staff, and requires a server-cached10-minute preview before confirmation. Changed appointment/time/staff/metadata requires reconfirmation. Missing previews after restart cannot bypass confirmation. Ambiguous same-service bookings produce a choice rather than selecting the first. Uncertain failures ask the customer to check the management page instead of claiming unchanged state.

Updated model instructions so ordinary appointment cancellations with policy refunds use the verified cancellation flow instead of manual escalation. Standalone disputes/complaints still escalate. Instructions retain date/time/staff across confirmation. No payment/card details collected in chat.

68 isolated application tests passed, including new Front Desk selection/preview/confirmation/identity/prompt cases and automatic cancellation/refund, queue retry/deduplication/financial reconciliation tests. These use in-memory/provider doubles with sandbox configuration, not real Whop refund requests. Actual provider sandbox cancellation/refund execution was NOT performed under the standing no-refunds constraint. Prior21 native PostgreSQL concurrency cases remain valid; SQL did not change in this follow-up.

CMS typecheck, server syntax and both diff checks passed. Local API restarted with latest Front Desk code, background jobs and owner SMS disabled. No push/application deployment.

## Remaining bounds

QA business frontdesk_enabled=false. Confirmed local /api/site-chat/send returns403 before conversation/provider execution. Did not enable chat, modify its subscription or bypass entitlement gates. Live LLM/widget acceptance on an already-enabled Business-plan tenant remains unverified; rule/core tests passed. Production payments activation remains pending. No provider refund issued. CMS and delivered-email booking views retained for review.

## Front Desk payment scope clarification

Peter clarified direct Front Desk refunds are unnecessary unless card payment is part of its booking widget, and requested inspection before further edits. Inspected frontdeskBooking resolveCardRail/payAtVenueAllowed/confirmStep, FrontDeskChat PaymentCard, siteChatController completeBooking, createBookingIntent and local flag presence. A legacy Stripe Elements in-chat card/complete-booking implementation exists, but ONLINE_PAYMENTS_ENABLED is unset locally and defaultsfalse. Current Front Desk uses pay-at-venue (auto/always) or booking-page handoff when prepayment is required. The newer tenant Whop checkout is not integrated with FrontDeskChat. No charge/provider calls performed; no production flag inference from local configuration.

The direct policy-refund preview/cancellation branch and model instructions added earlier ARE present in frontdeskManage/frontdeskBrain. Recommendation: defer direct chat refund handling until a supported chat card-checkout flow is explicitly in scope; keep cancellation/rescheduling and direct paid-booking users to the secure website/email management flow. Inspection only, no application edits or rollback yet. Production payments activation pending; no refunds/appointments changed.
