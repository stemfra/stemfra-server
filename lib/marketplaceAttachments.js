const sharp = require('sharp');
// Small review evidence stays in the existing private queue, never public media storage.
async function prepareAttachments(raw) {
 if(raw===undefined)return [];
 if(!Array.isArray(raw)||raw.length>3)throw Error('Add up to 3 images.');
 const result=[];
 for(const item of raw){
  if(!item||typeof item.data!=='string'||item.data.length>2800000||!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(item.data))throw Error('Use JPG or PNG images up to 2 MB each.');
  const bytes=Buffer.from(item.data.split(',')[1],'base64');
  if(bytes.length>2*1024*1024)throw Error('Use images up to 2 MB each.');
  let output;
  try{
   const image=sharp(bytes,{limitInputPixels:20000000});const meta=await image.metadata();
   if(!['jpeg','png'].includes(meta.format)||meta.width<768||meta.height<435||meta.pages>1)throw Error();
   output=await image.rotate().resize({width:1600,height:1600,fit:'inside',withoutEnlargement:true}).jpeg({quality:80}).toBuffer();
  }catch{throw Error('Use valid JPG or PNG images at least 768 × 435 pixels.');}
  if(output.length>700000)throw Error('This image is too large. Choose a smaller image.');
  result.push({name:typeof item.name==='string'?item.name.replace(/[\x00-\x1f]/g,'').slice(0,120):'Image',data:`data:image/jpeg;base64,${output.toString('base64')}`});
 }
 return result;
}
module.exports={prepareAttachments};
