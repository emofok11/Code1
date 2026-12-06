"use strict";
const journeyLoading=(()=>{
 const sizes=JSON.parse(document.getElementById("asset-sizes").textContent);
 const layer=document.getElementById("journeyLoading"),meter=layer.querySelector("progress");
 const title=layer.querySelector("h1"),status=layer.querySelector("[role=status]");
 const percent=layer.querySelector(".load-percent"),capacity=layer.querySelector(".load-capacity");
 const speed=layer.querySelector(".load-rate"),eta=layer.querySelector(".load-eta");
 const retry=layer.querySelector("button"),ready=new Set(),groups=new Map();
 const detail=document.createElement("small");detail.hidden=true;retry.before(detail);
 const labels={"resident-life.webp":"居民动作","station-passengers.webp":"车站旅客","valley-vista.webp":"河谷远景","village-facades.webp":"雾溪村建筑","hero-idle.webp":"主角动作","dialogue-faces.webp":"人物立绘"};
 const offline=typeof offlineArt!=="undefined";
 let current=null,worldRenderer="";
 const special=name=>name.startsWith("eclipse-")?"eclipse":name==="expedition-ink.webp"?"expedition":null;
 for(const name of Object.keys(sizes)){
  const group=special(name);if(!group)continue;
  if(!groups.has(group))groups.set(group,[]);groups.get(group).push(name)
 }
 function worldFiles(renderer){
  const set=new Set(["hero-idle.webp","poses.webp","citizens.webp","resident-life.webp","station-passengers.webp","hero-face.webp","dialogue-faces.webp"]);
  for(const name of Object.keys(sizes))if(name.startsWith("unit-"))set.add(name);
  const painted=[terrain,valleyPlate,cottageCutaway,caveSiteArt,caveBuiltArt,worldImages.plaza,worldImages.concept,...Object.values(cityArt),...Object.values(roomArt)];
  for(const image of renderer==="webgl"?Object.values(worldImages):painted){
   const name=image?.dataset?.asset;if(name&&Object.hasOwn(sizes,name)&&!special(name))set.add(name)
  }
  return [...set]
 }
 // Revisioned originals survive a refresh or an interrupted first visit.
 let storage;
 function assetCache(){
  if(!storage)storage=Promise.resolve().then(()=>caches.open("shanhai-scene-art-v1")).catch(()=>null);
  return storage
 }
 const mirror=document.querySelector('meta[name="asset-mirror"]')?.content;
 let preferMirror=false,probed=false;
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
  const oldest=job.active.entries().next().value;
  detail.hidden=!oldest||now-oldest[1]<8000;
  if(!detail.hidden){
   const [name,at]=oldest,n=job.received.get(name),phase=n>=sizes[name]?"解码":n?"读取":"等待";
   detail.textContent=phase+" · "+(labels[name]||name)+" · "+Math.floor((now-at)/1000)+" 秒";
  }
  samples.push({at:now,bytes:job.bytes});
  while(samples.length>2&&samples[1].at<=now-5000)samples.shift();
  const first=samples[0],elapsed=(now-first.at)/1000;
  if(elapsed<=0||job.bytes>=job.total)return;
  const rate=(job.bytes-first.bytes)/elapsed;
  speed.textContent=formatRate(rate);
  const warming=now-job.startedAt<5000&&job.bytes-job.startBytes<128000;
  eta.textContent=rate<=0?"等待数据":warming?"估算中":formatETA((job.total-job.bytes)/rate)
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
 async function readAsset(url,name,job,signal,onProgress){
  const controller=new AbortController(),cancel=()=>controller.abort();
  signal.addEventListener("abort",cancel,{once:true});
  let timeout;const heartbeat=(ms=60000)=>{clearTimeout(timeout);timeout=setTimeout(cancel,ms)};
  const length=sizes[name];heartbeat(90000);
  try{
   const response=await fetch(url,{signal:controller.signal,cache:job.failed.has(name)?"reload":"force-cache"});
   if(!response.ok)throw Error("HTTP "+response.status);
   let blob;
   if(response.body){
    const reader=response.body.getReader(),chunks=[];let n=0;
    for(;;){const part=await reader.read();if(part.done)break;chunks.push(part.value);n+=part.value.byteLength;heartbeat();onProgress(n)}
    blob=new Blob(chunks,{type:name.endsWith(".png")?"image/png":"image/webp"})
   }else blob=await response.blob();
   if(blob.size!==length)throw Error("Incomplete "+name);
   return blob
  }finally{clearTimeout(timeout);signal.removeEventListener("abort",cancel)}
 }
 async function download(name,job,url){
  const progress=n=>received(job,name,Math.max(job.received.get(name),n));
  if(!mirror)return readAsset(url,name,job,new AbortController().signal,progress);
  const urls=[url,new URL(name,mirror).href],first=preferMirror?1:0,probe=!probed;
  probed=true;
  const controllers=[new AbortController(),new AbortController()];
  let timer,startOther,otherStarted=false;
  const attempt=i=>readAsset(urls[i],name,job,controllers[i].signal,n=>{
   if(i===first&&!probe)clearTimeout(timer);
   progress(n)
  }).then(blob=>({i,blob}));
  const backup=new Promise(resolve=>{
   startOther=()=>{if(!otherStarted){otherStarted=true;resolve(attempt(1-first))}};
   timer=setTimeout(startOther,probe?1200:14000)
  });
  try{
   const primary=attempt(first).catch(error=>{clearTimeout(timer);startOther();throw error});
   const winner=await Promise.any([primary,backup]);
   if(probe||otherStarted)preferMirror=winner.i===1;
   return winner.blob
  }finally{clearTimeout(timer);controllers.forEach(c=>c.abort())}
 }
 async function prepare(name,job){
  const image=picture(name),key=artSource(name);
  if(pictureReady(image)){received(job,name,sizes[name]);await image.decode();return}
  if(offline){image.src=key;await image.decode();return}
  const cache=await assetCache();
  let cached=job.failed.has(name)?null:await cache?.match(key).catch(()=>null);
  let blob=cached?await cached.blob().catch(()=>null):null;
  if(!blob&&mirror&&!job.failed.has(name)){
   // A returning player may already have this revision in the browser's HTTP cache.
   const old=await fetch(key,{cache:"only-if-cached",mode:"same-origin"}).catch(()=>null);
   if(old?.ok)blob=await old.blob().catch(()=>null)
  }
  if(blob?.size!==sizes[name]){cached=null;blob=await download(name,job,key)}
  const url=URL.createObjectURL(blob);
  try{
   received(job,name,blob.size);image.decoding="async";image.src=url;await image.decode();
   preparedAssetURLs.set(name,url);
   if(name==="hero-face.webp"||name==="dialogue-faces.webp"){
    document.documentElement.style.setProperty(name==="hero-face.webp"?"--ready-hero-face":"--ready-dialogue-faces",'url("'+url+'")')
   }
   if(cache&&!cached)cache.put(key,new Response(blob)).catch(()=>{})
  }catch(error){URL.revokeObjectURL(url);if(cached)await cache.delete(key).catch(()=>{});throw error}
 }
 function show(){if(!layer.open)layer.showModal()}
 async function load(job){
  retry.hidden=true;detail.hidden=true;job.error=false;job.active=new Map();
  const todo=job.names.filter(name=>!ready.has(name));
  for(const name of todo)job.received.set(name,0);
  // A retry starts a new rate window. Keep successful files in the capacity only.
  job.bytes=Array.from(job.received.values()).reduce((sum,value)=>sum+value,0);
  job.startedAt=performance.now();job.startBytes=job.bytes;
  job.samples=[{at:job.startedAt,bytes:job.bytes}];
  speed.textContent="测速中";eta.textContent="估算中";
  const timer=setInterval(()=>sampleTiming(job),1000);
  update(job);
  async function next(name){
    job.active.set(name,performance.now());
    try{
     await prepare(name,job);ready.add(name);job.failed.delete(name);received(job,name,sizes[name])
    }catch{job.failed.add(name)}finally{job.active.delete(name)}
  }
  todo.sort((a,b)=>sizes[b]-sizes[a]);
  if(mirror&&!probed&&todo.length)await next(todo.pop());
  async function worker(){while(todo.length)await next(todo.shift())}
  await Promise.all(Array.from({length:Math.min(6,todo.length)},worker));
  clearInterval(timer);
  clearTimeout(job.delay);cancelAnimationFrame(job.frame);job.frame=0;
  update(job);
  if(job.failed.size){
   if(mirror&&!job.retried&&navigator.onLine!==false){
    job.retried=true;status.textContent="正在重新连接，补载剩余 "+job.failed.size+" 个资源";
    setTimeout(()=>load(job),1200);return
   }
   job.error=true;status.textContent="有 "+job.failed.size+" 个资源未能就绪，请检查网络后重试。";
   detail.hidden=false;detail.textContent=Array.from(job.failed,name=>labels[name]||name).join("、");
   speed.textContent="已暂停";eta.textContent="等待重试";
   retry.hidden=false;show();retry.focus();return
  }
  detail.hidden=true;if(layer.open)layer.close();
  current=null;
  document.getElementById("frame").inert=false;document.getElementById("modal").inert=false;
  last=performance.now();
  if(job.renderer){
   worldRenderer=job.renderer;
   if(worldRenderer!==document.body.dataset.renderer){enter("world","正在恢复场景",job.enter);return}
  }
  job.enter()
 }
 function enter(group,label,callback){
  if(current)return;
  const renderer=group==="world"?initializeSceneRenderer():null;
  const names=renderer?worldFiles(renderer):groups.get(group);
  if(!names?.length)throw Error("Unknown loading group: "+group);
  if(names.every(name=>ready.has(name))){if(renderer)worldRenderer=renderer;callback();return}
  const job={group,names,renderer,enter:callback,received:new Map(),failed:new Set(),frame:0,total:0};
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
 return {enter,rendererChanged:()=>!!worldRenderer&&worldRenderer!==document.body.dataset.renderer,get busy(){return current!==null}}
})();
