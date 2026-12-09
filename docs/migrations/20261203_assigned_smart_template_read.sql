-- Keep Smart templates out of the active theme catalogue while allowing an
-- assigned public preview/live site (and its owner) to read its rendering data.
-- No content, identity, billing or write permissions are granted.
create policy templates_assigned_smart_read on public.templates for select to anon, authenticated
using (
  metadata->>'site_experience' = 'smart-site'
  and exists (
    select 1 from public.sites site
    where site.template_id = templates.id
      and site.status in ('previewing','live') and site.deleted_at is null
  )
);
