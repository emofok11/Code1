"use strict";

function identityName(){
 return licensed()?sects[saved.sect][0]:saved.origin.phase?"青岚弟子":"雾溪渔户";
}
function updateCharacterHud(){
 const origin=saved.origin;
 const level=discipleLevel();
 const progress=origin.xp%30;
 const root=roots[origin.root];
 document.getElementById("identityName").textContent=identityName();
 document.getElementById("identityRealm").textContent=realm().name+" · "+level+"级";
 document.getElementById("identityRoot").textContent=root?root.name:"灵根未测";
 const equipped=origin.phase?manuals[saved.practice.main]:null;

 document.getElementById("identityMove").textContent=equipped?equipped.name:"三式斩";
 document.getElementById("identityMoveKey").textContent=equipped?"Z":"Q";
 if(document.body.dataset.mode!=="raid")updateVitals(null);
 const xp=document.getElementById("identityXp");
 xp.value=progress;
 xp.title="距下一级还需 "+(30-progress)+" 历练";
 xp.setAttribute("aria-valuetext",progress+" / 30 历练");
 document.getElementById("xpCount").textContent=progress+"/30";
 for(const wallet of document.querySelectorAll("[data-wallet]"))wallet.textContent=saved.coins.toLocaleString("zh-CN");
}

// Only equipped techniques and actions unlocked by the story enter this catalogue.
function playerSkills(){
 const p=saved.practice;
 const available=[
  {id:"melee",key:"Q",name:"三式斩",icon:"blade",role:"近战",info:"连续轻按打出三段斩击，第三击打断蓄势。"+(saved.origin.reedArt?" 已习芦刀势，每击额外造成 4 点伤害。":""),qi:0},
  {id:"guard",key:"Shift",name:"架盾",icon:"sigil",role:"防御",info:"按住抵挡正面攻击。迎击瞬间架盾可招架，回复架势和灵力。",qi:0}
 ];
 if(licensed())available.push(
  {id:"launch",key:"E",name:"挑空",icon:"blade",role:"起手",info:"挑起身前轻型异兽，接三式斩可追打浮空目标。",qi:9},
  {id:"fire",key:"G",name:"雷铳",icon:"target",role:"远程",info:"射击视线内的目标。积水导电可增伤，枪声会引来追猎。",qi:0,cd:.34},
  {id:"dash",key:"空格",name:"跃迁",icon:"compass",role:"闪避",info:"向移动方向突进，短暂避开伤害。负重越高，跃迁越短。",qi:12,cd:2}
 );
 for(const [slot,id] of [p.main,p.sub].entries()){
  if(!saved.origin.phase||!id||!p.known.includes(id)||slot>=realm().slots)continue;
  const m=manuals[id];
  available.push({id:slot?"sub":"main",key:slot?"X":"Z",name:m.name,glyph:m.glyph,role:m.kind.split(" · ").pop(),slot:slot?"副功":"主功",info:m.desc,
   qi:m.qi,cd:m.cd,bond:licensed()&&m.bond&&resonance(id)?m.combo:""});
 }
 if(licensed()){
  const sect=sects[saved.sect], relic=artifacts[p.artifact], seal=seals[run?.sealType||p.seal];
  available.push(
   {id:"skill",key:"V",name:sect[1],icon:"bolt",role:["控场","防御","脱身"][saved.sect],slot:"宗门",info:sect[2],qi:24,cd:6+saved.wear*1.3},
   {id:"relic",key:"C",name:relic.name,glyph:relic.glyph,role:"御器",slot:"法宝",info:relic.desc,qi:18,cd:9+saved.wear},
   {id:"seal",key:"R",name:seal.name,glyph:seal.glyph,role:"施符",slot:"符匣",info:seal.desc,qi:0,cd:2}
  );
 }
 return available;
}
function sealCharges(){
 return run?run.sealCount:Math.min(realm().seals,saved.practice.stock[saved.practice.seal]);
}
const skillTimers={
 guard:r=>r.duel.blockCD,main:r=>r.duel.manual[0],sub:r=>r.duel.manual[1],
 seal:r=>r.duel.seal,relic:r=>r.duel.relic,skill:r=>r.skill,dash:r=>r.dash,fire:r=>r.fire
};
function skillReadiness(s,r){
 if(!r)return null;
 const d=r.duel;
 if(s.id==="guard"&&d.block)return {text:"架势 "+Math.ceil(d.brace),kind:"active"};
 if(s.id==="seal"&&!r.sealCount)return {text:"符匣已空",kind:"low"};
 const left=skillTimers[s.id]?.(r) || 0;
 if(left>0)return {text:(left<1?left.toFixed(1):Math.ceil(left))+" 秒",kind:"cool",fraction:s.cd?Math.min(1,left/s.cd):0};
 if(s.id==="guard"&&d.brace<10)return {text:"架势不足",kind:"low"};
 if(r.p.qi<s.qi)return {text:"灵力不足",kind:"low"};
 if(d.block&&s.id!=="dash")return {text:"松开格挡",kind:"held"};
 if(r.channel&&!["dash","fire"].includes(s.id))return {text:"引导中",kind:"held"};
 if(d.lock>0&&["fire","launch"].includes(s.id))return {text:"收招中",kind:"held"};
 return null;
}
function skillCost(s){
 return s.id==="seal"?"消耗 1 枚 · 现有 "+sealCharges()+" 枚":s.qi?s.qi+" 灵力":"无灵耗";
}
function skillIcon(s){
 return s.glyph?'<span aria-hidden="true">'+s.glyph+'</span>':'<svg aria-hidden="true"><use href="#'+s.icon+'"/></svg>';
}
function skillSheet(){martialFolio("moves")}
function setTechExpanded(expanded){
 frame.classList.toggle("tech-open",expanded);
 const toggle=document.querySelector(".tech-key");
 toggle.textContent=expanded?"收起招式":"更多招式";
 toggle.setAttribute("aria-expanded",String(expanded));
}
let barSignature="",barMoves=[];
function refreshSkillBar(r){
 const p=saved.practice;
 const signature=[saved.origin.phase,saved.rank,saved.sect,p.main,p.sub,p.artifact,r.sealType,saved.wear,saved.origin.reedArt].join("/");
 if(signature!==barSignature){
  barSignature=signature;
  barMoves=playerSkills().map(s=>{
   const el=document.querySelector(s.id==="guard"?"#guardKey":'.actionbar [data-act="'+s.id+'"]');
   const badge=el.querySelector("kbd");
   const label=document.createElement("span"),detail=document.createElement("small"),copy=document.createElement("span");
   label.textContent=s.name;copy.className="move-copy";copy.append(label,detail);
   const emblem=document.createElement("i");emblem.className="move-icon";emblem.innerHTML=skillIcon(s);el.replaceChildren(badge,emblem,copy);el.classList.add("move-key");
   el.title=s.key+" · "+s.name+"｜"+s.info+" "+(s.id==="seal"?"每次消耗 1 枚":skillCost(s))+(s.cd?"，冷却 "+Number(s.cd.toFixed(2))+" 秒":"");
   return {s,el,detail};
  });
  for(const id of ["main","sub"])document.querySelector('.actionbar [data-act="'+id+'"]').hidden=!barMoves.some(({s})=>s.id===id);
 }
 for(const {s,el,detail} of barMoves){
  const state=skillReadiness(s,r);
  const normal=s.id==="seal"?"符匣 ×"+r.sealCount:s.id==="guard"?"按住防御":s.role+(s.qi?" · "+s.qi+"灵力":"");
  const text=state?state.text:normal;
  if(detail.textContent!==text)detail.textContent=text;
  const kind=state?.kind||"ready";
  if(el.dataset.ready!==kind)el.dataset.ready=kind;
  if(kind==="cool"&&s.cd)el.style.setProperty("--remaining",(100*state.fraction).toFixed(0)+"%");
 }
}
