"use strict";
const fishingWaters={
 villagePool:{title:"芦花渡静水",area:"village",x:1109,y:579,castX:1195,castY:596,pool:{saltfish:62,willowDace:30,mirrorCarp:8}},
 millPool:{title:"石桥回水湾",area:"reedbank",x:739,y:454,castX:800,castY:454,pool:{saltfish:38,emberPerch:36,frostTrout:21,moonVeil:5}}
};
const anglingBook={
 saltfish:{pulls:1,window:2.8,cm:[14,25],habit:"短漂钓浅水，一口便吞饵。"},
 willowDace:{pulls:1,window:1.9,cm:[12,23],habit:"贴着柳影游，咬口轻而快。"},
 emberPerch:{pulls:2,window:2.1,cm:[22,38],habit:"藏在石下，受惊时会猛窜一次。"},
 mirrorCarp:{pulls:2,window:1.9,cm:[32,56],habit:"沉底啄饵，遛到近岸才肯翻身。"},
 frostTrout:{pulls:3,window:1.8,cm:[34,67],habit:"逆流冲刺，缓过劲来再收线。"},
 moonVeil:{pulls:3,window:1.55,cm:[45,84],habit:"长尾绕流，第三次回身方能起水。"}
};
function readAngling(raw){
 const state={rod:raw?.rod===true,bait:Math.max(0,Math.min(6,Math.trunc(Number(raw?.bait)||0))),records:{}};
 for(const id of Object.keys(anglingBook)){
  const record=raw?.records?.[id];
  if(Number.isSafeInteger(record?.count)&&record.count>0)state.records[id]={count:record.count,best:Math.min(anglingBook[id].cm[1],Math.max(0,Number(record.best)||0))};
 }
 return state;
}
function anglingSkill(){return Object.values(saved.angling.records).reduce((n,r)=>n+r.count,0)}
// Records from existing saves determine practice. Habitat weights never depend on skill.
const fishingTuning={practiceCap:40,biteBase:.86,biteBonus:.06,waitMin:1.8,waitSpread:1.6,waitReduction:.12};
function castOdds(skill){
 const t=fishingTuning,practice=Math.min(1,Math.max(0,skill)/t.practiceCap);
 return {bite:t.biteBase+practice*t.biteBonus,waitScale:1-practice*t.waitReduction}
}
let fishing=null;
function fishingLocation(){
 if(!fishing)return false;
 const bank=fishingWaters[fishing.spot];
 return bank.area==="village"?atCounter(fishing.spot):run?.room===bank.area&&dist(run.p,bank)<radius&&clearLine(run.p,bank);
}
function openFishing(spot){
 const bank=fishingWaters[spot];
 fishing={spot,id:null,phase:"ready",pull:0,notice:""};
 if(!fishingLocation()){fishing=null;return}
 const actor=run?.p||city.p;
 actor.face=bank.castX>actor.x?1:-1;actor.heading=Math.atan2((bank.castY-actor.y)/.61,bank.castX-actor.x);actor.moving=false;
 if(run)run.goal=null;else city.goal=null;
 openPanel("fishing",bank.title,"");paintFishing();
}
function fishingKit(){
 if(!atCounter("boatman")||panelName!=="dialogue"||conversation?.who!=="boatman")return;
 const kit=saved.angling,first=!kit.rod;kit.rod=true;kit.bait=6;save();worldAudio.foley("cloth");
 startSpeech("boatman","daily","",first?"陆栖解下竹竿，把麻线穿过竿梢。「竿归你了，饵盒里有六团米糠。芦花渡下游静水钓盐鳞鱼。等红漂整个沉下去再提，有大鱼挣线就先缓一缓。」":"「装好了，六团米糠饵。余下的撒在柳树根边，引鱼回来。」");
}
function fishingJournal(){
 return '<details class="fish-journal"><summary>渔具与鱼谱　'+(saved.angling.rod?"旧竹竿 · 米糠饵 "+saved.angling.bait+"/6":"向雾溪村摆渡人陆栖领竿")+'</summary><div class="fish-entries">'+Object.entries(anglingBook).map(([id,f])=>{
  const r=saved.angling.records[id];
  return '<div>'+artTile(id)+'<span><b>'+names[id]+'</b><small>'+Object.values(fishingWaters).filter(w=>w.pool[id]).map(w=>w.title).join(" / ")+'</small></span><em>'+(r?r.count+" 尾 · 最长 "+r.best+" 厘米":"尚未钓获")+'</em></div>';
 }).join("")+'</div></details>';
}
function paintFishing(){
 if(!fishing||panelName!=="fishing")return;
 const f=fishing,bank=fishingWaters[f.spot],kit=saved.angling,skill=anglingSkill(),ready=f.phase==="ready"||f.phase==="caught"||f.phase==="lost";
 const habitat=Object.keys(bank.pool).map(id=>names[id]).join("、");
 const label=!kit.rod?"向陆栖领取竹竿和米糠饵。":!kit.bait?"饵盒空了，找陆栖补满。":"挂上一团米糠饵，等漂尖没入水中再提竿。";
 const messages={waiting:"浮漂轻晃，等它彻底没入水中。",bite:f.pull?"鱼势已缓，收线！":"浮漂下沉，提竿！",running:"鱼在挣线，先稳住竹竿。"};
 const action=ready?btn("fish:cast","挂饵抛竿",!kit.rod||!kit.bait):btn("fish:pull",f.pull?"收线":"提竿");
 panel.innerHTML='<div class="fish-panel" data-phase="'+f.phase+'"><div class="fish-heading"><h2>'+bank.title+'</h2><span>熟练 '+skill+'　米糠饵 '+kit.bait+'/6</span></div>'+(ready?'<p>本水域常见与稀有鱼种　'+habitat+'</p>':'')+'<p role="status">'+(f.notice||messages[f.phase]||label)+'</p><div class="modalactions">'+action+btn("close","收竿离开")+'</div></div>';
 mountInventoryArt(panel);
}
function fishFits(id){return matchingStack({id},sideEntries("bag"))||firstSpace({id},currentPack(),sideEntries("bag"))}
function fishingAction(a){
 if(a==="fish:kit"){fishingKit();return true}
 if(!a.startsWith("fish:"))return false;
 if(!fishing||panelName!=="fishing"||!fishingLocation())return true;
 const f=fishing,kit=saved.angling,cmd=a.split(":")[1];
 const ready=["ready","caught","lost"].includes(f.phase);
 if(cmd==="cast"&&ready&&kit.rod&&kit.bait>0){
  if(!Object.keys(fishingWaters[f.spot].pool).some(fishFits)){f.notice="行囊已无处收鱼，先整理一些空间。";paintFishing();return true}
  const odds=castOdds(anglingSkill());
  f.id=Math.random()<odds.bite?weightedItem(fishingWaters[f.spot].pool):null;
  kit.bait--;save();f.phase="waiting";f.notice="";f.pull=0;f.cast=time;f.next=time+(fishingTuning.waitMin+Math.random()*fishingTuning.waitSpread)*odds.waitScale;
  pose(run?.p||city.p,"cast",.55);worldAudio.foley("fishCast");paintFishing();
 }
 if(cmd==="pull"&&!ready){
  if(f.phase!=="bite"||time>=f.next){f.phase="lost";f.notice="鱼脱钩了。等浮漂完全沉下、鱼线松开时再收线。";worldAudio.foley("fishCast")}
  else{
   const spec=anglingBook[f.id];f.pull++;pose(run?.p||city.p,"cast",.48);worldAudio.foley("fishReel");
   if(f.pull<spec.pulls){f.phase="running";f.next=time+1.05+Math.random()*.8}
   else{
    const piece=newPiece(f.id),stack=matchingStack(piece,sideEntries("bag")),pos=stack?null:firstSpace(piece,currentPack(),sideEntries("bag"));
    if(!stack&&!pos){f.phase="lost";f.notice="行囊放不下，你解钩放走了这条鱼。"}
    else{
     if(stack){stack.qty++;if(run)run.bag[f.id]++}else insertPiece("bag",{...piece,...pos});
     const length=spec.cm[0]+Math.floor(Math.random()*(spec.cm[1]-spec.cm[0]+1)),record=kit.records[f.id]??={count:0,best:0};
     const first=!record.count,newBest=length>record.best;
     record.count++;record.best=Math.max(record.best,length);if(run)run.harvested++;
     f.phase="caught";f.land=time;f.notice=(first?"首次钓获 ":"钓获 ")+names[f.id]+" · "+length+" 厘米"+(!first&&newBest?" · 新纪录":"")+(run?"。已装包，撤回后可交付。":"。已放入行囊。");
     save();if(run)updateHud();else refreshCityHud(true);
    }
   }
  }
  paintFishing();
 }
 return true;
}
function tickFishing(){
 const actor=run?.p||city?.p;
 if(actor&&fishing&&panelName==="fishing"&&(actor.poseUntil||0)<time&&["waiting","running","bite"].includes(fishing.phase))pose(actor,"search",.65);
 const f=fishing;if(!f||panelName!=="fishing"||time<f.next)return;
 if(f.phase==="waiting"&&!f.id){f.phase="lost";f.notice="饵团散尽，水面没有动静。换一团饵再试。";paintFishing();return}
 if(f.phase==="waiting"||f.phase==="running"){
  f.phase="bite";f.next=time+anglingBook[f.id].window;worldAudio.foley("fishDip");paintFishing();
 }else if(f.phase==="bite"){
  f.phase="lost";f.notice="水面恢复了平静，鱼已松口。可以重新挂饵。";paintFishing();
 }
}
function paintFishingLine(){
 if(panelName!=="fishing"||!fishing||!["waiting","running","bite","caught"].includes(fishing.phase))return;
 const f=fishing,bank=fishingWaters[f.spot],p=run?.p||city.p,project=spatial3D?projectDiorama:projectPaintedActor;
 if(f.phase==="caught"&&time-f.land>.68)return;
 const actor=project(p.x,p.y,spatial3D?32*surveyScale:32),water=project(bank.castX,bank.castY,2),lift=f.phase==="bite"?4:0;
 if(actor[2]<8||water[2]<8)return;
 const t=Math.min(1,(time-f.cast)/.42),jerk=f.phase==="running"?Math.sin(time*10)*7:0;
 const x=actor[0]+(water[0]-actor[0])*t+jerk,y=actor[1]+(water[1]-actor[1])*t-60*Math.sin(t*Math.PI)+Math.sin(time*3)*2+lift;
 const tipX=actor[0]+(x-actor[0])*.46,tipY=Math.min(y,actor[1])-24+jerk;
 ctx.save();ctx.lineCap="round";ctx.strokeStyle="#a98b52";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(actor[0],actor[1]);ctx.quadraticCurveTo(tipX,tipY-7,tipX+4,tipY+2);ctx.stroke();
 ctx.strokeStyle="#e4f0d7bd";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(tipX+4,tipY+2);ctx.quadraticCurveTo((tipX+x)/2,tipY+14,x,y);ctx.stroke();
 const ripple=5+(time*12)%12;ctx.beginPath();ctx.strokeStyle="#d2f9f0b5";ctx.ellipse(x,y+2,ripple,ripple*.30,0,0,7);ctx.stroke();
 ctx.fillStyle=f.phase==="bite"?"#f0ce60":"#ac4935";ctx.fillRect(x-2,y-(lift?1:8),4,lift?3:8);
 if(f.phase==="caught"){
  const u=Math.min(1,(time-f.land)/.68);
  if(u<1){const tile=inventorySprite(f.id);if(tile)ctx.drawImage(tile,x+(actor[0]-x)*u-18,y+(actor[1]-y)*u-55*Math.sin(u*Math.PI)-14,36,28)}
 }
 ctx.restore();
}
