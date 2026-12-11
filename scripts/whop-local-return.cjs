// Explicit local callback relay. No application routes, static files, provider
// keys, database access or mutations are exposed. Never started by the API.
const http=require('node:http');
function returnHandler(value){
 const target=new URL(value);
 if(target.protocol!=='https:'||target.hostname!=='localhost'||target.pathname!=='/'||target.search||target.hash||target.username||target.password)throw Error('Set WHOP_LOCAL_RETURN_ORIGIN to an HTTPS localhost origin.');
 return (req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'");
  if(req.method!=='GET'){res.writeHead(405);return res.end();}
  const incoming=new URL(req.url,'http://callback.invalid');
  if(incoming.pathname==='/health'){res.writeHead(200,{'Content-Type':'text/plain'});return res.end('OK');}
  if(incoming.pathname!=='/checkout'){res.writeHead(404);return res.end();}
  const destination=new URL('/checkout',target.origin);
  for(const key of ['purchase','payment_id','payment','status']){
   const val=incoming.searchParams.get(key);if(val&&val.length<=200)destination.searchParams.set(key,val);
  }
  res.writeHead(302,{Location:destination.href});res.end();
 };
}
if(require.main===module){
 if(process.env.NODE_ENV==='production')throw Error('The local callback relay is not a production service.');
 const port=Number(process.env.WHOP_LOCAL_RETURN_PORT);
 if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Set WHOP_LOCAL_RETURN_PORT.');
 const server=http.createServer(returnHandler(process.env.WHOP_LOCAL_RETURN_ORIGIN));
 server.listen(port,'127.0.0.1',()=>console.log(`Callback-only relay listening on loopback port ${port}.`));
 for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>server.close(()=>process.exit(0)));
}
module.exports={returnHandler};
