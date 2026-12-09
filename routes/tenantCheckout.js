const router=require('express').Router();
const db=require('../config/supabase');
const {config}=require('../lib/tenantPayments/config');
const {createCheckout,collectionAvailable,allowedStatuses}=require('../lib/tenantPayments/checkout');
const bookings=require('../controllers/bookingController');
router.use((_req,res,next)=>{res.set('Cache-Control','no-store');next();});
function context(){const cfg=config();if(!cfg)throw Object.assign(Error('Online payments are unavailable.'),{status:503});return {cfg,engine:createCheckout({db,cfg,bookings})};}
function error(res,e){res.status(e.status||503).json({error:e.status?e.message:'Payments are temporarily unavailable. Check your payment before trying again.'});}
router.get('/config',async(req,res)=>{try{const {cfg,engine}=context();if(!collectionAvailable(cfg))return res.json({enabled:false});await engine.seller(req.query.siteId);res.json({enabled:true});}catch{res.json({enabled:false});}});
router.get('/month',async(req,res)=>{try{const {cfg,engine}=context();await engine.seller(req.query.siteId);req.tenantPaymentPreviewAuthorized=allowedStatuses(cfg,req.query.siteId).includes('previewing');return bookings.getMonthAvailability(req,res);}catch(e){error(res,e);}});
router.get('/availability',async(req,res)=>{try{const {cfg,engine}=context();await engine.seller(req.query.siteId);const r=await bookings.computeAvailability({...req.query,allowedStatuses:allowedStatuses(cfg,req.query.siteId)});res.status(r.ok?200:r.code||400).json(r);}catch(e){error(res,e);}});
router.get('/policy',async(req,res)=>{try{res.json(await require('../lib/tenantPayments/publicPolicy').publicPolicy({db,cfg:config(),siteId:req.query.siteId,checkoutId:req.query.checkout,allowedStatuses}));}catch(e){error(res,e);}});
router.post('/start',async(req,res)=>{try{const {engine}=context();res.json(engine.view(await engine.start(req.body)));}catch(e){error(res,e);}});
for(const action of ['quote','confirm','status'])router.post('/'+action,async(req,res)=>{try{const {engine}=context();const order=await engine.load(req.body.id,req.body.key);res.json(action==='quote'?await engine.quote(order,req.body.address):action==='confirm'?await engine.confirm(order,req.body):{...engine.view(order),...await engine.status(order)});}catch(e){error(res,e);}});
module.exports=router;
