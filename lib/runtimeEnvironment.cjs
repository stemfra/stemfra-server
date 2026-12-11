// Compact transport for hosting configuration. This is encoding, not encryption.
// Credentials retain the existing hosting/CI access controls and never enter source.
const {gzipSync,gunzipSync}=require('node:zlib');
const carrier='STEMFRA_RUNTIME_CONFIG_GZIP';
function pack(values){return gzipSync(Buffer.from(JSON.stringify(values))).toString('base64');}
function load(env=process.env){
 if(!env[carrier])return;
 let values;try{values=JSON.parse(gunzipSync(Buffer.from(env[carrier],'base64'),{maxOutputLength:1048576}).toString());}catch{throw Error('Invalid compact runtime configuration');}
 if(!values||Array.isArray(values)||typeof values!=='object')throw Error('Invalid compact runtime configuration');
 for(const [key,value] of Object.entries(values)){
  if(!/^[A-Z][A-Z0-9_]*$/.test(key)||typeof value!=='string'||value.includes('\0')||key===carrier||['NODE_OPTIONS','NODE_PATH'].includes(key))throw Error('Invalid compact runtime configuration key');
  if(env[key]!==undefined&&env[key]!==value)throw Error(`Conflicting runtime configuration: ${key}`);
 }
 Object.assign(env,values);delete env[carrier];
}
module.exports={pack,load,carrier};
