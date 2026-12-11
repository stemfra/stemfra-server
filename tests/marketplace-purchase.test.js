const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { PGlite } = require('@electric-sql/pglite');
const purchase = require('../lib/marketplacePurchase');
const { OFFER } = require('../lib/marketplaceCheckout');

function database(pg) {
  return { from(table) {
    const filters = [], values = [];
    let update;
    return {
      select() { return this; },
      update(patch) { update = Object.entries(patch).map(([key, value]) => { values.push(value); return key + '=$' + values.length; }); return this; },
      eq(field, value) { values.push(value); filters.push(field + '=$' + values.length); return this; },
      gt(field, value) { values.push(value); filters.push(field + '>$' + values.length); return this; },
      or(expression) {
        const prefix = 'claim_code_sent_at.is.null,claim_code_sent_at.lt.';
        assert.ok(expression.startsWith(prefix));
        values.push(expression.slice(prefix.length)); filters.push('(claim_code_sent_at is null or claim_code_sent_at<$'+values.length+')');
        return this;
      },
      async maybeSingle() {
        const source = update ? 'update ' + table + ' set ' + update.join(',') : 'select * from ' + table;
        const query = source + ' where ' + filters.join(' and ') + (update ? ' returning *' : '');
        return { data: (await pg.query(query, values)).rows[0] };
      },
      async insert(row) {
        const keys = Object.keys(row);
        await pg.query('insert into ' + table + '(' + keys.join(',') + ') values (' + keys.map((_, i) => '$' + (i + 1)).join(',') + ')', Object.values(row));
        return {};
      },
    };
  } };
}

test('a claim purchase can be recovered only with its key in its own environment', async t => {
  const pg = new PGlite();
  t.after(() => pg.close());
  await pg.exec('create role anon; create role authenticated; create role service_role bypassrls; create table sites(id uuid primary key);');
  for (const file of ['20261211095240_marketplace_public_directory.sql', '20261211095303_marketplace_purchases.sql']) {
    await pg.exec(readFileSync(require.resolve('../supabase/migrations/' + file), 'utf8'));
  }
  await pg.exec('alter table marketplace_purchases add column checkout_id text');
  const listing = await pg.query("insert into marketplace_listings(slug,name,category,city,country,source_label,source_license,source_approved,checked_at,reviewed_by,status) values ('sample-studio','Sample','Spa','London','GB','Test','Test',true,now(),gen_random_uuid(),'published') returning id");
  const db = database(pg);
  const previous = process.env.MARKETPLACE_CHECKOUT_ORIGIN;
  process.env.MARKETPLACE_CHECKOUT_ORIGIN = 'https://marketplace.example.test';
  t.after(() => {
    if (previous === undefined) delete process.env.MARKETPLACE_CHECKOUT_ORIGIN;
    else process.env.MARKETPLACE_CHECKOUT_ORIGIN = previous;
  });
  const cfg = { sandbox: true, account: 'biz_example', client: { checkoutConfigurations: { create: async () => ({ id: 'ch_example', purchase_url: 'https://sandbox.whop.com/checkout/test' }) } }, plans: { marketplace: { plan: 'plan_example', cents: 2000, currency: 'USD' } } };
  const input = { product: OFFER.product, pricingVersion: OFFER.version, subscriptionCurrency: 'USD', country: 'GB',
    teamSize: '2-5', listingSlug: 'sample-studio', termsAccepted: true };
  await assert.rejects(purchase.start(db, cfg, input), /unavailable to claim/);
  await pg.exec(`create table leads(id uuid primary key, source_detail text, email text);
    update marketplace_listings set source_label='Google Business Profile', source_url='sample-reference';
    insert into leads select id,'different-reference','owner@example.test' from marketplace_listings;`);
  await assert.rejects(purchase.start(db, cfg, input), /no email address/);
  await pg.exec("update leads set source_detail='sample-reference', email='invalid'");
  await assert.rejects(purchase.start(db, cfg, input), /no email address/);
  assert.equal((await pg.query('select count(*)::int as count from marketplace_purchases')).rows[0].count, 0);
  const newBusiness = await purchase.start(db, cfg, { ...input, listingSlug: '', teamSize: '' });
  const newRow = await purchase.load(db, cfg, newBusiness.id, newBusiness.key);
  assert.equal(newRow.listing_id, null);
  assert.equal(newRow.monthly_cents, 2000);
  assert.equal(newRow.currency, 'USD');
  assert.equal(newRow.state, 'pending');
  await pg.exec("update leads set email='business@example.test'");
  const result = await purchase.start(db, cfg, input);
  const row = await purchase.load(db, cfg, result.id, result.key);
  assert.equal(row.listing_id, listing.rows[0].id);
  assert.equal(row.state, 'pending');
  assert.equal(row.selection.teamSize, '2-5');
  assert.notEqual(row.secret_hash, result.key);
  assert.equal(result.embeddedCheckout.customCard.environment, 'sandbox');
  assert.equal(result.embeddedCheckout.cardReturnUrl, 'https://marketplace.example.test/checkout?purchase=' + row.id);
  await assert.rejects(purchase.load(db, cfg, row.id, '0'.repeat(64)), /Purchase not found/);
  await assert.rejects(purchase.load(db, { ...cfg, sandbox: false }, row.id, result.key), /Purchase not found/);
  const paid = { paid: true, status: 'active', customer_email: 'owner@example.test', period_end: '2099-01-01T00:00:00Z', product: 'website', plan_key: 'marketplace', order_id: row.id, payment_id: 'pay_example',
    plan_id: cfg.plans.marketplace.plan, monthly_cents: 2000, currency: 'USD' };
  assert.equal(await purchase.receive(db, cfg, { ...paid, paid: false, payment_id: null }), true);
  await assert.rejects(purchase.receive(db,cfg,{...paid,status:'past_due'}),/Incomplete/);
  await assert.rejects(purchase.receive(db, cfg, { ...paid, plan_id: 'other' }), /binding mismatch/);
  assert.equal(await purchase.receive(db, cfg, paid), true);
  assert.equal(await purchase.receive(db, cfg, paid), true);
  assert.equal(await purchase.receive(db, cfg, { ...paid, payment_id: 'pay_second' }), false);
  assert.equal((await purchase.load(db, cfg, row.id, result.key)).state, 'paid');
  const user = { id: result.id, email: 'owner@example.test', email_confirmed_at: new Date().toISOString() };
  await pg.query('update marketplace_purchases set auth_user_id=$1, snapshot=snapshot || $2::jsonb where id=$1',
    [row.id, JSON.stringify({ customer_email: user.email })]);
  const paidRow = await purchase.load(db, cfg, row.id, result.key);
  const auth = identity => () => ({ async verifyOtp(input) {
    assert.equal(input.email, user.email);
    return { data: { user: identity, session: {} } };
  } });
  await assert.rejects(purchase.verifyCode(db, paidRow, '123', auth(user)), /eight-digit/);
  await assert.rejects(purchase.verifyCode(db, paidRow, '12345678', auth({ ...user, email: 'other@example.test' })), /could not be verified/);
  const { grant } = await purchase.verifyCode(db, paidRow, '12345678', auth(user));
  const verified = await purchase.load(db, cfg, row.id, result.key);
  assert.match(grant, /^[a-f0-9]{64}$/);
  assert.equal(verified.setup_grant_hash, require('../lib/managedWebsitePurchase').digest(grant));
  assert.ok(Date.parse(verified.setup_grant_expires_at) > Date.now());
  await pg.query('update marketplace_listings set claimed=true');
  await assert.rejects(purchase.start(db, cfg, input), /unavailable to claim/);
  for (const role of ['anon', 'authenticated']) {
    await pg.exec('set role ' + role);
    await assert.rejects(pg.query('select * from marketplace_purchases'), /permission denied/);
    await pg.exec('reset role');
  }
});

test('publishing attaches only the verified CRM listing and preserves the public slug on retry', async t => {
  const pg = new PGlite();
  t.after(() => pg.close());
  await pg.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
    create table contacts(id uuid primary key,auth_user_id uuid);
    create table sites(id uuid primary key,status text,owner_contact_id uuid,template_id uuid); create table templates(id uuid primary key,slug text,metadata jsonb);
    create table leads(id uuid primary key,source_detail text,email text);`);
  for (const file of ['20261211095240_marketplace_public_directory.sql','20261211095303_marketplace_purchases.sql','20261211095332_marketplace_publication.sql']) {
    await pg.exec(readFileSync(require.resolve('../supabase/migrations/' + file), 'utf8'));
  }
  const uuid = require('node:crypto').randomUUID;
  const user = uuid(), contact = uuid(), site = uuid(), listing = uuid();
  const attach = async () => (await pg.query('select attach_published_marketplace_claim($1) as result',[site])).rows[0].result;
  await pg.query("insert into auth.users values($1,'owner@example.test',now())",[user]);
  await pg.query('insert into contacts values($1,$2)',[contact,user]);
  await pg.query("insert into sites values($1,'previewing',$2)",[site,contact]);
  await pg.query("insert into leads values($1,'reference','different@example.test')",[listing]);
  await pg.query(`insert into marketplace_listings(id,slug,name,category,source_label,source_license,source_url,source_approved,checked_at,reviewed_by,status)
    values($1,'original-slug','Example','Spa','Google Business Profile','test','reference',true,now(),$2,'published')`,[listing,user]);
  await pg.query(`insert into marketplace_purchases(id,auth_user_id,site_id,listing_id,secret_hash,sandbox,plan_id,currency,monthly_cents,selection,state,snapshot)
    values(gen_random_uuid(),$1,$2,$3,$4,true,'plan_example','USD',2000,'{}','complete',$5)`,[user,site,listing,'0'.repeat(64),{customer_email:'owner@example.test',paid:true}]);
  assert.equal(await attach(),'unavailable');
  await pg.exec("update sites set status='live'");
  assert.equal(await attach(),'verification_required');
  const db = database(pg);
  db.rpc = async () => ({ data: await attach() });
  const verify = require('../lib/marketplaceClaimEmail').businessEmail;
  let token;
  const mail = async message => {
    assert.equal(message.to, 'different@example.test');
    token = message.text.match(/\b[a-f0-9]{32}\b/)[0];
    return true;
  };
  await assert.rejects(verify(db, site, uuid(), undefined, mail), /unavailable/);
  assert.deepEqual(await verify(db, site, user, undefined, mail), { sent: true });
  await assert.rejects(verify(db, site, user, undefined, mail), /wait a minute/);
  await assert.rejects(verify(db, site, user, '0'.repeat(32), mail), /incorrect or expired/);
  assert.deepEqual(await verify(db, site, user, token, mail), { marketplaceClaim: 'attached' });
  await assert.rejects(verify(db, site, user, token, mail), /unavailable/);
  await pg.exec("update marketplace_listings set site_id=null, claimed=false; update marketplace_purchases set verified_business_email=null");
  await pg.exec("update leads set email='Owner@example.test'; update marketplace_listings set owner_visible=false");
  assert.equal(await attach(),'unavailable');
  await pg.exec('update marketplace_listings set owner_visible=true');
  assert.equal(await attach(),'attached');
  assert.equal(await attach(),'attached');
  assert.deepEqual((await pg.query('select site_id,claimed,slug from marketplace_listings')).rows,[{site_id:site,claimed:true,slug:'original-slug'}]);
  const newSite = uuid(), page = uuid();
  await pg.exec(`alter table sites add column subdomain text, add column business_hours jsonb;
    create table site_pages(id uuid,site_id uuid,slug text,is_published boolean);
    create table site_sections(id uuid,site_id uuid,page_id uuid,section_type text,is_visible boolean,content jsonb);
    create table site_services(site_id uuid,name jsonb,is_active boolean);`);
  const hours = Object.fromEntries(['mon','tue','wed','thu','fri','sat','sun'].map(day=>[day,{open:'09:00',close:'17:00',closed:false}]));
  await pg.query("insert into sites(id,status,owner_contact_id,subdomain,business_hours) values($1,'live',$2,'new-studio',$3)",[newSite,contact,hours]);
  await pg.query("insert into marketplace_purchases(id,auth_user_id,site_id,secret_hash,sandbox,plan_id,currency,monthly_cents,selection,state,snapshot,listing_category) values(gen_random_uuid(),$1,$2,$3,true,'plan_example','USD',2000,'{}','complete',$4,'Spa')",[user,newSite,'0'.repeat(64),{customer_email:'owner@example.test',paid:true}]);
  await pg.query("insert into site_pages values($1,$2,'home',true)",[page,newSite]);
  await pg.query("insert into site_sections values(gen_random_uuid(),$1,$2,'location_map',true,$3)",[newSite,page,{name:'New studio',phone:'+1 555 010 1234',address:'123 Sample Road',address_parts:{city:'London',country:'GB'}}]);
  const publishNew = async () => (await pg.query('select attach_published_marketplace_claim($1) as result',[newSite])).rows[0].result;
  assert.equal(await publishNew(),'details_required');
  await pg.query('insert into site_services values($1,$2,true)',[newSite,{en:'Massage'}]);
  assert.equal(await publishNew(),'attached');
  assert.equal(await publishNew(),'attached');
  assert.deepEqual((await pg.query('select name,category,city from marketplace_listings where site_id=$1',[newSite])).rows,[{name:'New studio',category:'Spa',city:'London'}]);
  // Match hosted API permissions: service_role has no auth.users SELECT.
  await pg.exec('grant usage on schema auth to service_role; grant select,update on sites to service_role; grant select on contacts,leads,site_pages,site_sections,site_services to service_role; set role service_role');
  await assert.rejects(publishNew(),/permission denied/);
  await pg.exec('reset role');
  await pg.exec(readFileSync(require.resolve('../supabase/migrations/20261211110305_marketplace_publication_owner_check.sql'),'utf8'));
  await pg.exec('set role service_role');
  assert.equal(await publishNew(),'attached');
  await assert.rejects(pg.query('select * from auth.users'),/permission denied/);
  await pg.exec('reset role');
  for(const role of ['anon','authenticated']){
    await pg.exec('set role '+role);
    await assert.rejects(publishNew(),/permission denied/);
    await pg.exec('reset role');
  }


});

test('new marketplace payments require the provider to confirm the approved plan terms', async () => {
  const verify = require('../lib/marketplaceCheckout').verifyMarketplacePlan;
  const plan = { id: 'plan_example', account: { id:'biz_example' }, currency:'usd', plan_type:'renewal', billing_period:30,
    initial_price:0, renewal_price:20, initial_price_due:{amount:'20.00',currency:'usd'} };
  async function check(overrides) {
    return verify({ account:'biz_example', plans:{marketplace:{plan:plan.id}},
      client:{ plans:{ retrieve:async ({id}) => {assert.equal(id,plan.id); return {...plan,...overrides};} } } });
  }
  await check({});
  for (const changed of [{account:{id:'other'}},{plan_type:'one_time'},{billing_period:365},{renewal_price:299},{initial_price:5},
    {trial_period_days:7},{initial_price_due:{amount:'0.00',currency:'usd'}},{currency:'cad'}]) {
    await assert.rejects(check(changed));
  }
});
