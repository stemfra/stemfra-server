const { test } = require('node:test');
const assert = require('node:assert/strict');
const { PGlite } = require('@electric-sql/pglite');
const fs = require('node:fs');
const path = require('node:path');
test('assigned Smart previews can read their template without exposing inactive themes or write access', async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon;create role authenticated;
      create table templates(id integer primary key,metadata jsonb,is_active boolean);
      create table sites(template_id integer,status text,deleted_at timestamptz);
      alter table templates enable row level security;alter table sites enable row level security;
      grant select on templates,sites to anon,authenticated;
      create policy active_templates on templates for select to anon using(is_active);
      create policy public_sites on sites for select to anon using(status in ('live','previewing') and deleted_at is null);
      insert into templates values(1,'{}',true),(2,'{"site_experience":"smart-site"}',false),(3,'{"site_experience":"smart-site"}',false),(4,'{}',false),(5,'{"site_experience":"smart-site"}',false);
      insert into sites values(2,'previewing',null),(4,'live',null),(5,'previewing',now());`);
    await db.exec(fs.readFileSync(path.join(__dirname,'../docs/migrations/20261203_assigned_smart_template_read.sql'),'utf8'));
    await db.exec('set role anon');
    assert.deepEqual((await db.query('select id from templates order by id')).rows.map(row=>row.id),[1,2]);
    await assert.rejects(db.query("update templates set is_active=true where id=3"),/permission denied/);
  } finally { await db.close(); }
});
