#!/usr/bin/env node
// Creates and stops its own disposable cluster. Never reads .env or database URLs.
const {execFileSync,spawnSync}=require('node:child_process');
const {mkdtempSync,mkdirSync,chmodSync}=require('node:fs');
const {join,resolve}=require('node:path');
const bin=process.env.RESCHEDULE_PG_BIN;
if(!bin)throw Error('Set RESCHEDULE_PG_BIN to a PostgreSQL 17+ bin directory.');
const run=(name,args)=>execFileSync(join(resolve(bin),name),args,{stdio:'pipe',env:{PATH:process.env.PATH,HOME:process.env.HOME,LANG:'C',LC_ALL:'C'}});
const root=mkdtempSync('/tmp/stemfra-reschedule-');chmodSync(root,0o700);const data=join(root,'data'),socket=join(root,'socket');mkdirSync(socket,{mode:0o700});let started=false;
try{
 run('initdb',['-D',data,'-A','trust','--no-locale','--encoding=UTF8']);
 run('pg_ctl',['-D',data,'-l',join(root,'postgres.log'),'-o',`-k ${socket} -h '' -p 55439 -c fsync=off -c deadlock_timeout=100ms`,'-w','start']);started=true;
 run('createdb',['-h',socket,'-p','55439','stemfra_reschedule_isolated']);
 const result=spawnSync(process.execPath,['--test',join(__dirname,'../tests/reschedule-database.test.cjs')],{stdio:'inherit',env:{PATH:process.env.PATH,HOME:process.env.HOME,USER:process.env.USER,RESCHEDULE_TEST_PSQL:join(resolve(bin),'psql'),RESCHEDULE_TEST_SOCKET:socket,PGPORT:'55439'}});
 process.exitCode=result.status??1;
}finally{if(started)run('pg_ctl',['-D',data,'-m','immediate','-w','stop']);console.log(`Disposable cluster stopped. Synthetic fixture/logs retained at ${root}`);}
