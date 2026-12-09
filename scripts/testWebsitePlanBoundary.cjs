// Explicit acceptance harness, never imported by the application or scheduler.
// Ends a disposable sandbox subscription and advances its local billing fixture
// to the boundary, then exercises the actual replacement adapter once.
require('dotenv').config({quiet:true});
process.env.WHOP_WEBSITE_PLAN_CHANGES_ENABLED='true';
(async()=>{
 const siteId=process.argv[2];
 if(!/^[0-9a-f-]{36}$/.test(siteId||''))throw Error('Pass the disposable acceptance site UUID.');
 const core=require('../lib/whop/core'),cfg=core.config();if(!cfg.sandbox)throw Error('sandbox_only');
 const db=require('../config/supabase');
 const site=await db.from('sites').select('metadata,company:companies(name)').eq('id',siteId).single();
 if(site.error||site.data?.metadata?.is_test!==true||!['Standard Checkout Acceptance','Business Checkout Acceptance'].includes(site.data?.company?.name))throw Error('Disposable acceptance fixture required.');
 const loaded=await db.from('subscriptions').select('*').eq('site_id',siteId).single();if(loaded.error)throw loaded.error;
 const sub=loaded.data,c=sub.metadata?.website_plan_change;
 if(c?.state!=='scheduled'||c.sandbox!==true)throw Error('An owner-approved scheduled sandbox change is required.');
 const old=await cfg.client.memberships.retrieve({id:c.membershipId});
 if(old.account?.id!==cfg.account||!old.cancel_at_period_end)throw Error('Original sandbox renewal is not safely stopped.');
 await cfg.client.memberships.cancel({id:c.membershipId});
 const stopped=await cfg.client.memberships.retrieve({id:c.membershipId});if(!['canceled','cancelled','expired'].includes(stopped.status))throw Error('Original membership did not end.');
 const before=new Date(Date.now()-1000).toISOString();
 const shifted=await db.from('subscriptions').update({current_period_end:before,metadata:{...sub.metadata,plan_change_boundary_test:{original_period_end:sub.current_period_end,at:new Date().toISOString()}}}).eq('id',sub.id).filter('metadata','eq',JSON.stringify(sub.metadata)).select('id').maybeSingle();
 if(shifted.error||!shifted.data)throw Error('Fixture changed; stop and inspect before retrying.');
 const boundary=Math.max(Date.parse(c.effectiveAt),Date.parse(stopped.current_period_end))+1000;
 const result=await require('../lib/whop/websitePlanChanges').runtime({now:()=>boundary}).run(siteId);
 console.log(JSON.stringify({siteId,state:result.state,paymentId:result.paymentId||null}));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
