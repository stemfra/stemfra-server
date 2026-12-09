const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function sourceDigest(root=path.join(__dirname,'../..')) {
 const files=[];
 function visit(relative){const target=path.join(root,relative);if(!fs.existsSync(target))return;
  if(fs.statSync(target).isDirectory())for(const name of fs.readdirSync(target).sort())visit(path.join(relative,name));
  else if(/\.(?:js|cjs|json|sql)$/.test(relative))files.push(relative);
 }
 for(const name of ['index.js','package.json','package-lock.json','config','controllers','lib','middleware','routes','templates','utils','scripts/release'])visit(name);
 const digest=crypto.createHash('sha256');for(const file of files.sort())digest.update(file.replaceAll(path.sep,'/')).update('\0').update(fs.readFileSync(path.join(root,file))).update('\0');
 return digest.digest('hex');
}
if(require.main===module)console.log(sourceDigest());
module.exports={sourceDigest};
