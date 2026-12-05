"use strict";
const groundDistance=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)/.61);
function inReach(source,target,reach){return target.hp>0&&groundDistance(source,target)<=reach&&combatSight(source,target)}
function targetsIn(reach){return run.mobs.filter(m=>inReach(run.p,m,reach))}
function headingTargets(reach,angle=facing(run.p)){
 const p=run.p;
 const c=Math.cos(angle),s=Math.sin(angle);
 return targetsIn(reach).filter(m=>{const x=m.x-p.x,y=(m.y-p.y)/.61;return x*c+y*s>=-14&&Math.abs(-x*s+y*c)<reach*.88})
}
function combatReady(){return run&&run.p.hp>0&&mode==="raid"&&!modal.open&&!run.channel&&!run.duel.block}
function breakCast(m,duration){
 if(!m.hp)return;
 m.bite=null;m.rush=null;if(m.cast){m.cast=null;m.cool=Math.max(m.cool,duration+.4);pop(m,"破势","#ffe39e")}
 m.stun=Math.max(m.stun,duration)
}
function cueStrike(m,amount,color="#f6c98e",sound=saved.practice.arm){
 if(m.hp<=0)return;worldAudio.foley(sound);fx(run.p,m,color);hit(m,amount)
}
function melee(launch=false,angle){if(launch&&!licensed())return;
 if(!combatReady())return;const r=run,d=r.duel,p=r.p;
 if(d.lock>0){if(!launch&&d.lock<.14){d.buffer=true;d.bufferAngle=angle}return}
 if(launch&&p.qi<9){notify("挑空需要 9 灵力");return}
 endSearch();r.goal=null;r.hidden=0;
 if(Number.isFinite(angle)){p.heading=angle;p.face=Math.cos(angle)<0?-1:1}
 if(launch)p.qi-=9;
 const step=launch?0:(d.chain>0?d.combo%3+1:1);
 d.combo=step;d.chain=launch?0:.88;d.lock=launch?.49:[0,.26,.29,.44][step];d.buffer=false;
 pose(p,launch?"launcher":"melee"+step,d.lock+.06);r.noise=Math.min(20,r.noise+.55);
 d.swing={left:launch?.16:step===3?.18:.09,step,launch,angle:facing(p)};worldAudio.foley("swing",launch||step===3?1.1:.76)
}
function resolveSwing(step,launch,angle){
 const r=run,d=r.duel,p=r.p;p.heading=angle;p.face=Math.cos(angle)<0?-1:1;emitTechnique(launch?"rise":"cut",step);
 const arm=saved.practice.arm,victims=headingTargets(arm==="whip"&&!launch?146:launch?91:step===3?106:89,angle);
 for(const m of victims){
  const air=m.air>0,big=isGreatBeast(m);
  if(d.fold>0&&r.clock<d.foldUntil){d.fold--;cueStrike(m,26,"#f2b9f4","moonbook")}
  const flank=(p.x-m.x)*m.face>9,bonus=arm==="claw"&&(air||flank)?8:0;
  cueStrike(m,bonus+(saved.origin.reedArt?4:0)+(saved.origin.root==="metal"?3:0)+(launch?18:[0,17,21,30][step])+(air?8:0)+(m.stun>.5&&big?5:0),"#f6c98e",launch?"rise":arm);
  if(!m.hp)continue;
  if(arm==="whip"&&!big&&!launch){move(m,(p.x-m.x)*.24,(p.y-m.y)*.24);if(d.scan)m.stun=Math.max(m.stun,.55)}
  if(launch||step===3){breakCast(m,big?.45:.65);if(!big){m.air=launch?.95:air?.68:0;move(m,Math.cos(facing(p))*(launch?9:20),Math.sin(facing(p))*.61*(launch?9:20))}}
  else if(!big){m.stun=Math.max(m.stun,air?.32:.16);if(air)m.air=Math.max(m.air,.3)}
 }
 if(victims.length)pop(p,launch?"挑星":step===3?"三式 · 断脉":step+" 连","#e6d1a4");

}
function guardDown(){
 if(!run?.p.hp||modal.open||run.channel)return;const d=run.duel;
 if(d.block||d.blockCD>0||d.brace<10)return;
 endSearch();run.goal=null;d.block=true;d.parry=stage("fang")==="done"?.29:.21;d.buffer=false;pose(run.p,"block",.5)
}
function guardUp(){if(!run?.duel?.block)return;const d=run.duel;d.block=false;d.parry=0;d.blockCD=.32;if(run.p.pose==="block")run.p.poseUntil=0}
function blockDamage(n,source){
 const d=run.duel,p=run.p;if(!d.block||!source||(source.x-p.x)*Math.cos(facing(p))+(source.y-p.y)/.61*Math.sin(facing(p))< -12)return n;
 if(d.parry>0){d.parry=0;d.brace=Math.min(65,d.brace+12);p.qi=Math.min(qiMax(),p.qi+12);pose(p,"parry",.42);
  if(source.hp>0)breakCast(source,1.35);pop(p,"照隙 · 完美招架","#f3d77d");beep(810,.13);return 0}
 d.brace=Math.max(0,d.brace-n*1.2);
 if(d.brace<=0){guardUp();d.blockCD=1.2;pop(p,"架势崩解","#ff968b");return Math.ceil(n*.62)}
 pop(p,"格挡","#b3dec9");return Math.ceil(n*.23)
}
function castManual(slot){if(!saved.origin.phase||(!licensed()&&slot))return;
 if(!combatReady())return;
 const r=run,d=r.duel,id=slot?saved.practice.sub:saved.practice.main,m=manuals[id];
 if(!m){notify("金丹后可在修行阵盘装配副功");return}
 if(d.manual[slot]>0||r.p.qi<m.qi){notify(d.manual[slot]>0?"经脉尚在回转":"灵力不足");return}
 endSearch();d.buffer=false;d.manual[slot]=m.cd;r.p.qi-=m.qi;d.pressure=Math.min(14,d.pressure+2);pose(r.p,"cast",.46);
 if(id==="breath"){r.p.hp=Math.min(hpMax,r.p.hp+12);d.brace=Math.min(65,d.brace+10)}const bond=resonance(id);emitTechnique(["thunder","stormbook"].includes(id)?"storm":["phantom","moonbook"].includes(id)?"mirror":"pulse",1);
 if(id==="starbook"){for(const a of targetsIn(bond?280:235)){cueStrike(a,a.cast?72:46,"#e1b5ff","stormbook");breakCast(a,.85)}if(bond)d.brace=Math.min(65,d.brace+15)}
 if(id==="stormbook"){for(const a of targetsIn(bond?268:220)){cueStrike(a,a.cast?69:48,"#e7d5ff","stormbook");breakCast(a,1.05)}if(bond)d.brace=Math.min(65,d.brace+18);r.noise=20}
 if(id==="moonbook"){makeLure(5);d.scan=6;d.fold=bond?2:1;d.foldUntil=r.clock+6}
 if(id==="thunder"){for(const a of targetsIn(195)){cueStrike(a,wet(a)||a.air>0?43:28,"#a9eeff","thunder");if(bond)breakCast(a,.7)}r.noise=Math.min(20,r.noise+3)}
 if(id==="scan"){d.scan=bond?12:8;if(bond)r.hidden=Math.max(r.hidden,1.4);pop(r.p,"识域展开","#9eeedd")}
 if(id==="shell"){r.guard=Math.max(r.guard,bond?3.2:1.6);d.brace=65}
 if(id==="crescent"){move(r.p,Math.cos(facing(r.p))*38,Math.sin(facing(r.p))*23);pose(r.p,"launcher",.42);for(const a of headingTargets(122)){const air=a.air>0;cueStrike(a,air?46:30,"#efcb9b","crescent");if(air&&saved.practice.arm==="claw")r.p.qi=Math.min(qiMax(),r.p.qi+6);if(!isGreatBeast(a))a.air=air&&bond?1.1:.45;breakCast(a,.35)}}
 if(id==="phantom")makeLure(bond?6:3.6);
 if(id==="pulse"){const targets=targetsIn(180);for(const a of targets){cueStrike(a,23,"#8ee3d4","pulse");breakCast(a,.9);if(!isGreatBeast(a))move(a,(a.x-r.p.x)*.24,(a.y-r.p.y)*.24)}if(bond&&targets.length)d.brace=65}
 flashRune(m.glyph,"#e6d3a6",m.name);worldAudio.foley(({thunder:"bolt",stormbook:"bolt",starbook:"bolt",pulse:"scan",crescent:"rise"})[id]||id,.72)
}
function makeLure(t){run.duel.lure={x:run.p.x,y:run.p.y,t,hp:9999,kind:"lure"};run.hidden=Math.max(run.hidden,t*.7)}
function flashRune(glyph,color,name){const d=run.duel;d.rune={glyph,color,t:.6};if(name)d.verse={name,end:run.clock+1.05}}
function invokeRelic(){if(!licensed())return;
 if(!combatReady())return;const r=run,d=r.duel,p=saved.practice,id=p.artifact;
 if(d.relic>0||r.p.qi<18){notify(d.relic>0?"命器尚在回转":"御器需要 18 灵力");return}
 endSearch();r.p.qi-=18;d.relic=9+saved.wear;d.pressure=Math.min(14,d.pressure+3);const lv=p.levels[id];
 if(id==="sword"){const foes=targetsIn(290).sort((a,b)=>(b.air||0)-(a.air||0)||dist(a,r.p)-dist(b,r.p));for(let i=0;i<2+lv&&foes.some(m=>m.hp>0);i++){const live=foes.filter(m=>m.hp>0);cueStrike(live[i%live.length],18+lv*2,"#f2d999","edge")}}
 if(id==="astrolabe"){d.scan=5+lv;r.guard=Math.max(r.guard,1+lv*.3);for(const a of targetsIn(195))cueStrike(a,28+lv*5,"#c8c3ff","pulse")}
 if(id==="mirror"){makeLure(4+lv);d.scan=4+lv}
 if(id==="shell"){r.guard=Math.max(r.guard,2+lv*.7);d.brace=65}
 emitTechnique(id==="sword"?"storm":id==="mirror"?"mirror":"pulse");pose(r.p,"relic",.7);flashRune(artifacts[id].glyph,"#edc67f",artifacts[id].name);worldAudio.foley(({sword:"rise",astrolabe:"scan",mirror:"moonbook",shell:"shell"})[id])
}
function castSeal(){if(!licensed())return;
 if(!combatReady())return;const r=run,d=r.duel,type=r.sealType;
 if(!r.sealCount||d.seal>0){notify(!r.sealCount?"符匣已空，可回城画符":"符路回转中");return}
 endSearch();r.sealCount--;d.seal=2;
 if(type==="mist"){r.hidden=Math.max(r.hidden,3.5);r.noise=0}
 if(type==="spark")for(const m of targetsIn(210)){cueStrike(m,wet(m)?46:30,"#a2e7ff","thunder");breakCast(m,.9)}
 if(type==="calm"){d.scan=7;for(const m of targetsIn(260).filter(m=>m.kind!=="rival")){if(m.kind==="echofox")m.hp=0;else breakCast(m,2.1)}}
 emitTechnique(type==="spark"?"storm":type==="mist"?"mirror":"pulse");pose(r.p,"talisman",.6);flashRune(seals[type].glyph,type==="spark"?"#a8eaff":"#e4c998",seals[type].name);worldAudio.foley(({spark:"bolt",mist:"phantom",calm:"breath"})[type]);updateHud()
}
function duelTick(dt){
 const d=run.duel;if(d.swing&&(d.swing.left-=dt)<=0){const q=d.swing;d.swing=null;resolveSwing(q.step,q.launch,q.angle)}
 for(const key of ["chain","lock","parry","blockCD","scan","seal","relic","pressure"])d[key]=Math.max(0,d[key]-dt*(key==="pressure"?.55:1));
 d.manual=d.manual.map(a=>Math.max(0,a-dt));if(!d.block)d.brace=Math.min(65,d.brace+dt*8);
 if(d.lure&&(d.lure.t-=dt)<=0)d.lure=null;if(d.rune&&(d.rune.t-=dt)<=0)d.rune=null;
 if(d.buffer&&d.lock<=0){d.buffer=false;melee(false,d.bufferAngle)}
 for(const m of run.mobs)m.air=Math.max(0,(m.air||0)-dt)
}
function combatHud(){
 const r=run;
 const label=(key,t)=>{const v=document.getElementById(key);if(v&&v.textContent!==t)v.textContent=t};
 refreshSkillBar(r);
 const boss=r.mobs.find(m=>m.hp&&m.innerDemon)||r.mobs.find(m=>m.hp&&isGreatBeast(m)&&(m.cast||dist(m,r.p)<245||m.alertUntil>r.clock));
 const bar=$("#bossMeter");bar.hidden=!boss;
 if(boss){
  const cast=boss.cast,phase=boss.hp<=boss.max*.55;
  label("bossTitle",boss.title?boss.title:boss.innerDemon?"潮镜心魔":r.expedition?journeys[r.expedition].boss:wildlife[boss.kind]);
  label("bossPhase",boss.lord==="throne"?["","一相 · 校星","二相 · 叠印","三相 · 蚀月"][eclipsePhase(boss)]:boss.lord?"镇印守将":phase?"二相 · 暴走":"一相 · 交锋");
  label("bossCount",Math.ceil(boss.hp)+" / "+boss.max);
  $("#bossLife").style.width=100*boss.hp/boss.max+"%";
  bar.dataset.casting=String(!!cast);
  label("bossIntent",cast?cast.name:boss.stun>.3?"破势":"");
  label("bossAdvice",cast?({lane:"侧移避开冲锋线",disc:"离开落点圆阵",ring:"贴身避开外环"}[cast.type])+" · "+Math.max(0,cast.t).toFixed(1)+" 秒":boss.stun>.3?"可追击":"");
  $("#castProgress").style.width=cast?100*Math.max(0,Math.min(1,1-cast.t/cast.max))+"%":"0%"
 }
 const d=r.duel,states=[];
 function timed(name,seconds){if(seconds>0)states.push(name+" "+Math.ceil(seconds)+"秒")}
 timed("护身",r.guard);timed("隐匿",r.hidden);timed("照真",d.scan);timed("镜身",d.lure?.t);
 if(d.fold>0&&d.foldUntil>r.clock)timed("折光 ×"+d.fold,d.foldUntil-r.clock);
 if(d.block)states.push("架盾中");
 const verse=$("#techVerse"),visible=d.verse&&r.clock<d.verse.end;
 verse.hidden=!visible;if(visible&&verse.textContent!==d.verse.name)verse.textContent=d.verse.name;
 const box=$("#battleEffects"),signature=states.join("|");
 if(box.dataset.effects!==signature){box.dataset.effects=signature;box.replaceChildren(...states.map(name=>{const tag=document.createElement("span");tag.textContent=name;return tag}))}

}
function drawRune(){
 const r=run,d=r.duel,p=r.p;
 if(d.rune){const a=d.rune;ctx.save();ctx.globalAlpha=Math.min(1,a.t*3);ring(p,a.color,34+(1-a.t/.6)*42);label(p.x,p.y-83,a.glyph,a.color);ctx.restore()}
 if(d.lure){if(!spatial3D)drawHero({...p,x:d.lure.x,y:d.lure.y,moving:false,poseUntil:0},64,.45);ring(d.lure,"#e7a9ef",15)}
 if(d.scan>0){for(const m of r.mobs)if(m.hp&&dist(m,p)<440){ellipse(m.x,m.y,24,10,"#9dedd3");if(m.kind==="fox")ring(m,"#c2ffcf",28)}}
}


function emitTechnique(type,step=1){
 const r=run,p=r.p;const trails=r.duel.trails??=[];if(trails.length>16)trails.shift();
 trails.push({type,step,x:p.x,y:p.y,a:facing(p),start:r.clock,span:type==="cut"?.29:type==="rise"?.40:.72})
}
function paintTechniques(projected){
 const r=run;if(!r)return;const list=r.duel.trails||[];
 const pos=(x,y,z)=>projected?projectDiorama(x,y,z):[x,y-z-(r.room==="reedbank"?bridgeRise(x+818,y-123):0),100];
 ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
 for(const f of list){
  const t=(r.clock-f.start)/f.span;if(t<0||t>=1)continue;
  const blade=f.type==="cut"||f.type==="rise",storm=f.type==="storm",mirror=f.type==="mirror";
  const color=blade?(f.step===3?"#ffc779":"#8af2df"):storm?"#a9dafe":mirror?"#edb5ff":"#a2f3c9";
  ctx.globalAlpha=Math.min(1,t*12+.15,2.8*(1-t));ctx.strokeStyle=color;
  const at=(angle,dist,z)=>pos(f.x+Math.cos(angle)*dist,f.y+Math.sin(angle)*dist*.61,z);
  const line=points=>{if(points.some(p=>p[2]<=7))return;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke()};
  if(blade){const sign=f.step===2?-1:1;
   for(let band=0;band<3;band++){ctx.lineWidth=3-band*.8;const pts=[];
    for(let i=0;i<=17;i++){const k=i/17,phase=Math.max(0,t-.34+k*.34),a=f.a+sign*(phase*2.6-1.25),len=(f.step===3?86:65)-band*4;
     pts.push(at(a,len,f.type==="rise"?9+phase*78:24+13*Math.sin(phase*Math.PI)))}line(pts)}
  }else{
   for(let ring=0;ring<2;ring++){const radius=15+(storm?105:mirror?71:85)*t-ring*6;ctx.lineWidth=ring?1:2.4;line(Array.from({length:41},(_,i)=>at(i*Math.PI/20,Math.max(2,radius),2+ring*3)))}
   for(let i=0;i<6;i++){const a=i*Math.PI/3+f.a+t*.32,rad=26+69*t;ctx.lineWidth=1.7;
    if(storm)line([at(a,rad,78*(1-t)+14),at(a+.09,rad-7,32),at(a-.06,rad,22),at(a,rad,2)]);
    else line([at(a,rad,3),at(a+.12,rad+4,mirror?22:9),at(a+.21,rad,4)])}
  }
 }
 ctx.restore();r.duel.trails=list.filter(f=>r.clock-f.start<f.span);paintImpacts(r,pos)
}

// Impact positions are stored in ground coordinates so camera rotation, zoom and
// the compatibility renderer all follow the same contact point.
function defeatOpacity(r){return Math.max(0,Math.min(1,(r.defeatAt-r.clock)/.58))}
function impactFeedback(actor,hero=false){
 const dead=actor.hp===0,fox=actor.innerDemon||actor.kind==="fox"||actor.kind==="echofox",bull=actor.kind==="bull",human=actor.kind==="rival";
 const cue=hero?(dead?"playerFall":"playerHit"):fox?(dead?"foxFall":"foxHit"):bull?(dead?"bullFall":"bullHit"):human?(dead?"humanFall":"humanHit"):(dead?"beastFall":"beast");
 const distance=hero?0:groundDistance(actor,run.p);
 if(distance<570)worldAudio.foley(cue,Math.max(.20,1-distance/690));
 const bursts=run.duel.impacts??=[];
 if(bursts.length>=24)bursts.shift();
 bursts.push({x:actor.x,y:actor.y,z:(hero?53:actorSize(actor))*.43,dead,hero,fox,bull,
  room:run.room,start:run.clock,span:dead?(hero?.82:.63):.27,angle:Math.random()*Math.PI*2,
  color:hero?(dead?"#9de5ed":"#ff967d"):fox?"#efb3fa":bull?"#ffcf81":human?"#efb99f":"#c1dfad"})
}
function paintImpacts(r,pos){
 const list=r.duel.impacts;if(!list?.length)return;
 r.duel.impacts=list.filter(f=>f.room===r.room&&r.clock-f.start<f.span);
 ctx.save();ctx.lineCap="round";
 for(const f of r.duel.impacts){
  const t=(r.clock-f.start)/f.span,ease=1-(1-t)*(1-t);
  const at=(a,rad,z)=>pos(f.x+Math.cos(a)*rad,f.y+Math.sin(a)*rad*.61,z);
  const stroke=(points,width)=>{
   if(points.some(p=>p[2]<8))return;
   ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
   for(const p of points.slice(1))ctx.lineTo(p[0],p[1]);ctx.stroke()
  };
  ctx.strokeStyle=f.color;ctx.globalAlpha=Math.min(1,(1-t)*2);
  if(f.dead){
   const rad=6+ease*(f.bull?46:32);
   stroke(Array.from({length:33},(_,i)=>at(i*Math.PI/16,rad,2)),1.7*(1-t)+.45);
  }
  const count=f.dead?12:6;
  for(let i=0;i<count;i++){
   const a=f.angle+i*Math.PI*2/count,rad=(i%3+3)*(f.dead?8:5)*ease+2;
   const z=f.dead?(f.hero||f.fox?8+ease*(32+i%4*9):Math.max(2,f.z*(1-t)+Math.sin(Math.PI*t)*(10+i%4*4))):f.z+Math.sin(a)*ease*13;
   const bend=f.dead&&(f.fox||f.hero)?.45*t:0;
   stroke([at(a+bend,rad*(f.dead?.81:.44),z-(f.dead?5:2)),at(a+bend+.04,rad,z)],f.dead?2:2.6)
  }
 }
 ctx.restore()
}
