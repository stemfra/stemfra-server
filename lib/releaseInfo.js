const {sourceDigest}=require('../scripts/release/source-digest.cjs');
let digest;
module.exports=()=>({contract:'booking-checkout-v1',revision:process.env.RELEASE_REVISION||null,sourceDigest:digest||(digest=sourceDigest())});
