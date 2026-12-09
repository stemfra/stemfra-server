-- Server-owned mappings only. Deliberately separate from platform subscriptions.
create table if not exists public.tenant_whop_accounts (
 site_id uuid not null references public.sites(id),
 sandbox boolean not null,
 account_id text,
 state text not null default 'not_connected' check (state in ('not_connected','verification_pending','verified','restricted')),
 updated_at timestamptz not null default now(),
 primary key(site_id,sandbox),
 unique(account_id,sandbox)
);
alter table public.tenant_whop_accounts enable row level security;
revoke all on public.tenant_whop_accounts from anon, authenticated;
grant all on public.tenant_whop_accounts to service_role;
