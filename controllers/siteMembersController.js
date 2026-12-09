// Public member-account endpoints (System B / Phase 2d). After a member signs in
// via magic link, the template calls /claim with their Supabase JWT; we verify
// it, then link (or create) their site_customers row by VERIFIED email and stamp
// auth_user_id — so the member's RLS policies can then read their own data.
// Service-role client (bypasses RLS) is required to set auth_user_id.
// Single-var supabase require per convention.
const supabase = require('../config/supabase');
const { sendCancellationEmails, sendRescheduleEmails } = require('../lib/bookingEmails');
const { stripe } = require('../config/stripe');
const { logSiteActivity } = require('../lib/activity');
const { DateTime } = require('luxon');

async function getMemberFromToken(req) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return null;
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user?.email) return null;
  return data.user;
}

// Pay-at-venue subs have no Stripe subscription behind them.
const isVenueSub = (sub) => sub.collection_mode === 'venue' || !sub.stripe_subscription_id;

// Best-effort owner bell when a member self-cancels (the "no front desk" value —
// the owner should know to expect the member to lapse). Never throws.
async function notifyOwnerMemberCanceled(sub, memberEmail) {
  try {
    await supabase.from('cms_notifications').insert([{
      site_id: sub.site_id, type: 'member_canceled', category: 'operations',
      title: 'A member canceled their membership',
      body: `${memberEmail || 'A member'} canceled at the end of their current period.`,
      href: '/memberships', metadata: { subscription_id: sub.id },
    }]);
  } catch (e) { console.warn('[siteMembers] owner cancel notification failed:', e.message); }
}

/**
 * POST /api/site-members/claim  { siteId }
 * Links the signed-in member to their site_customers record by verified email
 * (creating one if they have no prior booking). Returns the member's profile.
 */
async function claim(req, res) {
  try {
    const user = await getMemberFromToken(req);
    if (!user) return res.status(401).json({ success: false, message: 'Not signed in.' });
    const { siteId } = req.body || {};
    if (!siteId) return res.status(400).json({ success: false, message: 'Missing siteId.' });

    const { data: site } = await supabase.from('sites').select('id, status').eq('id', siteId).single();
    if (!site || site.status !== 'live') return res.status(404).json({ success: false, message: 'Site not available.' });

    const { data: rows } = await supabase
      .from('site_customers')
      .select('id, email, first_name, last_name, phone, auth_user_id, metadata')
      .eq('site_id', siteId).ilike('email', user.email).limit(1);
    let cust = rows?.[0] || null;

    if (cust) {
      if (!cust.auth_user_id) {
        await supabase.from('site_customers').update({ auth_user_id: user.id }).eq('id', cust.id);
      } else if (cust.auth_user_id !== user.id) {
        return res.status(409).json({ success: false, message: 'This email is linked to another account.' });
      }
    } else {
      const { data: created } = await supabase
        .from('site_customers')
        .insert({ site_id: siteId, email: user.email, auth_user_id: user.id })
        .select('id, email, first_name, last_name, phone').single();
      cust = created;
    }

    res.json({
      success: true,
      customer: { id: cust.id, email: cust.email, firstName: cust.first_name, lastName: cust.last_name, phone: cust.phone },
      suspended: !!cust.metadata?.suspended,
    });
  } catch (err) {
    console.error('[siteMembers.claim]', err.message);
    res.status(500).json({ success: false, message: 'Could not load your account.' });
  }
}

/**
 * POST /api/site-members/billing-portal  { siteId, returnUrl }
 * Opens the Stripe Customer Portal for the member (update card, view invoices).
 * The member's Stripe customer lives on the PLATFORM account (destination subs).
 */
async function billingPortal(req, res) {
  try {
    if (!stripe) return res.status(503).json({ success: false, message: 'Billing is not configured.' });
    const user = await getMemberFromToken(req);
    if (!user) return res.status(401).json({ success: false, message: 'Not signed in.' });
    const { siteId, returnUrl } = req.body || {};
    if (!siteId) return res.status(400).json({ success: false, message: 'Missing siteId.' });

    const { data: custRows } = await supabase
      .from('site_customers').select('id').eq('site_id', siteId).ilike('email', user.email).limit(1);
    const customerId = custRows?.[0]?.id;
    if (!customerId) return res.status(404).json({ success: false, message: 'No account found.' });

    const { data: subRows } = await supabase
      .from('site_subscriptions').select('stripe_customer_id')
      .eq('site_id', siteId).eq('customer_id', customerId)
      .not('stripe_customer_id', 'is', null).limit(1);
    const stripeCustomer = subRows?.[0]?.stripe_customer_id;
    if (!stripeCustomer) return res.status(400).json({ success: false, message: 'No billing to manage yet.' });

    const session = await stripe.billingPortal.sessions.create({
      customer: stripeCustomer,
      return_url: (returnUrl || `https://stemfra.com/account`).split('?')[0],
    });
    res.json({ success: true, url: session.url });
  } catch (err) {
    console.error('[siteMembers.billingPortal]', err.message);
    res.status(500).json({ success: false, message: err.message || 'Could not open billing.' });
  }
}

/**
 * POST /api/site-members/cancel-booking  { bookingId }
 * A member cancels their OWN upcoming appointment. Agreed policy records the
 * refund due; the owner confirms money movement through existing refund controls; membership cancellation is owner-managed elsewhere.
 */
/**
 * Cancel core. Takes an ALREADY-VERIFIED member ({ id, email }) rather than a
 * request, so the Front Desk chat can reuse it without a second HTTP hop and
 * without re-implementing the ownership, status and past-date guards, or
 * forgetting the audit row and the cancellation emails.
 * @returns { ok, code?, message? }
 */
async function cancelBookingCore({ bookingId, member, preview = false, expectedRefundCents }) {
  const user = member;
  if (!user) return { ok: false, code: 401, message: 'Not signed in.' };
  if (!bookingId) return { ok: false, code: 400, message: 'Missing bookingId.' };

  const { data: b } = await supabase
    .from('site_bookings').select('id, site_id, customer_id, starts_at, status, metadata, payment_status, amount_cents').eq('id', bookingId).single();
  if (!b) return { ok: false, code: 404, message: 'Booking not found.' };

  const { data: cust } = await supabase
    .from('site_customers').select('auth_user_id, email').eq('id', b.customer_id).single();
  const owns = cust && (cust.auth_user_id === user.id || !!user.email && !!cust.email && cust.email.toLowerCase() === user.email.toLowerCase());
  if (!owns) return { ok: false, code: 403, message: 'Not your booking.' };

  const automatic=process.env.CUSTOMER_AUTO_REFUNDS_ENABLED==='true';
  if(b.status==='canceled'&&b.metadata?.cancellation_policy_decision?.kind==='customer_cancel'){
    if(!preview&&automatic&&b.metadata.automatic_cancellation_refund){try{await require('../lib/tenantPayments/automaticCancellationRefund').enqueueCancellationRefund({db:supabase,cfg:require('../lib/tenantPayments/config').config(),booking:b});}catch{/* pending outbox is retried by the queue sweep */}}
    return {ok:true,booking:b,alreadyCanceled:true,refund:b.metadata.cancellation_policy_decision};
  }
  if (b.status !== 'confirmed') return { ok: false, code: 400, message: 'This booking can no longer be canceled.' };
  if (new Date(b.starts_at).getTime() <= Date.now()) return { ok: false, code: 400, message: 'Past appointments cannot be canceled.' };

  let refund=null,cancellationChanged=true;
  if(b.metadata?.online_refund_policy&&b.metadata?.refund_policy_accepted_at){
    const policy=require('../lib/tenantPayments/cancellationPolicy').createCancellationPolicy({db:supabase});
    const agreed=await policy.load(b.id,b.site_id);
    refund=policy.preview(agreed,{kind:'customer_cancel'});
    if(preview)return {ok:true,refund};
    let cfg=null;
    if(automatic){cfg=require('../lib/tenantPayments/config').config();if(!cfg?.refundQueueEnabled)throw Object.assign(Error('Automatic cancellation refunds are temporarily unavailable. Please try again.'),{status:503});}
    let recorded;
    try{recorded=await policy.record(b,{kind:'customer_cancel',expectedRefundCents,automatic},user.email);}
    catch(error){
      // A concurrent click may have committed the same decision. Reload and
      // return that decision instead of creating a new financial obligation.
      const fresh=await policy.load(b.id,b.site_id);
      if(fresh.status!=='canceled'||fresh.metadata?.cancellation_policy_decision?.kind!=='customer_cancel')throw error;
      recorded={booking:fresh,decision:policy.preview(fresh,{kind:'customer_cancel'}),newlyRecorded:false};
    }
    refund=recorded.decision;
    cancellationChanged=recorded.newlyRecorded!==false;
    if(automatic){try{refund.automaticRefund=await require('../lib/tenantPayments/automaticCancellationRefund').enqueueCancellationRefund({db:supabase,cfg,booking:recorded.booking});}catch{refund.automaticRefund={state:'pending'};}}
  }else{
    if(automatic&&['paid','refunded'].includes(b.payment_status))return {ok:false,code:409,message:'This historical payment has no accepted cancellation policy. Please contact the business to arrange its refund.'};
    if(preview)return {ok:true,refund:null};
    const updated=await supabase.from('site_bookings').update({ status: 'canceled' }).eq('id', b.id).eq('status','confirmed').select('id').maybeSingle();
    if(updated.error)throw updated.error;
    cancellationChanged=!!updated.data;
  }
  if(!cancellationChanged)return {ok:true,booking:b,refund,alreadyCanceled:true};
  await logSiteActivity({
    siteId: b.site_id, actorName: user.email,
    action: 'booking_canceled_by_member', entityType: 'site_booking', entityId: b.id,
  });
  sendCancellationEmails(b.id, { canceledByBusiness: false }).catch(() => {});
  return { ok: true, booking: b, refund };
}

async function cancelBooking(req, res) {
  try {
    const user = await getMemberFromToken(req);
    if (!user) return res.status(401).json({ success: false, message: 'Not signed in.' });
    const r = await cancelBookingCore({ bookingId: (req.body || {}).bookingId, member: user, preview:req.body?.preview===true, expectedRefundCents:req.body?.expectedRefundCents });
    if (!r.ok) return res.status(r.code || 500).json({ success: false, message: r.message });
    return res.json({ success: true, refund:r.refund });
  } catch (err) {
    console.error('[siteMembers.cancelBooking]', err.message);
    return res.status(err.status||500).json({ success: false, message: err.status?err.message:'Could not cancel.' });
  }
}

async function cancelSubscription(req, res) {
  try {
    const user = await getMemberFromToken(req);
    if (!user) return res.status(401).json({ success: false, message: 'Not signed in.' });
    const { subscriptionId, reasons, feedback } = req.body || {};
    if (!subscriptionId) return res.status(400).json({ success: false, message: 'Missing subscriptionId.' });

    const { data: sub } = await supabase
      .from('site_subscriptions').select('id, site_id, customer_id, collection_mode, stripe_subscription_id, status, cancel_at_period_end, metadata').eq('id', subscriptionId).single();
    if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found.' });

    const { data: cust } = await supabase
      .from('site_customers').select('auth_user_id, email').eq('id', sub.customer_id).single();
    const owns = cust && (cust.auth_user_id === user.id || (cust.email || '').toLowerCase() === user.email.toLowerCase());
    if (!owns) return res.status(403).json({ success: false, message: 'Not your membership.' });

    const venue = isVenueSub(sub);
    // Ended/pending subs can't be self-canceled from the portal.
    if (['canceled', 'expired', 'pending'].includes(sub.status)) return res.status(400).json({ success: false, message: 'This membership cannot be canceled.' });
    if (!venue && !stripe) return res.status(503).json({ success: false, message: 'Billing is not configured.' });

    const cleanReasons = Array.isArray(reasons) ? reasons.filter(r => typeof r === 'string').slice(0, 10) : [];
    const cleanFeedback = (typeof feedback === 'string' ? feedback : '').trim().slice(0, 1000) || null;

    // Venue: DB-only (no billing to stop). Stripe: mirror to Stripe first.
    if (!venue) await stripe.subscriptions.update(sub.stripe_subscription_id, { cancel_at_period_end: true });
    await supabase.from('site_subscriptions').update({
      cancel_at_period_end: true,
      metadata: { ...(sub.metadata || {}), cancel_reasons: cleanReasons, cancel_feedback: cleanFeedback, canceled_by_member_at: new Date().toISOString() },
    }).eq('id', sub.id);
    await logSiteActivity({
      siteId: sub.site_id, actorName: user.email,
      action: 'subscription_canceled_by_member', entityType: 'site_subscription', entityId: sub.id,
      details: { reasons: cleanReasons, feedback: cleanFeedback },
    });
    if (venue) await notifyOwnerMemberCanceled(sub, user.email); // owner has no Stripe/webhook signal for venue subs
    res.json({ success: true });
  } catch (err) {
    console.error('[siteMembers.cancelSubscription]', err.message);
    res.status(500).json({ success: false, message: 'Could not cancel.' });
  }
}

/**
 * POST /api/site-members/reactivate-subscription  { subscriptionId }
 * A member changes their mind during the cancellation window — clears the pending
 * cancellation so the membership keeps renewing. (If it has already fully ended,
 * they re-subscribe via the memberships page instead.)
 */
async function reactivateSubscription(req, res) {
  try {
    const user = await getMemberFromToken(req);
    if (!user) return res.status(401).json({ success: false, message: 'Not signed in.' });
    const { subscriptionId } = req.body || {};
    if (!subscriptionId) return res.status(400).json({ success: false, message: 'Missing subscriptionId.' });

    const { data: sub } = await supabase
      .from('site_subscriptions').select('id, site_id, customer_id, collection_mode, stripe_subscription_id, status, metadata').eq('id', subscriptionId).single();
    if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found.' });

    const { data: cust } = await supabase
      .from('site_customers').select('auth_user_id, email').eq('id', sub.customer_id).single();
    const owns = cust && (cust.auth_user_id === user.id || (cust.email || '').toLowerCase() === user.email.toLowerCase());
    if (!owns) return res.status(403).json({ success: false, message: 'Not your membership.' });

    const venue = isVenueSub(sub);
    // Only an active (not fully ended) membership can be un-canceled.
    if (['canceled', 'expired', 'pending'].includes(sub.status)) {
      return res.status(400).json({ success: false, message: 'This membership has ended — please re-subscribe.' });
    }
    if (!venue && !stripe) return res.status(503).json({ success: false, message: 'Billing is not configured.' });

    if (!venue) await stripe.subscriptions.update(sub.stripe_subscription_id, { cancel_at_period_end: false });
    const md = { ...(sub.metadata || {}) };
    delete md.cancel_reasons; delete md.cancel_feedback; delete md.canceled_by_member_at;
    await supabase.from('site_subscriptions').update({ cancel_at_period_end: false, metadata: md }).eq('id', sub.id);
    await logSiteActivity({
      siteId: sub.site_id, actorName: user.email,
      action: 'subscription_reactivated_by_member', entityType: 'site_subscription', entityId: sub.id,
    });
    res.json({ success: true });
  } catch (err) {
    console.error('[siteMembers.reactivateSubscription]', err.message);
    res.status(500).json({ success: false, message: 'Could not reactivate.' });
  }
}

/**
 * POST /api/site-members/reschedule-booking  { bookingId, date, time }
 * A member moves their own upcoming appointment to a new day/time (same coach +
 * service). Re-checks the coach is free at the new slot before saving.
 */
/** Reschedule core. Same contract and reasoning as cancelBookingCore. */
async function rescheduleBookingCore({ bookingId, date, time, teamMemberId,expectedStartsAt, member }) {
  const user = member;
  if (!user) return { ok: false, code: 401, message: 'Not signed in.' };
  if (!bookingId || !date || !time) return { ok: false, code: 400, message: 'Missing bookingId, date or time.' };

  const { data: b } = await supabase
    .from('site_bookings')
    .select('id, site_id, customer_id, team_member_id, service_id, starts_at, status, duration_minutes, metadata, class_session_id')
    .eq('id', bookingId).single();
  if (!b) return { ok: false, code: 404, message: 'Booking not found.' };

  const { data: cust } = await supabase
    .from('site_customers').select('auth_user_id, email, metadata').eq('id', b.customer_id).single();
  const owns = cust && (cust.auth_user_id === user.id || !!user.email && !!cust.email && cust.email.toLowerCase() === user.email.toLowerCase());
  if (!owns) return { ok: false, code: 403, message: 'Not your booking.' };
  if(b.class_session_id)return {ok:false,code:409,message:'Please cancel and book a new class session.'};
  if (cust.metadata?.suspended) return { ok: false, code: 403, message: 'This account is suspended. Please contact us.' };
  if (b.status !== 'confirmed') return { ok: false, code: 400, message: 'This booking can no longer be changed.' };
  if (new Date(b.starts_at).getTime() <= Date.now()) return { ok: false, code: 400, message: 'Past appointments cannot be rescheduled.' };

  const engine=require('../lib/bookingReschedule').createBookingReschedule({db:supabase,bookings:require('./bookingController')});
  const full=await engine.load(b.id,b.site_id),result=await engine.save(full,{date,time,teamMemberId,expectedStartsAt});
  if(result.changed){
    await logSiteActivity({siteId:b.site_id,actorName:user.email,action:'booking_rescheduled_by_member',entityType:'site_booking',entityId:b.id,details:{new_starts_at:result.proposed.startsAt,new_team_member_id:result.proposed.teamMemberId}}).catch(()=>{});
    sendRescheduleEmails(b.id,{oldStartsAtISO:b.starts_at}).catch(()=>{});
  }
  return {ok:true,booking:result.booking,startsAt:result.proposed.startsAt};
}

async function rescheduleBooking(req, res) {
  try {
    const user = await getMemberFromToken(req);
    if (!user) return res.status(401).json({ success: false, message: 'Not signed in.' });
    const { bookingId, date, time,teamMemberId,expectedStartsAt } = req.body || {};
    const r = await rescheduleBookingCore({ bookingId, date, time,teamMemberId,expectedStartsAt, member: user });
    if (!r.ok) return res.status(r.code || 500).json({ success: false, message: r.message });
    return res.json({ success: true });
  } catch (err) {
    console.error('[siteMembers.rescheduleBooking]', err.message);
    return res.status(500).json({ success: false, message: 'Could not reschedule.' });
  }
}

/**
 * GET /api/site-members/activity?siteId=  — the member's own account history
 * (membership + booking actions they took), read from site_activity by their
 * verified email.
 */
async function memberActivity(req, res) {
  try {
    const user = await getMemberFromToken(req);
    if (!user) return res.status(401).json({ success: false, message: 'Not signed in.' });
    const siteId = req.query.siteId;
    if (!siteId) return res.status(400).json({ success: false, message: 'Missing siteId.' });
    const { data } = await supabase
      .from('site_activity')
      .select('id, action, details, created_at')
      .eq('site_id', siteId).ilike('actor_name', user.email)
      .order('created_at', { ascending: false }).limit(20);
    res.json({ success: true, events: data || [] });
  } catch (err) {
    console.error('[siteMembers.memberActivity]', err.message);
    res.status(500).json({ success: false, message: 'Could not load activity.' });
  }
}

module.exports = { claim, billingPortal, cancelBooking, cancelBookingCore, rescheduleBookingCore, cancelSubscription, reactivateSubscription, rescheduleBooking, memberActivity };
