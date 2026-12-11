const crypto=require('node:crypto');
function secret(env){if(!env.BOOKING_MANAGE_TOKEN_SECRET||env.BOOKING_MANAGE_TOKEN_SECRET.length<32)throw Object.assign(Error('Missing BOOKING_MANAGE_TOKEN_SECRET'),{status:503});return env.BOOKING_MANAGE_TOKEN_SECRET;}
function sign(value,env){return crypto.createHmac('sha256',secret(env)).update(`booking-management:v1:${value}`).digest('base64url');}
function issue(booking,env=process.env){const payload=Buffer.from(JSON.stringify({v:1,id:booking.id,site:booking.site_id,customer:booking.customer_id,exp:Date.parse(booking.starts_at)+86400000})).toString('base64url');return `${payload}.${sign(payload,env)}`;}
function verify(token,env=process.env,now=Date.now()){
 const invalid=()=>Object.assign(Error('This booking link is invalid or expired. Please contact the business.'),{status:401});
 if(typeof token!=='string'||token.length>2000)throw invalid();
 const [payload,signature,...extra]=token.split('.');if(!payload||!signature||extra.length)throw invalid();
 const expected=Buffer.from(sign(payload,env)),actual=Buffer.from(signature);
 if(expected.length!==actual.length||!crypto.timingSafeEqual(expected,actual))throw invalid();
 let data;try{data=JSON.parse(Buffer.from(payload,'base64url'));}catch{throw invalid();}
 if(data.v!==1||!data.id||!data.site||!data.customer||!Number.isFinite(data.exp)||data.exp<=now)throw invalid();return data;
}
async function bookingManagementLink(db,id,businessUrl,env=process.env){
 if(env.CUSTOMER_BOOKING_MANAGEMENT_ENABLED!=='true')return null;
 const b=await db.from('site_bookings').select('id,site_id,customer_id,starts_at').eq('id',id).single();
 if(b.error||!b.data?.customer_id)throw Error('Booking management link unavailable.');
 const siteResult=await db.from('sites').select('id,subdomain,metadata').eq('id',b.data.site_id).single();
 if(siteResult.error||!siteResult.data)throw Error('Booking business unavailable.');
 const profileOnly=require('./marketplaceProfile').isMarketplaceOnly(siteResult.data);
 const profile=profileOnly?await require('./marketplaceProfile').profileAddress(db,siteResult.data):null;
 const base=new URL(profile?.liveUrl||env.BOOKING_MANAGE_PUBLIC_ORIGIN||businessUrl);
 if(!profileOnly&&env.BOOKING_MANAGE_PUBLIC_ORIGIN&&(base.pathname!=='/'||base.search||base.hash))throw Error('Invalid BOOKING_MANAGE_PUBLIC_ORIGIN');
 const url=new URL(profileOnly?`${base.pathname}/manage-booking`:'/manage-booking',base);
 if(!['http:','https:'].includes(url.protocol)||url.username||url.password||env.NODE_ENV==='production'&&(url.protocol!=='https:'||['localhost','127.0.0.1'].includes(url.hostname)))throw Error('Invalid BOOKING_MANAGE_PUBLIC_ORIGIN');
 if(!profileOnly&&env.BOOKING_MANAGE_PUBLIC_ORIGIN){if(!siteResult.data?.subdomain)throw Error('Booking website unavailable.');url.searchParams.set('site',siteResult.data.subdomain);}
 url.hash=`token=${issue(b.data,env)}`;return url.toString();
}
module.exports={issue,verify,bookingManagementLink};
