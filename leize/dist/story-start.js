"use strict";

const oldStorySlots={legacy:"shanhai.leize.save.v1",river:"shanhai.leize.river.v1"};
const journeyPrefix="shanhai.leize.journey.";
function storyKey(slot){
 if(/^manual-[123]$/.test(slot))return "shanhai.leize."+slot;
 if(Object.hasOwn(oldStorySlots,slot))return oldStorySlots[slot];
 return /^j-[a-f0-9]{32}$/.test(slot)?journeyPrefix+slot:"";
}
function readStorySlot(slot){
 const storageKey=storyKey(slot);
 if(!storageKey)return null;
 try{
  const raw=JSON.parse(localStorage.getItem(storageKey));
  return raw&&typeof raw==="object"&&!Array.isArray(raw)&&(raw.origin||raw.practice||Number.isInteger(raw.rank)||Number.isInteger(raw.runs))?raw:null;
 }catch{return null}
}
function storyOrigin(raw){
 return readOrigin(raw?.origin,!!raw?.practice||raw?.rank>0||raw?.runs>0);
}
function availableJourneys(){
 const slots=[...Object.keys(oldStorySlots),"manual-1","manual-2","manual-3"];
 try{
  for(let i=0;i<localStorage.length;i++){
   const storageKey=localStorage.key(i);
   if(storageKey?.startsWith(journeyPrefix))slots.push(storageKey.slice(journeyPrefix.length));
  }
 }catch{return []}
 const journeys=[];
 for(const slot of slots){
  const raw=readStorySlot(slot);
  if(!raw)continue;
  const o=storyOrigin(raw);
  const rank=Number.isSafeInteger(raw.rank)?Math.max(0,Math.min(2,raw.rank)):0;
  journeys.push({slot,place:raw.checkpoint?.area==="den"?"洞府":roomsCity[o.settlement].name,realm:o.phase===2?realms[rank].name:o.phase?"练气":"凡人",
   level:1+Math.floor(o.xp/30),at:Number.isFinite(raw.savedAt)?raw.savedAt:0});
 }
 return journeys.sort((a,b)=>b.at-a.at);
}
function showPrologue(){
 const figure='<figure class="speech-figure">'+portraitArt("hero")+'<figcaption><small>凡人</small><b>雾溪渔户</b></figcaption></figure>';
 const intro='<div class="speech-copy"><div class="speech-heading"><small>序章 · 寒溪河谷</small><b>雾溪村</b></div><div class="speech-columns"><p class="speech-text">潮退了一夜，井水还是咸的。你把爹留下的旧木箱推回窗边。门外传来岑婆的声音：「来搭把手吧，网还在，最后两枚浮子叫水冲走了。」</p></div><div class="speech-bottom">'+speechChoice("beginPrologue","出门找岑婆",true)+speechChoice("close","先看看家里")+'</div></div>';
 openPanel("prologue","序章 · 寒溪河谷",'<article class="speech-stage">'+figure+intro+'</article>');
 panel.querySelector('[data-act="beginPrologue"]').focus({preventScroll:true});
}
function newJourneySlot(){
 const bytes=crypto.getRandomValues(new Uint8Array(16));
 return "j-"+Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
}
function useJourney(slot){
 key=storyKey(slot);
 try{history.replaceState({...history.state,journeySlot:slot},"")}catch{}
}
function travelMenuURL(slot){
 const url=new URL(location.href);
 for(const name of ["scene","slot","start"])url.searchParams.delete(name);
 if(slot==="new")url.searchParams.set("start","new");
 else url.searchParams.set("slot",slot);
 return url.href;
}
function startNewJourney(){
 if(key){location.assign(travelMenuURL("new"));return}
 journeyLoading.enter("world","初入山海",()=>{
  useJourney(newJourneySlot());
  try{const url=new URL(location.href);url.searchParams.delete("start");url.searchParams.delete("slot");history.replaceState(history.state,"",url)}catch{}
  saved.prologuePending=true;
  save();
  showPrologue();
 });
}
function journeySummary(row){
 const date=row.at?new Date(row.at).toLocaleString("zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}):"旧存档";
 return row.place+" · "+row.realm+" "+row.level+"级 · "+date;
}
function journeyTitle(){
 const rows=availableJourneys(),latest=rows.find(row=>!row.slot.startsWith("manual-"));
 const main=latest?"read:"+latest.slot:"new";
 const buttons='<button class="journey-start" data-act="journey:'+main+'">开始游戏 <span aria-hidden="true">→</span></button>';
 const extra=(latest?btn("journey:new","新游戏"):"")+(rows.length?btn("journey:load","读取存档"):"");
 const lite=artRevisions["quick/plate-village.webp"]?artSource("quick/plate-village.webp"):"";
 const initial=lite?' style="--cover-paint:url('+lite+')"':"";
 openPanel("title","开始游戏",'<div class="journey-cover"'+initial+'><div><h1>赛博山海经</h1><p>'+(latest?"继续旅程 · "+journeySummary(latest):"新游戏 · 寒溪河谷 · 雾溪村")+'</p>'+buttons+'<div class="journey-alt">'+extra+'</div></div></div>');
 const cover=panel.querySelector(".journey-cover");
 if(lite)setTimeout(()=>{
  if(!cover.isConnected)return;
  const full=picture("plate-village.webp"),show=()=>{if(cover.isConnected)cover.style.removeProperty("--cover-paint")};
  if(pictureReady(full))show();else{full.addEventListener("load",show,{once:true});loadPicture(full,"low")}
 },500);
 panel.querySelector(".journey-start").focus({preventScroll:true});
}
function saveMenu(message=""){
 const rows=availableJourneys(),manuals=[1,2,3].map(i=>{
  const slot="manual-"+i,row=rows.find(r=>r.slot===slot);
  return '<div class="journey-slot"><div><b>手动存档 '+i+'</b><small>'+(row?journeySummary(row):"空存档位")+'</small></div>'+btn("journey:write:"+slot,row?"覆盖":"保存")+'</div>';
 }).join("");
 openPanel("saveMenu","游戏存档",'<h2>游戏存档</h2><p class="journey-status" role="status">'+(message||"任务和场景进度会自动保存，手动存档可保留一次独立进度。")+'</p>'+manuals+'<div class="modalactions">'+btn("journey:load","读取存档")+btn("journey:new","新游戏")+btn("close","返回游戏")+'</div>');
}
function loadMenu(){
 const rows=availableJourneys();
 const entries=rows.map(r=>{
  const label=r.slot.startsWith("manual-")?"手动存档 "+r.slot.slice(-1):"自动存档";
  return '<div class="journey-slot"><div><b>'+label+'</b><small>'+journeySummary(r)+'</small></div>'+btn("journey:read:"+r.slot,"读取")+'</div>';
 }).join("");
 openPanel("loadMenu","读取存档",'<h2>读取存档</h2><p>存档保存在当前浏览器。读取手动存档后，会另建自动存档。</p>'+(entries||'<p>尚无存档。</p>')+btn("journey:back","返回"));
}
function journeyAction(action){
 if(!action.startsWith("journey:"))return false;
 const [,command,slot]=action.split(":");
 if(run){notify("撤离并结算后可管理存档。");return true}
 if(command==="menu")saveMenu();
 if(command==="load")loadMenu();
 if(command==="back"){if(key)saveMenu();else journeyTitle()}
 if(command==="new")startNewJourney();
 if(command==="read"&&storyKey(slot)){
  if(readStorySlot(slot)){
   // A new history entry also separates a manual checkpoint from its working autosave.
   if(new URL(location.href).href===travelMenuURL(slot)){history.replaceState(null,"");location.reload()}
   else location.assign(travelMenuURL(slot));
  }else{loadMenu();panel.querySelector("p").textContent="这个存档已失效，请选择其他存档。"}
 }
 if((command==="write"||command==="overwrite")&&key&&/^manual-[123]$/.test(slot)){
  if(command==="write"&&readStorySlot(slot)){
   openPanel("replaceSave","覆盖存档",'<h2>覆盖手动存档 '+slot.slice(-1)+'？</h2><p>此位置将保存你现在的进度。</p><div class="modalactions">'+btn("journey:overwrite:"+slot,"确认覆盖")+btn("journey:back","取消")+'</div>');
  }else{
   const ok=writeCheckpoint(storyKey(slot));
   saveMenu(ok?"手动存档 "+slot.slice(-1)+" 已保存。":"保存失败。请检查浏览器的本地存储空间或权限。");
  }
 }
 return true;
}
function snapshotPosition(){
 if(saved.pending)return null;
 const actor=mode==="city"?city?.p:mode==="den"?den?.p:null;
 if(!actor)return null;
 return {area:mode==="den"?"den":city.area,x:actor.x,y:actor.y,heading:actor.heading,face:actor.face};
}
function writeCheckpoint(storageKey){
 try{
  const checkpoint=snapshotPosition();
  const data=JSON.stringify({...saved,checkpoint});
  const automatic=storageKey===key;
  if(automatic&&data===lastSnapshot)return true;
  if(automatic){
   const previous=JSON.parse(localStorage.getItem(key)||"null");
   // Keep a second tab from overwriting a newer save from this journey.
   if(previous&&previous.savedAt!==lastSaveAt){useJourney(newJourneySlot())}
   storageKey=key;
  }
  const at=Math.max(Date.now(),(lastSaveAt||0)+1);
  localStorage.setItem(storageKey,JSON.stringify({...saved,checkpoint,savedAt:at}));
  if(automatic){lastSnapshot=data;lastSaveAt=at}
  return true;
 }catch{return false}
}
function restorePosition(raw){
 const pt=raw?.checkpoint;
 if(!pt||raw.pending)return;
 if(pt.area==="den"&&saved.estate.owned)enterDen();
 const actor=mode==="den"&&pt.area==="den"?den.p:mode==="city"&&city.area===pt.area?city.p:null;
 if(!actor||!Number.isFinite(pt.x)||!Number.isFinite(pt.y)||!inside(pt.x,pt.y))return;
 actor.x=pt.x;actor.y=pt.y;actor.face=pt.face===-1?-1:1;
 if(Number.isFinite(pt.heading))actor.heading=pt.heading;
}
