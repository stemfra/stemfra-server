-- Marketplace is served through the API's curated profile, never the anonymous
-- standalone website resolver. Owner/staff CMS and service-role reads remain unchanged.
create policy marketplace_profile_no_standalone_host
on public.sites as restrictive for select to anon
using (coalesce(metadata->>'website_plan_key', metadata#>>'{onboarding,fees_policy,plan_key}', '') <> 'marketplace');
