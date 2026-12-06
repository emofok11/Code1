"use strict";
const journeyLoading=(()=>{
 const sizes=JSON.parse(document.getElementById("asset-sizes").textContent);
 const layer=document.getElementById("journeyLoading"),meter=layer.querySelector("progress");
 const title=layer.querySelector("h1"),status=layer.querySelector("[role=status]");
 const percent=layer.querySelector(".load-percent"),capacity=layer.querySelector(".load-capacity");
 const speed=layer.querySelector(".load-rate"),eta=layer.querySelector(".load-eta");
 const retry=layer.querySelector("button"),ready=new Set(),groups=new Map();
 const offline=typeof offlineArt!=="undefined";
 let current=null;

 function groupOf(name){
  if(name.startsWith("eclipse-"))return "eclipse";
  if(name==="expedition-ink.webp")return "expedition";
  // On the web these atlases are already provided as individual native-size sheets.
  if(name.startsWith("actors/hero-alert"))return null;
  if(!offline&&splitActors&&["hero-idle.webp","citizens.webp","resident-life.webp"].includes(name))return null;
  return "world"
 }
 for(const name of Object.keys(sizes)){
  const group=groupOf(name);
  if(!group)continue;
  if(!groups.has(group))groups.set(group,[]);
  groups.get(group).push(name)
 }
 function formatRate(rate){
  if(rate>=1000000)return (rate/1000000).toFixed(2)+" MB/s";
  if(rate>=1000)return (rate/1000).toFixed(1)+" kB/s";
  return Math.floor(rate)+" B/s"
 }
 function formatETA(seconds){
  const s=Math.max(1,Math.ceil(seconds));
  if(s<60)return s+" 秒";
  if(s<3600)return Math.floor(s/60)+" 分 "+s%60+" 秒";
  return Math.floor(s/3600)+" 小时 "+Math.floor(s%3600/60)+" 分"
 }
 function sampleTiming(job){
  const now=performance.now(),samples=job.samples;
  samples.push({at:now,bytes:job.bytes});
  while(samples.length>2&&samples[1].at<=now-5000)samples.shift();
  const first=samples[0],elapsed=(now-first.at)/1000;
  if(elapsed<=0||job.bytes>=job.total)return;
  const rate=(job.bytes-first.bytes)/elapsed;
  speed.textContent=formatRate(rate);
  eta.textContent=rate>0?formatETA((job.total-job.bytes)/rate):"等待数据"
 }
 function update(job){
  const bytes=job.bytes;
  const complete=job.names.every(name=>ready.has(name));
  const pct=complete?100:Math.min(99,Math.floor(bytes*100/job.total));
  meter.value=pct;percent.textContent=pct+"%";
  capacity.textContent=(bytes/1000000).toFixed(2)+" / "+(job.total/1000000).toFixed(2)+" MB";
  const phase=complete?"准备就绪":bytes>=job.total?"正在解码场景美术":"正在载入"+(job.group==="world"?"山海各地与角色资源":"秘境资源");
  if(!job.error&&status.textContent!==phase)status.textContent=phase;
  if(bytes>=job.total){
   speed.textContent="读取完成";eta.textContent=complete?"已就绪":"解码中"
  }
 }
 function received(job,name,bytes){
  const value=Math.min(bytes,sizes[name]);
  job.bytes+=value-job.received.get(name);
  job.received.set(name,value);
  if(!job.frame)job.frame=requestAnimationFrame(()=>{job.frame=0;if(current===job)update(job)})
 }
 async function download(name,job){
  const controller=new AbortController();
  let timeout;
  const heartbeat=()=>{clearTimeout(timeout);timeout=setTimeout(()=>controller.abort(),60000)};
  heartbeat();
  try{
   const response=await fetch(artSource(name),{signal:controller.signal,cache:job.failed.has(name)?"reload":"default"});
   if(!response.ok)throw Error("HTTP "+response.status);
   let blob;
   if(response.body){
    const reader=response.body.getReader(),chunks=[];
    let bytes=0;
    for(;;){
     const part=await reader.read();if(part.done)break;
     chunks.push(part.value);bytes+=part.value.byteLength;heartbeat();received(job,name,bytes)
    }
    blob=new Blob(chunks,{type:name.endsWith(".bank")?"application/octet-stream":name.endsWith(".png")?"image/png":"image/webp"})
   }else blob=await response.blob();
   if(blob.size!==sizes[name])throw Error("size mismatch");
   received(job,name,blob.size);
   return URL.createObjectURL(blob)
  }finally{clearTimeout(timeout)}
 }
 async function prepare(name,job){
  const image=name.endsWith(".bank")?null:picture(name);
  if(image&&pictureReady(image)){received(job,name,sizes[name]);await image.decode();return}
  const url=offline?artSource(name):await download(name,job);
  try{
   if(image){image.decoding="async";image.src=url;await image.decode()}
   if(!offline)preparedAssetURLs.set(name,url)
  }catch(error){if(!offline)URL.revokeObjectURL(url);throw error}
 }
 function show(){if(!layer.open)layer.showModal()}
 async function load(job){
  retry.hidden=true;job.error=false;
  const todo=job.names.filter(name=>!ready.has(name));
  for(const name of todo)job.received.set(name,0);
  // A retry starts a new rate window. Keep successful files in the capacity only.
  job.bytes=Array.from(job.received.values()).reduce((sum,value)=>sum+value,0);
  job.samples=[{at:performance.now(),bytes:job.bytes}];
  speed.textContent="测速中";eta.textContent="估算中";
  const timer=setInterval(()=>sampleTiming(job),1000);
  update(job);
  async function worker(){
   while(todo.length){
    const name=todo.shift();
    try{
     await prepare(name,job);ready.add(name);job.failed.delete(name);received(job,name,sizes[name])
    }catch{job.failed.add(name)}
   }
  }
  await Promise.all(Array.from({length:Math.min(6,todo.length)},worker));
  clearInterval(timer);
  clearTimeout(job.delay);cancelAnimationFrame(job.frame);job.frame=0;
  update(job);
  if(job.failed.size){
   job.error=true;status.textContent="有 "+job.failed.size+" 个资源未能就绪，请检查网络后重试。";
   speed.textContent="已暂停";eta.textContent="等待重试";
   retry.hidden=false;show();retry.focus();return
  }
  if(layer.open)layer.close();
  current=null;
  document.getElementById("frame").inert=false;document.getElementById("modal").inert=false;
  last=performance.now();job.enter()
 }
 function enter(group,label,callback){
  if(current)return;
  const names=groups.get(group);
  if(!names?.length)throw Error("Unknown loading group: "+group);
  if(names.every(name=>ready.has(name))){callback();return}
  const job={group,names,enter:callback,received:new Map(),failed:new Set(),frame:0,total:0};
  current=job;
  for(const name of names){job.total+=sizes[name];job.received.set(name,ready.has(name)?sizes[name]:0)}
  resetInput();document.getElementById("frame").inert=true;document.getElementById("modal").inert=true;
  title.textContent=label;retry.hidden=true;
  layer.dataset.group=group;
  const landscape=artRevisions["quick/plate-village.webp"]?artSource("quick/plate-village.webp"):firstLight.get("plate-valley.webp")?.src;
  if(landscape)layer.style.setProperty("--loading-landscape",'url("'+landscape+'")');
  if(group==="world")show();else job.delay=setTimeout(show,320);
  load(job)
 }
 retry.addEventListener("click",()=>{if(current?.error)load(current)});
 layer.addEventListener("cancel",event=>event.preventDefault());
 window.addEventListener("keydown",event=>{
  if(!current)return;
  if(event.target===retry&&["Enter"," ","Tab"].includes(event.key))return;
  event.preventDefault();event.stopImmediatePropagation()
 },true);
 return {enter,get busy(){return current!==null}}
})();
