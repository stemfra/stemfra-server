const router=require('express').Router();
// Same bounded per-instance limiter pattern used by managedWebsitePurchase.
function rateLimit({windowMs,max}){const attempts=new Map();return(req,res,next)=>{
 const key=require('../lib/clientIp').clientIp(req),now=Date.now(),hit=attempts.get(key);
 if(!hit||hit.until<now)attempts.set(key,{count:1,until:now+windowMs});
 else if(++hit.count>max)return res.status(429).json({error:'Please wait before trying again.'});
 if(attempts.size>10000)for(const [key,value] of attempts)if(value.until<now)attempts.delete(key);
 next();
};}
const db=require('../config/supabase');
const {verify}=require('../lib/bookingManagementToken');
router.use(rateLimit({windowMs:60000,max:60,standardHeaders:true,legacyHeaders:false}));
router.use((req,res,next)=>{res.set('Cache-Control','no-store');if(process.env.CUSTOMER_BOOKING_MANAGEMENT_ENABLED!=='true')return res.status(503).json({error:'Booking management is unavailable.'});next();});
router.post('/request-link',rateLimit({windowMs:3600000,max:5,standardHeaders:true,legacyHeaders:false}),async(req,res)=>{
 const {siteId,email}=req.body||{};
 if(typeof siteId!=='string'||typeof email!=='string'||email.length>254||!/^\S+@\S+\.\S+$/.test(email))return res.status(400).json({error:'Enter your booking email address.'});
 // Same response for unknown email/site. Never disclose customer bookings here.
 try{
  const customer=await db.from('site_customers').select('id').eq('site_id',siteId).ilike('email',email.trim().replace(/[\\%_]/g,character=>'\\'+character)).maybeSingle();
  if(customer.data){const bookings=await db.from('site_bookings').select('id').eq('site_id',siteId).eq('customer_id',customer.data.id).eq('status','confirmed').gt('starts_at',new Date().toISOString()).limit(5);for(const b of bookings.data||[])await require('../lib/bookingEmails').resendConfirmation(b.id);}
 }catch{/* Do not reveal membership or operational failures. */}
 res.json({success:true,message:'If this email has an upcoming booking, we will send a secure link to manage it.'});
});
router.post('/:action',async(req,res)=>{try{
 const token=verify(req.body?.token);
 const r=await db.from('site_bookings').select('*,service:site_services(name),site:sites(time_zone)').eq('id',token.id).eq('site_id',token.site).eq('customer_id',token.customer).single();
 if(r.error||!r.data) return res.status(404).json({error:'Booking not found.'});
 const b=r.data,c=await db.from('site_customers').select('id,email,auth_user_id').eq('id',token.customer).eq('site_id',token.site).single();
 if(c.error||!c.data?.email)return res.status(404).json({error:'Booking not found.'});
 const core=require('../controllers/siteMembersController'),member={id:c.data.auth_user_id||`booking-link:${token.customer}`,email:c.data.email};
 let result;
 const scheduler=require('../lib/bookingReschedule').createBookingReschedule({db,bookings:require('../controllers/bookingController')});
 if(req.params.action==='status')return res.json({booking:{id:b.id,siteId:b.site_id,serviceName:typeof b.service?.name==='string'?b.service.name:b.service?.name?.en||'Appointment',startsAt:b.starts_at,status:b.status,timeZone:b.site?.time_zone||'UTC',teamMemberId:b.team_member_id,grouped:!!b.group_id},refund:b.metadata?.automatic_cancellation_refund||null});
 if(req.params.action==='team')return res.json({team:await scheduler.team(b)});
 if(req.params.action==='month')return res.json(await scheduler.month(b,req.body));
 if(req.params.action==='availability')return res.json(await scheduler.slots(b,req.body));
 if(req.params.action==='reschedule-preview')return res.json(await scheduler.plan(b,req.body));
 if(req.params.action==='preview'||req.params.action==='cancel'){
  if(['paid','refunded'].includes(b.payment_status)&&process.env.CUSTOMER_AUTO_REFUNDS_ENABLED!=='true')return res.status(503).json({error:'Automatic cancellation refunds are temporarily unavailable. Please try again.'});
  if(req.params.action==='cancel'&&req.body.confirm!==true)return res.status(400).json({error:'Confirm the cancellation first.'});
  result=await core.cancelBookingCore({bookingId:b.id,member,preview:req.params.action==='preview',expectedRefundCents:req.body.expectedRefundCents});
 }else if(req.params.action==='reschedule'){
  if(req.body.confirm!==true)return res.status(400).json({error:'Confirm the new time first.'});
  result=await core.rescheduleBookingCore({bookingId:b.id,date:req.body.date,time:req.body.time,teamMemberId:req.body.teamMemberId,expectedStartsAt:req.body.expectedStartsAt,member});
 }else return res.status(404).json({error:'Not found.'});
 if(!result.ok)return res.status(result.code||400).json({error:result.message});
 res.json({success:true,refund:result.refund||null,startsAt:result.startsAt});
 }catch(error){res.status(error.status||503).json({error:error.status?error.message:'Could not update your booking. Please try again.'});}});
module.exports=router;
