const {DateTime}=require('luxon');
const fail=(message,status=409)=>Object.assign(Error(message),{status});
function createBookingReschedule({db,bookings,now=()=>Date.now()}){
 async function load(id,siteId){const r=await db.from('site_bookings').select('*').eq('id',id).eq('site_id',siteId).single();if(r.error||!r.data)throw fail('Booking not found.',404);return r.data;}
 function editable(b){if(b.class_session_id)throw fail('Change the class session from Schedule, or cancel and book a different class.');if(b.status!=='confirmed'||Date.parse(b.starts_at)<=now())throw fail('Only upcoming confirmed appointments can be rescheduled.');}
 async function team(b){editable(b);const links=await db.from('site_team_service_links').select('team_member_id').eq('site_id',b.site_id).eq('service_id',b.service_id);if(links.error)throw fail('Could not check qualified team members.',503);const ids=(links.data||[]).map(l=>l.team_member_id);if(!ids.length)return[];const r=await db.from('site_team_members').select('id,name,photo_url').eq('site_id',b.site_id).eq('is_active',true).in('id',ids).order('display_order');if(r.error)throw fail('Could not load team members.',503);return r.data||[];}
 async function qualified(b,id){if(!(await team(b)).some(m=>m.id===id))throw fail('Choose an active team member who offers this service.');}
 async function slots(b,{date,teamMemberId=b.team_member_id}){editable(b);await qualified(b,teamMemberId);const r=await bookings.computeAvailability({siteId:b.site_id,teamMemberId,serviceId:b.service_id,date,excludeBookingId:b.id,durationOverride:b.duration_minutes||Math.round((Date.parse(b.ends_at)-Date.parse(b.starts_at))/60000),allowedStatuses:['live','previewing']});if(!r.ok)throw fail(r.message,r.code||409);return r;}
 async function month(b,{year,month,teamMemberId=b.team_member_id}){editable(b);await qualified(b,teamMemberId);let result,status=200;await bookings.getMonthAvailability({query:{siteId:b.site_id,teamMemberId,serviceId:b.service_id,year,month},tenantPaymentPreviewAuthorized:true,rescheduleContext:{excludeBookingId:b.id,durationOverride:b.duration_minutes||Math.round((Date.parse(b.ends_at)-Date.parse(b.starts_at))/60000)}}, {status(code){status=code;return this},json(data){result=data;return data}});if(status!==200)throw fail(result?.message||'Could not load calendar.',status);return result;}
 async function plan(b,input,{admin=false}={}){
  editable(b);if(input.expectedStartsAt&&input.expectedStartsAt!==b.starts_at)throw fail('The appointment changed. Reload before continuing.');
  const site=await db.from('sites').select('time_zone').eq('id',b.site_id).single();if(site.error||!site.data)throw fail('Could not check the business timezone.',503);
  const zone=site.data.time_zone||'UTC',duration=b.duration_minutes||Math.round((Date.parse(b.ends_at)-Date.parse(b.starts_at))/60000);
  if(!Number.isInteger(duration)||duration<=0)throw fail('The appointment duration needs review.');
  const start=DateTime.fromISO(input.startsAt||`${input.date}T${input.time}`,{zone});if(!start.isValid||start.toMillis()<=now())throw fail('Choose a future date and time.');
  const id=input.teamMemberId===undefined?b.team_member_id:input.teamMemberId;
  if(!id&&!admin)throw fail('Choose a team member.');
  if(id){const available=await slots({...b,duration_minutes:duration},{date:start.setZone(zone).toISODate(),teamMemberId:id});if(!available.slots.includes(start.setZone(zone).toFormat('HH:mm'))||start.second||start.millisecond)throw fail('That time is no longer available. Choose another.');}
  const staff=id?(await team(b)).find(m=>m.id===id):null;
  return {startsAt:start.toUTC().toISO(),endsAt:start.plus({minutes:duration}).toUTC().toISO(),teamMemberId:id,staffName:staff?.name||'Unassigned',durationMinutes:duration,timeZone:zone,expectedStartsAt:b.starts_at,unchanged:start.toMillis()===Date.parse(b.starts_at)&&id===b.team_member_id};
 }
 async function save(b,input,options){const proposed=await plan(b,input,options);if(proposed.unchanged)return {booking:b,changed:false,proposed};const result=await db.rpc('reschedule_site_appointment',{p_booking:b.id,p_site:b.site_id,p_expected_start:b.starts_at,p_expected_team:b.team_member_id,p_expected_metadata:b.metadata,p_start:proposed.startsAt,p_team:proposed.teamMemberId});if(result.error||!result.data)throw fail('The appointment could not be saved safely. Reload and try again, or contact the business.',503);return {booking:result.data,changed:true,proposed};}
 return {load,team,slots,month,plan,save};
}
module.exports={createBookingReschedule};
