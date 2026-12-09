const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {placePhoto}=require('../lib/placePhoto');
const finder=require('../lib/googlePlacesFinder');
const {hydrateMarketplacePhotos}=require('../lib/marketplacePhotos');
const photo='https://lh5.googleusercontent.com/p/business-photo';
const place={title:'Test Barber',placeId:'place-one',url:'https://maps.google.com/?cid=123',imageUrls:[photo]};
test('normalizes documented photo shapes and rejects unsafe URLs',()=>{
 for(const r of [{imageUrl:photo},{imageUrls:[photo]},{images:[{imageUrl:photo,authorName:'not retained'}]}])assert.equal(placePhoto(r),photo);
 for(const imageUrl of ['javascript:alert(1)','http://lh5.googleusercontent.com/p/a','https://googleusercontent.com.attacker.test/a','https://user:secret@lh5.googleusercontent.com/a'])assert.equal(placePhoto({imageUrl}),null);
 assert.equal(finder.toCandidate(place).imageUrl,photo);
});
test('provider requests one photo without authors or reviews',async()=>{
 const original=global.fetch,token=process.env.APIFY_TOKEN;process.env.APIFY_TOKEN='test';
 global.fetch=async(url,options)=>{const body=JSON.parse(options.body);assert.equal(body.maxImages,1);assert.equal(body.scrapeImageAuthors,false);assert.equal(body.maxReviews,0);return {ok:true,json:async()=>[place]};};
 try{assert.equal((await finder.findBusiness({name:'Test Barber',where:'London'}))[0].imageUrl,photo);}finally{global.fetch=original;if(token===undefined)delete process.env.APIFY_TOKEN;else process.env.APIFY_TOKEN=token;}
});
function harness({result=place,cached=null,previous={},dryRun=false}={}){
 const writes=[];const lead={id:'lead',company_name:'Test Barber',source_detail:place.url,raw_signal:JSON.stringify(previous)};
 const db={from(table){const q={select(){return q;},eq(){return q;},single:async()=>({data:lead}),update(value){writes.push({table,value});return q;},then(resolve){return Promise.resolve({error:null}).then(resolve);}};return q;}};
 const mod={exports:{}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../lib/leadGoogleRefresh.js'),'utf8'),{module:mod,require:key=>({'../config/supabase':db,'./googlePlacesFinder':{searchPlaces:async()=>[result]},'./activity':{logActivity:async()=>{}},'./placePhoto':{placePhoto},'./placesLookup':{placeByKey:async()=>cached,placesByName:async()=>[],isFresh:()=>true,signalsFromRecord:()=>[]}}[key]),console,setTimeout,URL});
 return {writes,run:()=>mod.exports.refreshLeadFromGoogle('lead',{force:true,dryRun}),record:mod.exports.recordFromPlace};
}
test('matched refresh saves photo to existing snapshots without changing stage',async()=>{
 const h=harness({cached:{id:'cached',record:{placeId:place.placeId,privateMarker:'retained'}}});await h.run();
 const lead=h.writes.find(w=>w.table==='leads').value;
 assert.equal(JSON.parse(lead.raw_signal).imageUrl,photo);assert.equal(lead.stage,undefined);
 const cache=h.writes.find(w=>w.table==='leadgen_places').value.record;
 assert.equal(cache.imageUrl,photo);assert.equal(cache.privateMarker,'retained');
 assert.equal(h.record({...place,images:[{imageUrl:photo,authorName:'Private'}]}).images,undefined);
});
test('sparse refresh preserves exact-place photo; unmatched and dry runs never write',async()=>{
 const h=harness({result:{...place,imageUrls:[]},previous:{placeId:place.placeId,imageUrl:photo}});await h.run();assert.equal(JSON.parse(h.writes.at(-1).value.raw_signal).imageUrl,photo);
 const other=harness({result:{title:'Other Shop'}});assert.equal((await other.run()).status,'unmatched');assert.equal(other.writes.length,0);
 const dry=harness({dryRun:true});await dry.run();assert.equal(dry.writes.length,0);
});
test('marketplace uses exact sources and preserves claimed/curated images',async()=>{
 let calls=0;const db={from(table){assert.equal(table,'leads');calls++;return {select(fields){assert.equal(fields,'source_detail,raw_signal');return this;},in(key,values){assert.equal(key,'source_detail');assert.deepEqual(values,[place.url]);return Promise.resolve({data:[{source_detail:place.url,raw_signal:JSON.stringify({...place,imageUrl:photo,privateNotes:'never public'})}]});}};}};
 const row={id:'one',name:'Test Barber',source_label:'Google Business Profile',source_url:place.url,claimed:false,profile:{services:[{name:'Haircut'}]}};
 const owned={...row,id:'two',claimed:true};const curated={...row,id:'three',image_url:'https://cdn.example.com/owner.jpg'};
 const out=await hydrateMarketplacePhotos(db,[row,owned,curated]);assert.equal(calls,1);assert.equal(out[0].image_url,photo);assert.deepEqual(out[0].profile.photos,[[photo,'Test Barber']]);assert.equal(out[0].privateNotes,undefined);assert.equal(out[1],owned);assert.equal(out[2],curated);
 assert.deepEqual(await hydrateMarketplacePhotos({from(){throw Error('offline');}},[row]),[row]);
});

test('a known place ID cannot be replaced by a same-name different business',async()=>{
 const h=harness({previous:{placeId:'original-business',imageUrl:photo}});
 assert.equal((await h.run()).status,'unmatched');assert.equal(h.writes.length,0);
});
