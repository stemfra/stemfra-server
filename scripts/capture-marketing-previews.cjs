// Local operator tooling: source URLs and paths are supplied by a private manifest.
// Reuses the CRM MockupScene, render route, Playwright retina settings and sharp. Local output only.
// Never edits site metadata, publishes a page, or changes marketing image references.
require('dotenv').config();
const fs=require('node:fs/promises');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const sharp=require('sharp');

async function main(){
 const manifest=JSON.parse(await fs.readFile(process.argv[2],'utf8'));
 if(!manifest.renderOrigin || !manifest.outputDir) throw Error('renderOrigin and outputDir required');
 process.env.MOCKUP_RENDER_URL=manifest.renderOrigin;
 const out=path.resolve(manifest.outputDir); await fs.mkdir(out,{recursive:true});
 const browser=await chromium.launch({args:['--no-sandbox']});
 const assets=new Map();
 const assetServer=http.createServer(async(req,res)=>{const p=assets.get(req.url);if(!p){res.writeHead(404);res.end();return;}try{res.setHeader('Content-Type',p.endsWith('.png')?'image/png':'image/webp');res.end(await fs.readFile(p));}catch{res.writeHead(404);res.end();}});
 await new Promise(resolve=>assetServer.listen(0,'127.0.0.1',resolve));
 const origin=`http://localhost:${assetServer.address().port}`;
 const serve=(p)=>{const key='/'+assets.size;assets.set(key,p);return origin+key;};
 async function source(spec,name){
  console.log('Capturing source '+name);
  const page=await browser.newPage({viewport:{width:spec.width,height:spec.height},deviceScaleFactor:4,ignoreHTTPSErrors:false});
  if(spec.snapshot){
   const snapshot=JSON.parse(await fs.readFile(spec.snapshot,'utf8'));
   let html=snapshot.html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<base\b[^>]*>/gi,'');
   html=html.replace('<head>','<head><base href="'+snapshot.base+'/">');
   await page.setContent(html,{waitUntil:'domcontentloaded',timeout:30000});
  }else{
   await page.goto(spec.url,{waitUntil:'domcontentloaded',timeout:45000});
   await page.waitForLoadState('networkidle',{timeout:12000}).catch(()=>{});
  }
  await page.addStyleTag({content:'*,*::before,*::after{animation-play-state:paused!important;caret-color:transparent!important} [role="status"],[aria-label="Chat with us"],[aria-label="Cookie notice"]{display:none!important}'+(spec.css||'')});
  await page.evaluate(async()=>{await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,8000))]);await Promise.race([Promise.all([...document.images].map(im=>{im.loading='eager';return im.decode().catch(()=>{});})),new Promise(r=>setTimeout(r,10000))]);});
  if(spec.selector){
   const node=page.locator(spec.selector); await node.waitFor();
   if(spec.isolate) await page.evaluate((selector)=>{const node=document.querySelector(selector);document.body.replaceChildren(node);node.style.cssText='position:relative!important;left:0!important;top:0!important;width:100vw!important;height:100vh!important;transform:none!important;box-shadow:none!important;clip-path:none!important;border-radius:0!important;';document.body.style.cssText='margin:0;overflow:hidden';},spec.selector);
   else await node.scrollIntoViewIfNeeded();
  }
  if(spec.scrollToSelector) await page.evaluate(selector=>{const el=document.querySelector(selector);window.scrollTo(0,el.getBoundingClientRect().top+scrollY-20)},spec.scrollToSelector);
  await page.waitForTimeout(600);
  const file=path.join(out,name+'.webp');await sharp(await (spec.elementCapture ? page.locator(spec.selector).screenshot({type:'png'}) : page.screenshot({type:'png'}))).webp({quality:95}).toFile(file);await page.close();return file;
 }
 const results=[];
 try{
 for(const scene of manifest.scenes){
  if(scene.direct){const file=await source(scene.sources[0],scene.name+'-5120');const meta=await sharp(file).metadata();results.push({name:scene.name,width:meta.width,height:meta.height,file});await fs.writeFile(path.join(out,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results.at(-1)));continue;}
  const images=[serve(scene.photo)];
  for(let i=0;i<scene.sources.length;i++) images.push(serve(await source(scene.sources[i],scene.name+'-source-'+i)));
  const config={layout:'photo-screens',width:1280,scale:4,images,sceneOptions:{width:1536,height:1024,screens:scene.screens}};
  const renderPage=await browser.newPage({viewport:{width:1360,height:2000},deviceScaleFactor:4});
  const renderUrl=manifest.renderOrigin+'/render/mockup?config='+encodeURIComponent(Buffer.from(JSON.stringify(config)).toString('base64'));
  await renderPage.goto(renderUrl,{waitUntil:'domcontentloaded',timeout:45000});
  await renderPage.waitForFunction('window.__mockupReady === true',null,{timeout:30000});
  const failed=await renderPage.locator('img').evaluateAll(images=>images.filter(im=>!im.complete||!im.naturalWidth).length);
  if(failed)throw Error(scene.name+': missing composition images');
  const file=path.join(out,scene.name+'-5120.webp');
  await sharp(await renderPage.locator('#mockup-capture').screenshot({type:'png',omitBackground:true})).webp({quality:92,effort:4}).toFile(file);
  await renderPage.close();
  const meta=await sharp(file).metadata();
  results.push({name:scene.name,width:meta.width,height:meta.height,file});await fs.writeFile(path.join(out,'results.json'),JSON.stringify(results,null,2));
  console.log(JSON.stringify(results.at(-1)));
 }
 }finally{await browser.close();await new Promise(resolve=>assetServer.close(resolve));}
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
