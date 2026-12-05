"use strict";

const oldStorySlots={legacy:"shanhai.leize.save.v1",river:"shanhai.leize.river.v1"};
const journeyPrefix="shanhai.leize.journey.";
function storyKey(slot){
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
 const slots=Object.keys(oldStorySlots);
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
  journeys.push({slot,place:roomsCity[o.settlement].name,realm:o.phase===2?realms[rank].name:o.phase?"练气":"凡人",
   level:1+Math.floor(o.xp/30),at:Number.isFinite(raw.savedAt)?raw.savedAt:0});
 }
 return journeys.sort((a,b)=>b.at-a.at);
}
function showPrologue(){
 const links=availableJourneys().map(j=>{
  const url=new URL(location.href);
  url.searchParams.set("slot",j.slot);
  url.searchParams.delete("scene");
  url.hash="";
  const link=document.createElement("a");
  link.href=url.href;
  const progress=j.realm+" · "+j.level+"级";
  const date=j.at?new Date(j.at).toLocaleString("zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}):"旧存档";
  link.textContent=j.place+"　"+progress+"　"+date;
  return link.outerHTML;
 }).join("");
 const resume=links?'<details class="story-resume"><summary>继续已有存档</summary><div>'+links+'</div></details>':"";
 const figure='<figure class="speech-figure">'+portraitArt("hero")+'<figcaption><small>凡人</small><b>雾溪渔户</b></figcaption></figure>';
 const intro='<div class="speech-copy"><div class="speech-heading"><small>序章 · 寒溪河谷</small><b>雾溪村</b></div><div class="speech-columns"><p class="speech-text">潮退了一夜，井水还是咸的。你把爹留下的旧木箱推回窗边。门外传来岑婆的声音：「来搭把手吧，网还在，最后两枚浮子叫水冲走了。」</p></div><div class="speech-bottom">'+speechChoice("beginPrologue","出门找岑婆",true)+speechChoice("close","先看看家里")+resume+'</div></div>';
 openPanel("prologue","序章 · 寒溪河谷",'<article class="speech-stage">'+figure+intro+'</article>');
 panel.querySelector('[data-act="beginPrologue"]').focus({preventScroll:true});
}
function beginJourney(){
 if(key)return;
 const bytes=crypto.getRandomValues(new Uint8Array(16));
 const slot="j-"+Array.from(bytes,n=>n.toString(16).padStart(2,"0")).join("");
 key=storyKey(slot);
 // A reload resumes this history entry. Visiting the ordinary game link opens the prologue.
 try{history.replaceState({...history.state,journeySlot:slot},"")}catch{}
 save();
}
