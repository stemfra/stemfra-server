const {test}=require('node:test'),assert=require('node:assert/strict');
const {refundChoiceTarget}=require('../lib/tenantPayments/refundChoice');
const {createRefundQueue}=require('../lib/tenantPayments/refundQueue');
test('owner options use original amount and preserve the matching agreed percentage',()=>{
 const base={totalCents:4000};
 assert.equal(refundChoiceTarget({...base,choice:'full'}),4000);
 assert.equal(refundChoiceTarget({...base,choice:'moderate'}),3000);
 assert.equal(refundChoiceTarget({...base,choice:'strict'}),2000);
 assert.equal(refundChoiceTarget({...base,choice:'moderate',noShow:true}),2000);
 assert.equal(refundChoiceTarget({...base,choice:'strict',noShow:true}),0);
 assert.equal(refundChoiceTarget({...base,choice:'moderate',policy:{mode:'moderate',hours:24,lateRefundPercent:70,noShowRefundPercent:50}}),2800);
 assert.equal(refundChoiceTarget({...base,choice:'custom',amountCents:1234}),null);
 for(const amountCents of [0,-1,4001,12.5,NaN])assert.throws(()=>refundChoiceTarget({...base,choice:'custom',amountCents}));
 assert.throws(()=>refundChoiceTarget({...base,choice:'invalid'}));
});
test('replayed approvals keep one cumulative obligation and subtract provider refunds',async()=>{
 const order={id:'order',state:'paid',quote:{totalCents:4000},attempt:{}};
 let row=null,calls=0,refundedCents=1000;
 const db={from(){return {select(){return this},eq(){return this},async maybeSingle(){return {data:row}}}},async rpc(name,args){assert.equal(name,'enqueue_tenant_refund');calls++;assert.equal(args.p_target,3000);row={order_id:order.id,status:'queued',approval_key:args.p_key,target_cents:args.p_target};return {data:row}}};
 const engine=createRefundQueue({db,cfg:{refundQueueEnabled:true},refunds:{read:async()=>({refundedCents})}});
 const key='00000000-0000-4000-a000-000000000001';
 assert.equal((await engine.approve(order,undefined,'customer',key,3000)).amount,2000);
 await engine.approve(order,undefined,'customer',key,3000);
 assert.equal(calls,1);
 row=null;refundedCents=3000;
 assert.equal((await engine.approve(order,undefined,'customer',key,3000)).settled,true);
 assert.equal(calls,1);
});
