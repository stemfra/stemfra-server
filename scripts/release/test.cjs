const {spawnSync}=require('node:child_process');
const path=require('node:path');
const files=[
'environment-parity','checkout-origins','managed-website-purchase','managed-website-catalogue',
'owner-subscription-offer','whop-core','whop-saved-cards','whop-cms-card-checkout','purchase-card-expiry',
'frontdesk-checkout-handoff','booking-management-token','booking-management-routes','automatic-cancellation-refund',
 'tenant-refund-queue','tenant-payment-policy','tenant-payment-checkout','tenant-class-checkout','tenant-payment-financial',
 'tenant-refund-choice','tenant-refund-authorization','appointment-refund-flow','appointment-refund-policy',
 'class-seat-hold','paid-provision-atomic','returning-owner-release','release-environment-transfer'
].map(name=>`tests/${name}.test.js`);
const result=spawnSync(process.execPath,['--require',path.join(__dirname,'offline.cjs'),'--test',...files],{
 cwd:path.join(__dirname,'../..'),stdio:'inherit',env:{...process.env,NODE_ENV:'test',BACKGROUND_JOBS_ENABLED:'false'}
});
process.exit(result.status ?? 1);
