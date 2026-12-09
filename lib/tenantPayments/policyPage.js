const {createHash}=require('node:crypto');
const {snapshotPolicy,policyText}=require('./refundPolicy');
const stableId=value=>{const h=createHash('sha256').update(value).digest('hex');return `${h.slice(0,8)}-${h.slice(8,12)}-4${h.slice(13,16)}-8${h.slice(17,20)}-${h.slice(20,32)}`;};
async function ensurePolicyPage(db,site){
 const id=stableId(`${site.id}:cancellation-policy`);
 const page=await db.from('site_pages').upsert({id,site_id:site.id,slug:'cancellation-policy',archetype:'rich_text',title:{en:'Cancellation and refund policy'},is_published:true,is_in_nav:false,display_order:99},{onConflict:'site_id,slug',ignoreDuplicates:true});
 if(page.error)throw page.error;
 const found=await db.from('site_pages').select('id').eq('site_id',site.id).eq('slug','cancellation-policy').single();if(found.error)throw found.error;
 const existing=await db.from('site_sections').select('id').eq('page_id',found.data.id).eq('section_type','rich_text').limit(1);if(existing.error)throw existing.error;
 if(!existing.data.length){const section=await db.from('site_sections').upsert({id:stableId(`${found.data.id}:policy-body`),site_id:site.id,page_id:found.data.id,section_type:'rich_text',content:{body_i18n:{en:policyText(snapshotPolicy(site.booking_config?.online_refund_policy))}},is_visible:true,is_required:true,display_order:0},{onConflict:'id',ignoreDuplicates:true});if(section.error)throw section.error;}
 return found.data;
}
async function currentPolicy(db,site){
 const policy=snapshotPolicy(site.booking_config?.online_refund_policy);
 const page=await db.from('site_pages').select('id').eq('site_id',site.id).eq('slug','cancellation-policy').eq('is_published',true).maybeSingle();if(page.error)throw page.error;
 if(!page.data)return policy;
 const sections=await db.from('site_sections').select('content').eq('site_id',site.id).eq('page_id',page.data.id).eq('section_type','rich_text').eq('is_visible',true).order('display_order');if(sections.error)throw sections.error;
 const text=sections.data.map(s=>s.content?.body_i18n?.en||'').filter(Boolean).join('\n\n');
 return text?{...policy,text,version:createHash('sha256').update(JSON.stringify({...policy,text})).digest('hex')}:policy;
}
module.exports={ensurePolicyPage,currentPolicy};
