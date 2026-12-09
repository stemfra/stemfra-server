const router=require('express').Router();
const db=require('../../config/supabase');
const {requireCmsAuth,verifySiteOwnership}=require('../../middleware/cmsAuth');
const {PRESETS,snapshotPolicy,policyText}=require('../../lib/tenantPayments/refundPolicy');
const {createCancellationPolicy}=require('../../lib/tenantPayments/cancellationPolicy');
const {logSiteActivity}=require('../../lib/activity');
const {sendCancellationEmails}=require('../../lib/bookingEmails');
router.use(requireCmsAuth);
async function owner(req,siteId){
 if(typeof siteId!=='string'||!await verifySiteOwnership(req.cmsUser.id,siteId))throw Object.assign(Error('Not your site.'),{status:403});
 const s=await db.from('sites').select('id,owner_contact_id,booking_config').eq('id',siteId).single();
 if(s.error)throw Error('Site unavailable');
 const c=await db.from('contacts').select('auth_user_id').eq('id',s.data.owner_contact_id).single();
 if(c.error||c.data?.auth_user_id!==req.cmsUser.id)throw Object.assign(Error('Only the account owner can change refund policies or waive fees.'),{status:403});
 return s.data;
}
function error(res,e){res.status(e.status||503).json({error:e.status?e.message:'Could not update the refund policy.'});}
router.post('/page',async(req,res)=>{try{const access=typeof req.body.siteId==='string'&&await verifySiteOwnership(req.cmsUser.id,req.body.siteId);if(!access)throw Object.assign(Error('Not your site.'),{status:403});const result=await db.from('sites').select('id,booking_config').eq('id',req.body.siteId).single();if(result.error)throw result.error;res.json(await require('../../lib/tenantPayments/policyPage').ensurePolicyPage(db,result.data));}catch(e){error(res,e);}});
router.get('/',async(req,res)=>{try{const s=await owner(req,req.query.siteId);const policy=snapshotPolicy(s.booking_config?.online_refund_policy);res.set('Cache-Control','no-store').json({policy,faq:policyText(policy),presets:PRESETS});}catch(e){error(res,e);}});
router.put('/',async(req,res)=>{try{const s=await owner(req,req.body.siteId),policy=snapshotPolicy({mode:req.body.policy?.mode});const config=s.booking_config||{};
 let q=db.from('sites').update({booking_config:{...config,online_refund_policy:policy}}).eq('id',s.id);
 q=s.booking_config==null?q.is('booking_config',null):q.eq('booking_config',JSON.stringify(s.booking_config));
 const r=await q.select('id').maybeSingle();if(r.error||!r.data)throw Object.assign(Error('Settings changed. Reload before saving.'),{status:409});
 await logSiteActivity({siteId:s.id,actorName:req.cmsUser.email,action:'refund_policy_updated',details:{before:config.online_refund_policy||null,after:policy}});
 res.json({policy,faq:policyText(policy),presets:PRESETS});
 }catch(e){error(res,e);}});
router.get('/booking/:id/queue',async(req,res)=>{try{
 const s=await owner(req,req.query.siteId),cfg=require('../../lib/tenantPayments/config').config();
 const requests=cfg?.refundQueueEnabled?await require('../../lib/tenantPayments/refundQueue').createRefundQueue({db,cfg}).list(req.params.id,s.id):[];
 res.json({requests});
 }catch(e){error(res,e);}});
const decisions=createCancellationPolicy({db});
router.post('/booking/:id',async(req,res)=>{try{
 const s=await owner(req,req.body.siteId),b=await decisions.load(req.params.id,s.id);
 if(req.body.preview===true){
  const cfg=require('../../lib/tenantPayments/config').config();
  const queue=cfg?.refundQueueEnabled?await require('../../lib/tenantPayments/refundQueue').createRefundQueue({db,cfg}).list(b.id,s.id):[];
  return res.json({...decisions.preview(b,req.body),queueEnabled:!!cfg?.refundQueueEnabled,refundRequests:queue});
 }
 const r=await decisions.record(b,req.body,req.cmsUser.email);
 await logSiteActivity({siteId:s.id,actorName:req.cmsUser.email,action:'booking_refund_policy_applied',entityType:'site_booking',entityId:b.id,details:{kind:r.decision.kind,waive:r.decision.waive,reason:r.decision.reason,targetRefundCents:r.decision.targetRefundCents}});
 if(!b.metadata?.cancellation_policy_decision&&r.decision.kind!=='no_show')sendCancellationEmails(b.id,{canceledByBusiness:r.decision.kind==='business_cancel'}).catch(()=>{});
 // Only the calendar and obligation change here. The existing refund adapter
 // handles an explicit owner refund and authoritative provider reconciliation.
 res.json(r);
 }catch(e){error(res,e);}});
module.exports=router;
