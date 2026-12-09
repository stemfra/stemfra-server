// CMS booking notifications (N1) — /api/cms/bookings
//
// Reschedules and staff changes use the shared server scheduling engine.
// Other status changes retain their existing notification tail.
const express = require('express');
const supabase = require('../../config/supabase');
const { requireCmsAuth, verifySiteOwnership } = require('../../middleware/cmsAuth');
const { sendCancellationEmails, sendRescheduleEmails, resendConfirmation } = require('../../lib/bookingEmails');
const { sendNoShow } = require('../../lib/lifecycleEmails');
const { adjustBooking } = require('../../controllers/cms/bookingsController');

const router = express.Router();
router.use(requireCmsAuth);

// Shared customer/admin scheduling rules; no direct browser write for moves/swaps.
router.post('/reschedule',async(req,res)=>{try{
 const {siteId,bookingId,newStartsAt,newTeamMemberId,oldStartsAt,reason}=req.body||{};
 if(!await verifySiteOwnership(req.cmsUser.id,siteId))return res.status(403).json({error:'Not your site.'});
 const engine=require('../../lib/bookingReschedule').createBookingReschedule({db:supabase,bookings:require('../../controllers/bookingController')});
 const b=await engine.load(bookingId,siteId),result=await engine.save(b,{startsAt:newStartsAt,teamMemberId:newTeamMemberId,expectedStartsAt:oldStartsAt},{admin:true});
 if(result.changed){
  await require('../../lib/activity').logSiteActivity({siteId,actorName:req.cmsUser.email,action:result.booking.starts_at===b.starts_at?'staff_reassigned':'rescheduled',entityType:'site_booking',entityId:b.id,details:{old_starts_at:b.starts_at,new_starts_at:result.booking.starts_at,new_team_member_id:result.booking.team_member_id,reason:typeof reason==='string'?reason.slice(0,1000):null}}).catch(()=>{});
  sendRescheduleEmails(b.id,{oldStartsAtISO:b.starts_at}).catch(()=>{});
 }
 res.json({booking:result.booking});
 }catch(e){res.status(e.status||503).json({error:e.status?e.message:'Could not reschedule safely. Please reload and try again.'});}});

// PATCH /api/cms/bookings/:bookingId/adjust — change delivered service/price/duration (task 60).
router.patch('/:bookingId/adjust', adjustBooking);

// POST /api/cms/bookings/notify { siteId, bookingId, event: 'canceled'|'rescheduled', oldStartsAt? }
router.post('/notify', async (req, res) => {
  try {
    const { siteId, bookingId, event, oldStartsAt } = req.body || {};
    const site = await verifySiteOwnership(req.cmsUser.id, siteId);
    if (!site) return res.status(403).json({ error: 'You do not have access to this site.' });
    if (!bookingId || !['canceled', 'rescheduled', 'no_show'].includes(event)) {
      return res.status(400).json({ error: 'bookingId and a valid event are required.' });
    }

    // The booking must belong to the verified site (never email across tenants).
    const { data: b } = await supabase
      .from('site_bookings').select('id, site_id').eq('id', bookingId).maybeSingle();
    if (!b || b.site_id !== siteId) return res.status(404).json({ error: 'Booking not found on this site.' });

    let result;
    if (event === 'canceled') result = await sendCancellationEmails(bookingId, { canceledByBusiness: true });
    else if (event === 'rescheduled') result = await sendRescheduleEmails(bookingId, { oldStartsAtISO: oldStartsAt || null });
    else result = { client: await sendNoShow(bookingId) }; // no_show
    res.json({ ok: true, sent: result });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/cms/bookings/resend-confirmation { siteId, bookingId }
// Owner tool: re-send the booking/class confirmation to the customer.
router.post('/resend-confirmation', async (req, res) => {
  try {
    const { siteId, bookingId } = req.body || {};
    const site = await verifySiteOwnership(req.cmsUser.id, siteId);
    if (!site) return res.status(403).json({ error: 'You do not have access to this site.' });
    if (!bookingId) return res.status(400).json({ error: 'bookingId is required.' });

    const { data: b } = await supabase
      .from('site_bookings').select('id, site_id').eq('id', bookingId).maybeSingle();
    if (!b || b.site_id !== siteId) return res.status(404).json({ error: 'Booking not found on this site.' });

    const sent = await resendConfirmation(bookingId);
    if (!sent) return res.status(422).json({ error: 'Could not send — the customer has no email on file.' });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/cms/bookings/cancel-class-session { siteId, sessionId }
// Owner tool: cancel a whole class session — mark the session + every confirmed
// booking canceled, and email each enrolled customer. Best-effort emails.
router.post('/cancel-class-session', async (req, res) => {
  try {
    const { siteId, sessionId } = req.body || {};
    const site = await verifySiteOwnership(req.cmsUser.id, siteId);
    if (!site) return res.status(403).json({ error: 'You do not have access to this site.' });
    if (!sessionId) return res.status(400).json({ error: 'sessionId is required.' });

    const { data: session } = await supabase
      .from('site_class_sessions').select('id, site_id, status').eq('id', sessionId).maybeSingle();
    if (!session || session.site_id !== siteId) return res.status(404).json({ error: 'Class session not found on this site.' });

    // Enrolled = confirmed bookings on this session.
    const { data: enrolled } = await supabase
      .from('site_bookings').select('id').eq('class_session_id', sessionId).eq('status', 'confirmed').limit(200);

    let notified = 0;
    for (const bk of enrolled || []) {
      await supabase.from('site_bookings')
        .update({ status: 'canceled', reminder_24h_sent_at: new Date().toISOString() }) // stamp so no reminder fires for a canceled slot
        .eq('id', bk.id);
      const r = await sendCancellationEmails(bk.id, { canceledByBusiness: true });
      if (r?.client) notified += 1;
    }
    await supabase.from('site_class_sessions').update({ status: 'canceled' }).eq('id', sessionId);

    res.json({ ok: true, canceled: (enrolled || []).length, notified });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
