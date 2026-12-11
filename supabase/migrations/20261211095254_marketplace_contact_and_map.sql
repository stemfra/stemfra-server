begin;
alter table public.marketplace_requests
 add column if not exists contact_details jsonb not null default '{}'::jsonb check(jsonb_typeof(contact_details)='object'),
 add column if not exists attachments jsonb not null default '[]'::jsonb check(jsonb_typeof(attachments)='array' and jsonb_array_length(attachments)<=3 and octet_length(attachments::text)<=3000000);
alter table public.marketplace_listings
 add column if not exists latitude double precision check(latitude between -90 and 90),
 add column if not exists longitude double precision check(longitude between -180 and 180);
-- Existing RLS and private service-role-only grants remain in force.
commit;
