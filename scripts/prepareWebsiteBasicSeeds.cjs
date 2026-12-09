// Explicit release preparation. No payments, emails, domain attachment or jobs.
require('dotenv').config({ quiet: true });
const { randomUUID } = require('node:crypto');
const db = require('../config/supabase');
const { prepareClone } = require('../lib/provisionSite');
const { VERTICALS } = require('../lib/verticalConfig');

async function prepare(apply = false) {
  const seeds = {};
  for (const vertical of ['barbershops', 'salons', 'massage', 'spa']) {
    const existing = await db.from('sites').select('id').contains('metadata', { website_basic_seed: vertical }).is('deleted_at', null).maybeSingle();
    if (existing.error) throw existing.error;
    if (existing.data) { seeds[vertical] = existing.data.id; continue; }
    const template = await db.from('templates').select('id').eq('slug', `smart-site-${vertical}`).single();
    const source = await db.from('sites').select('owner_contact_id').eq('id', VERTICALS[vertical].seedSite).single();
    if (template.error || source.error || !source.data.owner_contact_id) throw Error(`Missing template or source: ${vertical}`);
    if (!apply) { seeds[vertical] = 'ready-to-prepare'; continue; }
    const companyId = randomUUID(), siteId = randomUUID(), name = `Smart ${vertical.replaceAll('_', ' ')} preview`;
    const clone = await prepareClone({ sourceSiteId: VERTICALS[vertical].seedSite, companyId, siteId,
      contactId: source.data.owner_contact_id, displayName: name, overrides: { metadata: {
        is_test: true, website_basic_seed: vertical, site_experience: 'smart-site',
      } } });
    clone.site.template_id = template.data.id;
    clone.site.status = 'previewing';
    for (const row of clone.rows.find(group => group.table === 'site_theme_settings')?.records || [])
      row.metadata = { ...(row.metadata || {}), frontdesk_enabled: false };
    const company = await db.from('companies').insert({ id: companyId, name });
    if (company.error) throw company.error;
    try {
      for (const group of [{ table: 'sites', records: [clone.site] }, ...clone.rows]) {
        if (!group.records.length) continue;
        const saved = await db.from(group.table).insert(group.records);
        if (saved.error) throw saved.error;
      }
    } catch (error) {
      await db.from('sites').delete().eq('id', siteId);
      await db.from('companies').delete().eq('id', companyId);
      throw error;
    }
    seeds[vertical] = siteId;
  }
  return seeds;
}
if (require.main === module) prepare(process.argv.includes('--apply'))
  .then(seeds => console.log(JSON.stringify({ applied: process.argv.includes('--apply'), seeds })))
  .catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { prepare };
