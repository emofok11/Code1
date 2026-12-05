"use strict";

function updateVitals(r){
 const qiLimit=qiMax();
 const hp=r?Math.max(0,Math.ceil(r.p.hp)):hpMax;
 const qi=r?Math.max(0,Math.floor(r.p.qi)):qiLimit;
 $("#healthGauge").value=hp;
 $("#hp").textContent=hp+"/"+hpMax;
 $("#spiritGauge").max=Math.max(1,qiLimit);
 $("#spiritGauge").value=qi;
 $("#qi").textContent=qiLimit?qi+"/"+qiLimit:"未引气";
 if(r){
  const brace=Math.max(0,Math.ceil(r.duel.brace));
  $("#braceGauge").value=brace;
  $("#braceCount").textContent=brace+"/65";
 }
}

const portraitCells=["hero","netkeeper","boatman","hillmaster","officer","merchant","engineer","doctor","hydro","courier"];
function portraitArt(id){
 const i=portraitCells.indexOf(id);
 return i<0?'<canvas class="resident-bust" width="160" height="160"></canvas>':'<i class="painted-face" aria-hidden="true" style="--face-x:'+i%5*25+'%;--face-y:'+Math.floor(i/5)*100+'%"></i>';
}
function drawResidentBust(id){
 const canvas=panel.querySelector(".resident-bust");
 if(!canvas)return;
 const s=locationIndex[id].spot,cell=residentPoseCell(s,s.local.frame);
 function draw(){
  if(!canvas.isConnected)return;
  const [x,y,w,h]=cell.src,side=Math.min(150,w);
  const g=canvas.getContext("2d");g.imageSmoothingEnabled=false;
  g.drawImage(cell.image,x+(w-side)/2,y+Math.max(0,h-cell.height-14),side,side,0,0,160,160);
 }
 if(cell.image.naturalWidth)draw();else cell.image.addEventListener("load",draw,{once:true});
}

function nextGoal(id){return contracts[id].goals.find(g=>!met(id,g))}
function carriedGoal(g){
 return g?.item&&(saved[g.item]||0)+saved.kit.carry.reduce((n,p)=>n+(p.id===g.item?p.qty:0),0)>=g.count;
}
function questHint(id){
 const q=contracts[id],who=people[q.giver].name;
 if(stage(id)!=="active")return "找"+who+"接取委托";
 if(ready(id))return "回到"+who+"身边交付";
 const g=nextGoal(id);
 if(carriedGoal(g))return (saved.origin.phase?"存好":"回老屋存好")+names[g.item]+"，再找"+who;
 if(g.item){
  const where=locationIndex[g.where]?.spot.title||raidHints[g.where];
  return (where?where+" · ":"")+"收集"+names[g.item]+" "+Math.min(g.count,saved[g.item]||0)+"/"+g.count;
 }
 return goalText(id,g);
}
function followQuest(id){
 if(mode!=="city"||!(stage(id)==="active"||obtainable(id)))return;
 if(stage(id)==="active"&&carriedGoal(nextGoal(id))){if(!saved.origin.phase)guideTo("cottageChest");else openKit();return}
 guideTo(targetFor(id));
}
function updateSecondaryQuest(primary){
 const secondary=primary&&Object.keys(contracts).find(id=>id!==primary&&stage(id)==="active"&&contracts[id].line!==contracts[primary].line);
 const row=$("#citySecondary");
 row.hidden=!secondary;
 if(!secondary)return;
 const q=contracts[secondary],state=storyLines[q.line].split(" · ")[0]+(ready(secondary)?" · 待交付":" · 进行中");
 const hint=questHint(secondary);
 if(row.dataset.key===secondary+"|"+state+"|"+hint)return;
 row.dataset.key=secondary+"|"+state+"|"+hint;
 row.querySelector("small").textContent=state;
 row.querySelector("b").textContent=q.title;
 row.querySelector("p").textContent=hint;
}

let conversation=null,speechTimer=0,speechAuto=false;
function endConversation(){
 clearTimeout(speechTimer);if(conversation){worldAudio.stopVoice();releaseStoryCamera()}conversation=null;
}
function speechPassages(text){
 // Keep stage directions and actual quoted dialogue distinct in authored quests.
 const quote=text.match(/^([^「]*)「([^」]+)」([\s\S]*)$/);
 if(quote)return [{aside:quote[1],text:quote[2]},...(quote[3]?[{aside:"",text:quote[3],narrative:true}]:[])];
 const sentences=text.match(/[^。！？]+[。！？]?/g)||[text];
 const pages=[];
 for(const part of sentences){
  const last=pages[pages.length-1];
  if(last&&last.text.length+part.length<=62)last.text+=part;else pages.push({text:part});
 }
 return pages;
}
function speechChoice(action,label,primary=false){
 return '<button class="speech-choice'+(primary?' chosen':'')+'" data-act="'+action+'">'+label+'<span aria-hidden="true">›</span></button>';
}
function questTopics(who){
 const ids=Object.keys(contracts).filter(id=>contracts[id].giver===who&&(stage(id)==="active"||obtainable(id)));
 ids.sort((a,b)=>Number(ready(b))-Number(ready(a))||Number(b===activeQuest())-Number(a===activeQuest()));
 return ids.map((id,i)=>{
  const q=contracts[id],available=stage(id)!=="active";
  const status=ready(id)?"交付":available?"可接":"进度";
  return speechChoice("questTalk:"+id,'<small>'+storyLines[q.line].split(" · ")[0]+' · '+status+'</small>'+q.title,i===0);
 }).join("");
}
function showDialogue(id){
 if(!atCounter(id))return;
 city.contact=id;
 const spot=locationIndex[id].spot;
 let line=spot.local?spot.local.line+(id==="commuter"&&saved.story.order?orderText():""):talkLine(id);
 if(id==="netkeeper"){
  if(ready("net"))line="是这两枚。你瞧，槽口还留着你爹打结的印子。把网浮给我，我来穿绳。";
  else if(stage("net")==="done")line=ready("broth")?"把鱼搁在灶边吧，水刚开。青苔留给我，我去给摆渡的换药。":"听，浮子碰在船帮上了。好多天没听见这声响了。";
  else if(stage("net")==="active")line="从芦花渡看过去，西边那只旧筐还露着一角。赶在涨潮前回来，我给你留门。";
 }
 startSpeech(id,"greeting","",line);
}
function showQuestResponse(id,state){
 const q=contracts[id];
 if(!atCounter(q.giver))return;
 startSpeech(q.giver,state,id,state==="delivered"?q.outro:questHint(id));
 refreshCityHud(true);
}
function startSpeech(who,kind,questId,text){
 beginStoryCamera(who);
 conversation={who,kind,questId,pages:speechPassages(text),page:0};
 paintSpeech();
}
function speakerActions(state){
 const {who,kind,questId}=state;
 if(kind==="greeting"){
  let choices=questTopics(who);
  if(residentDuties[who])choices+=speechChoice("dailyTalk","随口聊聊");
  if(who==="merchant")choices+=speechChoice("service:trade","买卖货物");
  if(who==="doctor")choices+=speechChoice("service:medicine","配领补给");
  return choices;
 }
 if(kind==="brief"){
  if(ready(questId))return speechChoice("deliver:"+questId,"交付委托",true);
  if(obtainable(questId))return speechChoice("accept:"+questId,"接受委托",true);
  return speechChoice("followQuest:"+questId,"前往目标",true);
 }
 if(kind==="accepted")return speechChoice("followQuest:"+questId,"前往目标",true);
 return questTopics(who);
}
function questDetails(id,completed){
 const q=contracts[id];
 const goals=completed?"":'<ul class="speech-goals">'+q.goals.map(g=>'<li data-met="'+met(id,g)+'"><span aria-hidden="true">'+(met(id,g)?"✓":"◇")+'</span>'+goalText(id,g)+'</li>').join("")+'</ul>';
 return '<aside class="speech-details"><small>'+(completed?"已领取":"委托目标")+'</small>'+goals+'<div class="speech-reward">'+(completed?"":"报酬　")+rewardText(q)+'</div></aside>';
}
function paintSpeech(){
 clearTimeout(speechTimer);
 const state=conversation;
 if(!state)return;
 const {who,kind,questId,pages,page}=state;
 const spot=locationIndex[who].spot,person=people[who];
 const name=person?.name||spot.title,role=person?.role||roomsCity[city.area].name;
 const q=contracts[questId],passage=pages[page],last=page===pages.length-1;
 const label=kind==="accepted"?"已接取":kind==="delivered"?"已交付":kind==="brief"?(ready(questId)?"待交付":stage(questId)==="active"?"进行中":"可接取"):"";
 const subtitle=q?storyLines[q.line].split(" · ")[0]+'　/　'+label:roomsCity[city.area].name;
 const bodyRole=kind==="accepted"?"下一步":kind==="brief"&&stage(questId)==="active"?"手册记录":passage.narrative?"行记":"";
 const message=(passage.aside?'<p class="stage-direction">'+clueInk(passage.aside)+'</p>':"")+'<p class="speech-text" aria-live="polite">'+(bodyRole?'<small>'+bodyRole+'</small>':"")+clueInk(passage.text)+'</p>';
 const details=last&&(kind==="brief"||kind==="delivered")?questDetails(questId,kind==="delivered"):"";
 const actions=last?speakerActions(state):speechChoice("speechNext",'继续 <kbd>F</kbd>',true);
 const auto=pages.length>1?'<button data-act="speechAuto" aria-pressed="'+speechAuto+'">自动'+(speechAuto?" · 开":"")+'</button>':"";
 const back=kind==="brief"||kind==="accepted"||kind==="daily"?'<button data-act="talk:'+who+'">其他话题</button>':"";
 const figure='<figure class="speech-figure">'+portraitArt(who)+'<figcaption><small>'+role+'</small><b>'+name+'</b></figcaption></figure>';
 const pageNo=pages.length>1?'<span class="speech-page">'+String(page+1).padStart(2,"0")+' / '+String(pages.length).padStart(2,"0")+'</span>':"";
 const markup='<article class="speech-stage">'+figure+'<div class="speech-copy"><div class="speech-heading"><small>'+subtitle+'</small>'+(q?'<b>'+q.title+'</b>':'')+pageNo+'</div><div class="speech-columns"><div>'+message+'</div>'+details+'</div><div class="speech-bottom"><div class="speech-choices">'+actions+'</div><div class="speech-tools">'+auto+back+'<button data-act="close">告辞 <kbd>Esc</kbd></button></div></div></div></article>';
 const previous=panel.querySelector(":focus")?.dataset.act;
 openPanel("dialogue",name+" · "+(q?q.title:"交谈"),markup);
 drawResidentBust(who);
 const buttons=[...panel.querySelectorAll("button")];
 const focus=buttons.find(b=>b.dataset.act===previous)||buttons.find(b=>b.classList.contains("chosen"))||buttons[0];
 focus?.focus({preventScroll:true});
 const voiceDone=worldAudio.speak(state,page,passage.text,!bodyRole);
 if(speechAuto&&!last){
  speechTimer=setTimeout(async()=>{
   await voiceDone;
   if(speechAuto&&modal.open&&panelName==="dialogue"&&conversation===state&&state.page===page)conversationAction("speechNext")
  },Math.max(3200,((passage.aside||"")+passage.text).length*150))
 }
}
function conversationAction(a){
 const [op,id]=a.split(":");
 if(op==="followQuest"&&contracts[id]){followQuest(id);return true}
 if(panelName!=="dialogue"||!conversation)return false;
 if(op==="dailyTalk"){
  const who=conversation.who,s=locationIndex[who].spot,job=dutyStop(s,s.duty?.at||0);
  if(job)startSpeech(who,"daily","",job.line);return true
 }
 if(op==="speechNext"){
  if(conversation.page<conversation.pages.length-1){conversation.page++;paintSpeech()}
  return true;
 }
 if(op==="speechAuto"){speechAuto=!speechAuto;paintSpeech();return true}
 if(op==="questTalk"){
  const q=contracts[id],who=conversation.who;
  if(q&&q.giver===who&&atCounter(who)&&(stage(id)==="active"||obtainable(id))){
   const text=stage(id)==="active"?(ready(id)?"委托目标已达成，可以向"+people[who].name+"交付。":questHint(id)):q.intro;
   startSpeech(who,"brief",id,text);
  }
  return true;
 }
 return false;
}

