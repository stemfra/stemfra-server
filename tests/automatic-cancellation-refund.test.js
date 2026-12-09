const {test}=require('node:test'),assert=require('node:assert/strict');
const {enqueueCancellationRefund}=require('../lib/tenantPayments/automaticCancellationRefund');
test('outbox retry reuses the decision key and original cumulative target',async()=>{
 const booking={id:'booking',site_id:'site',metadata:{unrelated:'keep',automatic_cancellation_refund:{id:'stable-id',state:'pending',targetCents:3000,actor:'customer'}}};
 const calls=[],writes=[];const order={id:'order',site_id:'site'};
 const queue={async approve(...args){calls.push(args);if(calls.length===1)throw Error('temporary storage error');return {request:{id:'request-id'}};}};
 const db={from(){return {update(value){writes.push(value);return this},eq(){return this},then(resolve){return Promise.resolve({error:null}).then(resolve)}}}};
 const args={db,cfg:{sandbox:true},booking,queue,loadOrder:async()=>order};
 await assert.rejects(enqueueCancellationRefund(args));assert.equal(writes.length,0);
 await enqueueCancellationRefund(args);assert.equal(calls.length,2);assert.equal(calls[0][3],calls[1][3]);assert.equal(calls[1][4],3000);assert.equal(writes[0].metadata.unrelated,'keep');assert.equal(writes[0].metadata.automatic_cancellation_refund.state,'queued');
});
test('zero-refund and queued decisions do not create another request',async()=>{
 for(const state of ['settled','queued'])assert.equal((await enqueueCancellationRefund({booking:{metadata:{automatic_cancellation_refund:{state}}}})).state,state);
});
test('outbox cannot enqueue against another business payment',async()=>{
 await assert.rejects(enqueueCancellationRefund({db:{},cfg:{},booking:{id:'booking',site_id:'a',metadata:{automatic_cancellation_refund:{state:'pending'}}},queue:{approve(){throw Error('Must not call');}},loadOrder:async()=>({site_id:'b'})}),/binding/);
});
