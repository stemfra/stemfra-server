-- Called by the server after the CMS completeness check and publication.
create function public.attach_published_marketplace_claim(p_site uuid)
returns text language plpgsql security invoker set search_path=public,pg_temp as $$
declare
  purchase public.marketplace_purchases%rowtype;
  listing public.marketplace_listings%rowtype;
  location jsonb; hours jsonb; site_slug text;
begin
  select * into purchase from public.marketplace_purchases where site_id=p_site and state='complete' for update;
  if not found then return 'no_claim'; end if;
  if not exists (
    select 1 from public.sites s join public.contacts c on c.id=s.owner_contact_id
    join auth.users u on u.id=c.auth_user_id
    where s.id=p_site and s.status='live' and u.id=purchase.auth_user_id
    and u.email_confirmed_at is not null and lower(u.email)=lower(purchase.snapshot->>'customer_email')
  ) then return 'unavailable'; end if;
  if purchase.listing_id is null then
    select sec.content,s.business_hours,s.subdomain into location,hours,site_slug
      from public.sites s join public.site_pages page on page.site_id=s.id
      join public.site_sections sec on sec.page_id=page.id and sec.site_id=s.id
      where s.id=p_site and page.slug='home' and page.is_published and sec.is_visible
        and sec.section_type='location_map' order by sec.id limit 1;
    if purchase.listing_category is null or nullif(trim(location->>'name'),'') is null
      or nullif(trim(location->>'address'),'') is null or length(regexp_replace(coalesce(location->>'phone',''),'[^0-9]','','g')) < 7
      or nullif(trim(location#>>'{address_parts,city}'),'') is null or nullif(trim(location#>>'{address_parts,country}'),'') is null
      or exists(select 1 from unnest(array['mon','tue','wed','thu','fri','sat','sun']) day
        where not coalesce(hours->day->>'closed'='true' or
          (hours->day->>'open' ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' and hours->day->>'close' ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
            and hours->day->>'open' <> hours->day->>'close'),false))
      or not exists(select 1 from public.site_services where site_id=p_site and is_active
        and nullif(trim(coalesce(to_jsonb(name)->>'en', case when jsonb_typeof(to_jsonb(name))='string' then to_jsonb(name)#>>'{}' end)),'') is not null)
    then return 'details_required'; end if;
    insert into public.marketplace_listings(slug,site_id,name,category,city,country,address,phone,
      source_label,source_license,source_approved,reviewed_by,checked_at,claimed,status)
    values(left(site_slug,60)||'-'||p_site,p_site,location->>'name',purchase.listing_category,
      location#>>'{address_parts,city}',location#>>'{address_parts,country}',location->>'address',location->>'phone',
      'Business owner','Owner supplied',true,purchase.auth_user_id,now(),true,'published')
    returning id into purchase.listing_id;
    update public.marketplace_purchases set listing_id=purchase.listing_id where id=purchase.id;
    return 'attached';
  end if;
  select * into listing from public.marketplace_listings where id=purchase.listing_id for update;
  if not found or listing.status <> 'published' or not listing.source_approved or not listing.owner_visible then
    return 'unavailable';
  end if;
  if listing.claimed and listing.site_id=p_site then return 'attached'; end if;
  if listing.claimed or listing.site_id is not null then return 'unavailable'; end if;
  if listing.source_label <> 'Google Business Profile' or listing.source_url='' or not exists (
    select 1 from public.leads l where l.id=listing.id and l.source_detail=listing.source_url
      and trim(l.email)<>'' and lower(trim(l.email)) in (lower(purchase.snapshot->>'customer_email'),purchase.verified_business_email)
  ) then return 'verification_required'; end if;
  update public.marketplace_listings set site_id=p_site, claimed=true, updated_at=now()
    where id=listing.id;
  return 'attached';
end $$;
revoke all on function public.attach_published_marketplace_claim(uuid) from public,anon,authenticated;
grant execute on function public.attach_published_marketplace_claim(uuid) to service_role;
create unique index marketplace_purchases_provisioned_site on public.marketplace_purchases(site_id) where site_id is not null;

create function public.marketplace_provisioning_ready(p_source uuid)
returns boolean language sql stable security invoker set search_path=public,pg_temp as $$
  select exists (
    select 1 from public.sites s join public.templates t on t.id=s.template_id
    where s.id=p_source and (t.slug='smart-site' or t.slug like 'smart-site-%' or t.metadata->>'site_experience'='smart-site')
  ) and to_regprocedure('public.provision_paid_marketplace(uuid,uuid,uuid,jsonb)') is not null;
$$;
revoke all on function public.marketplace_provisioning_ready(uuid) from public,anon,authenticated;
grant execute on function public.marketplace_provisioning_ready(uuid) to service_role;
