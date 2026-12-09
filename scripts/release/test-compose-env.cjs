// Synthetic-only integration check in a network-disabled disposable container. No app or DB.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {serializeEnvironment}=require('./deploy-hostinger.cjs');
const fixture={JSON_VALUE:'{"barbershops":"synthetic-id","salons":"another-id"}',LITERALS:'$HOME ${OTHER} $(echo unsafe) `echo unsafe` # comment',QUOTES:'It\'s "quoted" with \\ slashes',MULTILINE:'first\nsecond\tthird\rreturn'};
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'stemfra-compose-env-'));
try{
 fs.writeFileSync(path.join(dir,'.env'),serializeEnvironment(fixture,Object.keys(fixture)));
 fs.writeFileSync(path.join(dir,'compose.yml'),'services:\n  check:\n    image: node:22-bookworm-slim\n    network_mode: none\n    env_file: .env\n');
 const probe=`console.log(JSON.stringify(Object.fromEntries(${JSON.stringify(Object.keys(fixture))}.map(k=>[k,process.env[k]]))))`;
 const result=JSON.parse(execFileSync('docker',['compose','--project-directory',dir,'-f',path.join(dir,'compose.yml'),'run','--rm','--no-deps','--entrypoint','node','check','-e',probe],{encoding:'utf8',stdio:['ignore','pipe','pipe']}));
 assert.deepEqual(result,fixture);
 console.log('Docker Compose preserved synthetic JSON, quotes, dollars and multiline values in the network-disabled test container');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
