const router=require('express').Router();
const {verify}=require('../lib/whop/core');
const db=require('../config/supabase');
const {config}=require('../lib/tenantPayments/config');
router.post('/',async(req,res)=>{
 const cfg=config(),secret=process.env.WHOP_TENANT_WEBHOOK_SECRET;
 if(!cfg||!secret)return res.status(503).json({error:'Webhook is not configured.'});
 let event;
 try{event=verify(req.body.toString('utf8'),req.headers,{secret});}catch{return res.status(401).json({error:'Invalid signature'});}
 try{return res.json({received:true,...await require('../lib/tenantPayments/webhook').enqueue(db,cfg,event,req.headers['webhook-id'])});}
 catch{return res.status(503).json({error:'Payment reconciliation is temporarily unavailable.'});}
});
module.exports=router;
