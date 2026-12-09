-- Schema-only fixture from catalog inspection, 2026-12-09. No hosted records.
create role anon; create role authenticated; create role service_role bypassrls;
create table public.site_availability_rules (
 id uuid default gen_random_uuid() not null,
 team_member_id uuid not null,
 site_id uuid not null,
 rule_type text not null,
 day_of_week int4,
 start_time time,
 end_time time,
 start_date date,
 end_date date,
 start_datetime timestamptz,
 end_datetime timestamptz,
 reason text,
 is_active bool default true not null,
 metadata jsonb default '{}'::jsonb not null,
 created_at timestamptz default now() not null,
 updated_at timestamptz default now() not null
);
create table public.site_bookings (
 id uuid default gen_random_uuid() not null,
 site_id uuid not null,
 customer_id uuid,
 team_member_id uuid,
 service_id uuid,
 service_name_snapshot jsonb,
 starts_at timestamptz not null,
 ends_at timestamptz not null,
 duration_minutes int4 not null,
 status text default 'confirmed'::text not null,
 customer_notes text,
 owner_notes text,
 reminder_24h_sent_at timestamptz,
 reminder_2h_sent_at timestamptz,
 confirmation_sent_at timestamptz,
 metadata jsonb default '{}'::jsonb not null,
 created_at timestamptz default now() not null,
 updated_at timestamptz default now() not null,
 group_id uuid,
 payment_status text default 'none'::text not null,
 stripe_payment_intent_id text,
 amount_cents int4,
 application_fee_cents int4,
 class_session_id uuid,
 stripe_checkout_session_id text,
 checkout_expires_at timestamptz,
 source text
);
create table public.site_class_sessions (
 id uuid default gen_random_uuid() not null,
 site_id uuid not null,
 service_id uuid not null,
 team_member_id uuid,
 starts_at timestamptz not null,
 ends_at timestamptz not null,
 capacity int4 default 12 not null,
 status text default 'scheduled'::text not null,
 location text,
 metadata jsonb default '{}'::jsonb not null,
 created_at timestamptz default now() not null,
 updated_at timestamptz default now() not null
);
create table public.site_team_members (
 id uuid default gen_random_uuid() not null,
 site_id uuid not null,
 name text not null,
 slug text not null,
 role jsonb,
 pronouns text,
 bio jsonb,
 photo_url text,
 photo_alt text,
 specialties text[] default '{}'::text[],
 certifications text[] default '{}'::text[],
 years_experience int4,
 accepts_new_clients bool default true not null,
 is_owner bool default false not null,
 is_active bool default true not null,
 display_order int4 default 0 not null,
 metadata jsonb default '{}'::jsonb not null,
 created_at timestamptz default now() not null,
 updated_at timestamptz default now() not null,
 photo_media_id uuid,
 is_featured bool default false not null,
 email text,
 notify_bookings bool default false not null,
 phone text
);
create table public.site_team_service_links (
 id uuid default gen_random_uuid() not null,
 team_member_id uuid not null,
 service_id uuid not null,
 site_id uuid not null,
 created_at timestamptz default now() not null
);
create table public.sites (
 id uuid default gen_random_uuid() not null,
 company_id uuid not null,
 owner_contact_id uuid not null,
 vertical_id uuid not null,
 subdomain text not null,
 custom_domain text,
 status text default 'onboarding'::text not null,
 booking_mode text default 'native'::text not null,
 booking_config jsonb default '{}'::jsonb not null,
 payment_methods jsonb default '{}'::jsonb not null,
 payment_message text default 'Payment due at appointment.'::text,
 locale text default 'en-US'::text not null,
 time_zone text default 'America/New_York'::text not null,
 currency text default 'USD'::text not null,
 provisioned_at timestamptz default now(),
 went_live_at timestamptz,
 paused_at timestamptz,
 canceled_at timestamptz,
 archived_at timestamptz,
 metadata jsonb default '{}'::jsonb not null,
 created_at timestamptz default now() not null,
 updated_at timestamptz default now() not null,
 created_by uuid,
 business_hours jsonb default '{"fri": {"open": "09:00", "close": "17:00", "closed": false}, "mon": {"open": "09:00", "close": "17:00", "closed": false}, "sat": {"open": "10:00", "close": "16:00", "closed": false}, "sun": {"closed": true}, "thu": {"open": "09:00", "close": "17:00", "closed": false}, "tue": {"open": "09:00", "close": "17:00", "closed": false}, "wed": {"open": "09:00", "close": "17:00", "closed": false}}'::jsonb not null,
 template_id uuid,
 payments_enabled bool default false not null,
 deleted_at timestamptz,
 deletion_reason text,
 deletion_initiated_by uuid,
 payment_collection text default 'both'::text not null
);
alter table public.site_availability_rules add PRIMARY KEY (id);
alter table public.site_bookings add CHECK ((payment_status = ANY (ARRAY['none'::text, 'pending'::text, 'paid'::text, 'refunded'::text, 'failed'::text])));
alter table public.site_bookings add PRIMARY KEY (id);
alter table public.site_bookings add CHECK (((source IS NULL) OR (source = ANY (ARRAY['web'::text, 'chat'::text, 'voice'::text, 'owner_walk_in'::text, 'owner_phone'::text, 'import'::text]))));
alter table public.site_class_sessions add PRIMARY KEY (id);
alter table public.site_class_sessions add CHECK ((status = ANY (ARRAY['scheduled'::text, 'canceled'::text])));
alter table public.site_team_service_links add PRIMARY KEY (id);
alter table public.site_team_service_links add UNIQUE (team_member_id, service_id);
grant usage on schema public to anon,authenticated,service_role;
grant all on all tables in schema public to service_role;
grant select,insert,update,delete on all tables in schema public to authenticated;
