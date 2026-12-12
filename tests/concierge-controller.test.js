const test=require('node:test');
const assert=require('node:assert/strict');
const Module=require('node:module');
const original=Module._load;
let captured, fail=false;
Module._load=function(name,parent,...rest){
 if(parent?.filename.endsWith('/controllers/conciergeController.js')){
  if(name==='../config/supabase')return {from(){throw Error('No CRM writes permitted in this test');}};
  if(name==='../lib/conciergeBrain')return {isConfigured:()=>true,runConcierge:async input=>{captured=input;if(fail)throw Error('private provider diagnostic');return {reply:'Billing guidance',cta:['billing','refund']};}};
  if(name==='../lib/agentBudget')return {getBudget:async()=>({concierge:{max_chars:1000}}),guard:async()=>({ok:true}),capInput:async(a,text)=>({text})};
  if(name==='../lib/clientIp')return {clientIp:()=> 'concierge-controller-test'};
  if(name==='../routes/speedToLead')throw Error('No follow-up operations permitted');
 }
 return original.call(this,name,parent,...rest);
};
const {send}=require('../controllers/conciergeController');
Module._load=original;
async function request(body){const res={statusCode:200,status(value){this.statusCode=value;return this;},json(value){this.body=value;return this;}};await send({body},res);return res;}
test('public endpoint builds website and AI cards without model pricing or annual renderer failures',async()=>{
 const website=await request({message:'How does pricing work?',context:{surface:'websites'}});
 assert.equal(website.statusCode,200);
 assert.deepEqual(website.body.card.rows.map(p=>p.price),['$50/month','$199/month','$299/month']);
 const ai=await request({message:'Show me the Stemfra AI plans and pricing.'});
 assert.equal(ai.statusCode,200);assert.equal(ai.body.card.rows[0].price,'$100/month');
 assert.doesNotMatch(JSON.stringify(ai.body),/annual|undefined/);
 const products=await request({message:'What are your products?',context:null});
 assert.equal(products.body.card.actions.length,4);
});
test('billing response receives verified policy facts and server-owned links',async()=>{
 const res=await request({message:'When does my website upgrade start?',context:{surface:'websites',plan:'basic'}});
 assert.equal(res.statusCode,200);assert.equal(captured.context.visitor.selected_plan,'basic');
 assert.match(captured.context.websites.billing.plan_changes,/next renewal/);
 assert.deepEqual(res.body.card.actions.map(a=>a.href),['/cms/billing','/refund']);
});
test('provider failures show a useful public error without private diagnostics',async()=>{
 fail=true;const res=await request({message:'Could you explain maintenance?'});fail=false;
 assert.equal(res.statusCode,502);assert.doesNotMatch(JSON.stringify(res.body),/private provider diagnostic/);
});
