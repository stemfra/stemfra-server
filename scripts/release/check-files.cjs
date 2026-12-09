// Inspect file names only. Never print credential contents.
const {execFileSync}=require('node:child_process');
const files=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
const unsafe=files.filter(file=>/(?:^|\/)\.env(?:\.|$)/.test(file)&&!/(?:example|template)$/.test(file)
 ||file.startsWith('docs/assets/whop-verification/')||/\.(?:p12|pfx|key)$/.test(file));
if(unsafe.length){console.error('Private files cannot be released: '+unsafe.join(', '));process.exitCode=1}
else console.log('Tracked release file names checked');
