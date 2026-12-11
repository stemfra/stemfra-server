-- A purchase starts before the owner has a CMS account or site.
create table public.marketplace_purchases (
  id uuid primary key,
  secret_hash text not null check (secret_hash ~ '^[a-f0-9]{64}$'),
  sandbox boolean not null,
  plan_id text not null,
  currency text not null check (currency = 'USD'),
  monthly_cents integer not null check (monthly_cents = 2000),
  listing_id uuid references public.marketplace_listings(id),
  listing_category text,
  claim_code_hash text,
  claim_code_email text,
  claim_code_expires_at timestamptz,
  claim_code_sent_at timestamptz,
  verified_business_email text,
  selection jsonb not null,
  state text not null default 'pending' check (state in ('pending', 'paid', 'provisioning', 'complete')),
  payment_id text,
  snapshot jsonb,
  auth_user_id uuid,
  new_account boolean not null default false,
  otp_sent_at timestamptz,
  setup_grant_hash text,
  setup_grant_expires_at timestamptz,
  site_id uuid references public.sites(id),
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (sandbox, payment_id)
);
alter table public.marketplace_purchases enable row level security;
revoke all on public.marketplace_purchases from public, anon, authenticated, service_role;
grant select, insert, update on public.marketplace_purchases to service_role;
