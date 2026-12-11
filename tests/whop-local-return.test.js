const {test}=require('node:test');const assert=require('node:assert/strict');const {returnHandler}=require('../scripts/whop-local-return.cjs');
function call(url,method='GET'){const headers={};let status;const handler=returnHandler('https://localhost:5186');handler({url,method},{setHeader:(k,v)=>{headers[k]=v;},writeHead:(code,more)=>{status=code;Object.assign(headers,more);},end(){}});return {status,headers};}
test('callback relay can return only to the configured localhost checkout',()=>{
 const r=call('/checkout?purchase=order&payment_id=pay_test&next=https://evil.test&key=private');
 assert.equal(r.status,302);assert.equal(r.headers.Location,'https://localhost:5186/checkout?purchase=order&payment_id=pay_test');assert.equal(r.headers['Cache-Control'],'no-store');
 for(const path of ['/api/marketplace-purchase/start','/.env','/@fs/private','/'])assert.equal(call(path).status,404);
 assert.equal(call('/checkout','POST').status,405);
});
test('callback relay rejects external, HTTP and user-controlled destinations',()=>{
 for(const origin of ['https://example.test','http://localhost:5186','https://localhost:5186/other','https://user@localhost:5186'])assert.throws(()=>returnHandler(origin),/HTTPS localhost/);
});
