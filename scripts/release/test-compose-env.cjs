// Synthetic-only integration check. Does not start a container or access a DB.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {serializeEnvironment}=require('./deploy-hostinger.cjs');
const fixture={JSON_VALUE:'{"barbershops":"synthetic-id","salons":"another-id"}',LITERALS:'$HOME ${OTHER} $(echo unsafe) `echo unsafe` # comment',QUOTES:'It\'s "quoted" with \\ slashes',MULTILINE:'first\nsecond\tthird\rreturn'};
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'stemfra-compose-env-'));
try{
 fs.writeFileSync(path.join(dir,'.env'),serializeEnvironment(fixture,Object.keys(fixture)));
 fs.writeFileSync(path.join(dir,'compose.yml'),'services:\n  check:\n    image: busybox:stable\n    env_file: .env\n');
 const result=JSON.parse(execFileSync('docker',['compose','--project-directory',dir,'-f',path.join(dir,'compose.yml'),'config','--format','json'],{encoding:'utf8',stdio:['ignore','pipe','pipe']}));
 assert.deepEqual(result.services.check.environment,fixture);
 console.log('Docker Compose preserved synthetic JSON, quotes, dollars and multiline values; no container started');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
