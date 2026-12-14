// Keep the MPEG payload intact. Only the ID3 metadata prefix is rebuilt.
(() => {
 'use strict';
 const ascii = text => Uint8Array.from(text, c => c.charCodeAt(0));
 const read = (bytes,start,count,bits) => bytes.slice(start,start+count).reduce((n,v)=>n*2**bits+v,0);
 function sizeBytes(value,count,bits){
  const out=new Uint8Array(count);
  for(let i=count-1;i>=0;i--){out[i]=value%(2**bits);value=Math.floor(value/2**bits);}
  return out;
 }
 function deunsync(bytes){
  const result=new Uint8Array(bytes.length);let length=0;
  for(let i=0;i<bytes.length;i++){result[length++]=bytes[i];if(bytes[i]===255&&bytes[i+1]===0)i++;}
  return result.subarray(0,length);
 }
 function isPicture(data){
  for(let i=0;i<data.length-8;i++){
   if(data[i]===255&&data[i+1]===216&&data[i+2]===255 || data[i]===137&&data[i+1]===80&&data[i+2]===78&&data[i+3]===71 ||
     data[i]===82&&String.fromCharCode(...data.slice(i+8,i+12))==='WEBP' || data[i]===71&&data[i+1]===73&&data[i+2]===70)return true;
  }
  return false;
 }
 async function imageBytes(url){
  const response=await fetch(url);if(!response.ok)throw Error('Cover unavailable');
  const bitmap=await createImageBitmap(await response.blob());
  try{
   const canvas=document.createElement('canvas'),scale=Math.min(1,900/Math.max(bitmap.width,bitmap.height));
   canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
   const ctx=canvas.getContext('2d');ctx.fillStyle='#102335';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
   const image=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.94));
   return new Uint8Array(await image.arrayBuffer());
  }finally{bitmap.close();}
 }
 async function attachCover(input,cover,defaultCover){
  const header=new Uint8Array(await input.slice(0,10).arrayBuffer());
  const tagged=String.fromCharCode(...header.slice(0,3))==='ID3';
  const version=tagged?header[3]:3,flags=tagged?header[5]:0;
  if(![2,3,4].includes(version)||version===2&&(flags&64))throw Error('Unsupported MP3 tag format');
  const length=tagged?read(header,6,4,7):0;
  const offset=tagged?10+length+(version===4&&(flags&16)?10:0):0;
  if(offset>=input.size)throw Error('Incomplete MP3 file');
  const sample=new Uint8Array(await input.slice(offset,offset+4096).arrayBuffer());
  if(!sample.some((b,i)=>b===255&&(sample[i+1]&224)===224))throw Error('Source did not return MP3 audio');
  let frames=new Uint8Array(await input.slice(10,10+length).arrayBuffer());
  if(version<4&&(flags&128))frames=deunsync(frames);
  let cursor=flags&64?(version===4?read(frames,0,4,7):4+read(frames,0,4,8)):0;
  const parts=[];
  const idLength=version===2?3:4,headerLength=version===2?6:10;
  while(cursor<frames.length&&frames[cursor]){
   const id=String.fromCharCode(...frames.slice(cursor,cursor+idLength));
   const end=cursor+headerLength+read(frames,cursor+idLength,version===2?3:4,version===4?7:8);
   if(!/^[A-Z0-9]{3,4}$/.test(id)||end>frames.length)throw Error('Unreadable MP3 metadata');
   const frame=frames.slice(cursor,end);
   if(id==='PIC'||id==='APIC'){
    if(isPicture(frame.subarray(headerLength)))return input;
   }else{
    if(version===4&&(flags&128))frame[9]|=2;
    parts.push(frame);
   }
   cursor=end;
  }
  let picture;
  try{picture=await imageBytes(cover||defaultCover);}catch(error){if(!cover||cover===defaultCover)throw error;picture=await imageBytes(defaultCover);}
  const picHeader=version===2?new Uint8Array([0,74,80,71,3,0]):new Uint8Array([0,...ascii('image/jpeg'),0,3,0]);
  const frameSize=picHeader.length+picture.length;
  parts.push(ascii(version===2?'PIC':'APIC'),sizeBytes(frameSize,version===2?3:4,version===4?7:8));
  if(version!==2)parts.push(new Uint8Array(2));
  parts.push(picHeader,picture);
  const size=parts.reduce((n,part)=>n+part.length,0);
  return new Blob([ascii('ID3'),new Uint8Array([version,0,0]),sizeBytes(size,4,7),...parts,input.slice(offset)],{type:'audio/mpeg'});
 }
 async function clipWav(input,clip){
  const ctx=new (window.AudioContext||window.webkitAudioContext)();
  try{
   const pcm=await ctx.decodeAudioData(await input.arrayBuffer());
   const rate=pcm.sampleRate,first=Math.round(clip.a*rate),last=Math.min(pcm.length,Math.round(clip.b*rate));
   const n=last-first,channels=Math.min(2,pcm.numberOfChannels),bytes=n*channels*2;
   if(n<=0||bytes>128*1024*1024)throw Error('Clip duration unsupported for WAV export');
   const buffer=new ArrayBuffer(44+bytes),dv=new DataView(buffer);
   const str=(i,t)=>Array.from(t).forEach((v,j)=>dv.setUint8(i+j,v.charCodeAt(0)));
   str(0,'RIFF');dv.setUint32(4,36+bytes,true);str(8,'WAVEfmt ');dv.setUint32(16,16,true);
   dv.setUint16(20,1,true);dv.setUint16(22,channels,true);dv.setUint32(24,rate,true);
   dv.setUint32(28,rate*channels*2,true);dv.setUint16(32,channels*2,true);dv.setUint16(34,16,true);
   str(36,'data');dv.setUint32(40,bytes,true);
   for(let c=0;c<channels;c++){
    const samples=pcm.getChannelData(c);
    for(let i=0;i<n;i++)dv.setInt16(44+2*(i*channels+c),Math.round(Math.max(-1,Math.min(1,samples[first+i]))*32767),true);
   }
   return new Blob([buffer],{type:'audio/wav'});
  }finally{ctx.close().catch(()=>{})}
 }
 window.downloadSoundAuraSong=async(song,source,defaultCover)=>{
  let input=source;
  if(!(input instanceof Blob)){
   let response;
   if(source)try{response=await fetch(source);}catch{}
   if(!response?.ok&&window.SOUNDAURA_BOOTSTRAP){
    response=await fetch('api/catalog-download.php?id='+encodeURIComponent(song.clip?.source||song.id));
   }
   if(!response?.ok)throw Error('Audio source unavailable');
   input=await response.blob();
  }
  const url=URL.createObjectURL(song.clip?await clipWav(input,song.clip):await attachCover(input,song.art,defaultCover));
  const link=document.createElement('a');link.href=url;link.download=song.clip?song.title.replace(/[\\/:*?"<>|]/g,"-")+".wav":song.file||song.title+'.mp3';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),120000);
 };
})();
