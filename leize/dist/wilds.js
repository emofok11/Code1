"use strict";
roomArt.forest=picture("qingqiu.webp");roomNames.forest="青丘数据林";roomLayout.forest=forestFloor;scenery.forest=forestForeground;
const wildlife={fox:"九尾",echofox:"尾影",grazer:"讹兽",stalker:"狌影",bull:"夔牛",hound:"巡矿雷兽",rival:"散修"};
const isGreatBeast=m=>!!m.lord||m.kind==="fox"||m.kind==="bull";
function forestRoom(){
 const q=forestSpots,spawn=(kind,pos)=>mob(kind,pos.x,pos.y),cache=(kind,pos,loot,title)=>createContainer(kind,pos.x,pos.y,loot,title);
 return {nodes:[cache("scripture",q.cache,["folio"],"枫下经匣"),cache("plant",q.herb,["herb"],"幻雾药丛")],
 mobs:[spawn("fox",q.lair),spawn("grazer",q.herd),mob("grazer",q.herd.x+52,q.herd.y+27),spawn("stalker",q.echo)],
 sites:[passage("garden","林际栈道 · 药圃",q.entry.x,q.entry.y),{...q.exit,type:"gate",title:"东岸青玉信标"},{...q.den,type:"mirrorAltar",title:"北镜树坛"},{...q.echo,type:"echoGate",title:"漂移的撤离信号"}]}
}
function forestSite(a){
 if(a.type==="echoGate"){if(run.foxDown||run.duel.scan>0){notify("纹路倒转，是镜像。真正信标在东岸青玉台。");return true}
  run.noise=15;run.duel.scan=2;notify("虚假回波惊动兽群 · 东岸青玉台才是真信标");return true}
 if(a.type!=="mirrorAltar")return false;
 run.readMirror=true;if(run.advanced&&saved.rank===1){run.advanced=false;const demon=mob("rival",a.x+38,a.y+20);Object.assign(demon,{innerDemon:true,hp:112,max:112});run.mobs.push(demon);run.rite={t:19,next:.9,center:a,advanced:true,demon};run.noise=20;notify("元婴试炼 · 在镜树坛十步内避开天劫，守阵十九秒并打败潮镜心魔");return true}
 run.duel.scan=9;notify("古镜照出九尾真形，东岸青玉台的撤离信标持续常亮。");return true
}
function setPath(m,target,speed,dt){
 const visible=clearLine(m,target);let dest=target;
 if(!visible){
  if(!m.repath||run.clock>=m.repath){m.path=routeTo(m,target);m.repath=run.clock+.58+(m.seed%1)*.32}
  while(m.path?.length>1&&(dist(m,m.path[0])<8||clearLine(m,m.path[1])))m.path.shift();
  dest=m.path?.[0];if(!dest)return
 }else{m.path=null;m.repath=0}
 let dx=dest.x-m.x,dy=(dest.y-m.y)/.61;const distance=Math.hypot(dx,dy);if(distance<1)return;
 dx/=distance;dy/=distance;
 for(const other of run.mobs){
  if(other===m||!other.hp)continue;const sx=m.x-other.x,sy=(m.y-other.y)/.61,gap=Math.hypot(sx,sy);
  if(gap>.1&&gap<27){dx+=sx/gap*(1-gap/27)*.7;dy+=sy/gap*(1-gap/27)*.7}
 }
 const n=Math.hypot(dx,dy)||1,k=1-Math.exp(-11*dt),step=Math.min(distance,speed*dt),oldX=m.x,oldY=m.y;
 m.vx=(m.vx??dx/n)+(dx/n-(m.vx??dx/n))*k;m.vy=(m.vy??dy/n)+(dy/n-(m.vy??dy/n))*k;
 move(m,m.vx*step,m.vy*step*.61);if(Math.abs(m.x-oldX)>.05)m.face=m.x<oldX?1:-1;
 m.walk+=Math.hypot(m.x-oldX,(m.y-oldY)/.61)*.16;
}
function roam(m,dt){
 const t=run.clock*.36+m.seed;setPath(m,{x:m.homeX+Math.sin(t)*27,y:m.homeY+Math.cos(t)*17},24,dt)
}
function ecoUpdate(m,dt){
 const r=run,d=r.duel,p=r.p;
 if(m.retreatUntil>r.clock){setPath(m,m.refuge,90,dt);return true}
 if(m.kind==="echofox"){m.life-=dt;if(m.life<=0||r.foxDown){m.hp=0;return true}return true}
 if(m.kind==="grazer"){
  const predator=r.mobs.find(a=>a.kind==="stalker"&&a.hp&&dist(m,a)<155);
  const danger=predator||(dist(p,m)<76||r.noise>4&&dist(p,m)<275?p:null);
  if(danger){
   if(!m.fleeAt||r.clock>=m.fleeAt){const sites=[forestSpots.herd,forestSpots.herb,forestSpots.cache,forestSpots.lair,forestSpots.echo];m.refuge=sites.reduce((a,b)=>dist(a,danger)>dist(b,danger)?a:b);m.fleeAt=r.clock+.8}
   setPath(m,m.refuge,86,dt)
  }else if(dist(m,forestSpots.herb)>64)setPath(m,forestSpots.herb,22,dt);else roam(m,dt);
  return true
 }
 if(m.kind==="stalker"){
  const prey=r.mobs.filter(a=>a.kind==="grazer"&&a.hp).sort((a,b)=>dist(a,m)-dist(b,m))[0];
  const playerVisible=!r.hidden&&dist(m,p)<145+r.noise*9+pressure()*2;
  const target=d.lure&&dist(m,d.lure)<310?d.lure:playerVisible?p:prey&&dist(m,prey)<615?prey:null;
  if(!target)roam(m,dt);else if(dist(m,target)>45||!clearLine(m,target))setPath(m,target,playerVisible?78:61,dt);
  else if(m.cool<=0){m.cool=1.35;fx(m,target,"#d9a4e9");if(target===p)hurt(9,m);else if(target!==d.lure)hit(target,9,false)}
  return true
 }
 return false
}
const patterns={
 echoBlade:{name:"迟一拍 · 映刃",type:"lane",time:1.10,size:24,damage:20},
 echoWave:{name:"逆息 · 回环",type:"ring",time:1.28,size:116,damage:23},
 stamp:{name:"引雷踏",type:"disc",time:1.05,size:64,damage:23},
 rush:{name:"折角冲",type:"lane",time:.92,size:30,damage:21},
 ring:{name:"雷鼓回震",type:"ring",time:1.32,size:140,damage:27},
 claw:{name:"裂镜爪",type:"lane",time:.83,size:34,damage:19},
 mirror:{name:"镜花落",type:"disc",time:1.12,size:72,damage:22},
 tide:{name:"九尾回潮",type:"ring",time:1.3,size:145,damage:25}
};
function spawnMirrors(m){
 for(const angle of [1.15,3.3,5.4]){
  const x=m.x+Math.cos(angle)*110,y=m.y+Math.sin(angle)*75;if(!inside(x,y))continue;
  const clone=mob("echofox",x,y);clone.life=6;clone.face=m.face;run.mobs.push(clone)
 }
 pop(m,"分镜","#f2bdf1")
}
function startPattern(m,target){
 if(m.lord){eclipsePattern(m,target);return}
 const phase=m.hp/m.max<=.55,fox=m.kind==="fox",seq=fox?(phase?["tide","claw","mirror"]:["mirror","claw"]):(phase?["ring","rush","stamp"]:["stamp","rush"]);
 const index=m.attackNo||0,kind=m.innerDemon?(run.duel.manual.some(v=>v>0)?"echoWave":"echoBlade"):seq[index%seq.length],spec=patterns[kind],dx=target.x-m.x,dy=(target.y-m.y)/.61,l=Math.hypot(dx,dy)||1;
 m.attackNo=index+1;const wind=spec.time*(phase?.86:1);
 m.cast={...spec,kind,t:wind,max:wind,x:spec.type==="disc"?target.x:m.x,y:spec.type==="disc"?target.y:m.y,ux:dx/l,uy:dy/l,reach:Math.min(270,l+38)};
 if(fox&&phase&&index%3===0)spawnMirrors(m);
 m.face=dx<0?1:-1
}
function insideOmen(a,p){
 const dx=p.x-a.x,dy=(p.y-a.y)/.61,rad=Math.hypot(dx,dy);
 if(a.type==="disc")return rad<=a.size;
 if(a.type==="ring")return rad>a.size*.48&&rad<a.size;
 const along=dx*a.ux+dy*a.uy,cross=Math.abs(dx*a.uy-dy*a.ux);return along>=0&&along<=a.reach&&cross<=a.size
}
function bossTick(m,dt){
 if(m.lord&&Math.hypot(run.p.x-m.homeX,(run.p.y-m.homeY)/.61)>360){
  m.rush=m.cast=null;const home={x:m.homeX,y:m.homeY};if(dist(m,home)>4)setPath(m,home,75,dt);return
 }
 if(m.rush){const q=m.rush,t=Math.min(q.t,dt);move(m,q.dx*t,q.dy*t);m.walk+=t*14;q.t-=t;if(q.t<=0)m.rush=null;return}
 const r=run,p=r.p,d=r.duel;const target=d.lure&&dist(m,d.lure)<360?d.lure:r.hidden?null:p;
 if(m.cast){
  const a=m.cast;a.t-=dt;if(a.t>0)return;
  m.cast=null;m.cool=m.hp/m.max<.55?.94:1.45;
  if(insideOmen(a,p)&&clearLine(m,p)){hurt(a.damage+(m.kind==="bull"&&wet(p)?6:0),m);if(!run)return}
  if(a.type==="lane"){m.rush={t:.23,dx:a.ux*a.reach*.65/.23,dy:a.uy*a.reach*.65*.61/.23}}
  a.flash=.24;r.duel.omens.push(a);return
 }
 const dTo=target?dist(m,target):Infinity,range=(m.alertUntil>r.clock?480:245)+pressure()*2.6+r.noise*5+(r.rite?650:0);
 if(!target||dTo>range){roam(m,dt);return}
 if(dTo>170||!clearLine(m,target)){setPath(m,target,m.kind==="fox"?78:53,dt);return}
 if(m.cool<=0)startPattern(m,target);
 else if(m.kind==="fox"){const turn=Math.atan2((m.y-target.y)/.61,m.x-target.x)+(m.attackNo%2?-.28:.28);
  const flank={x:target.x+Math.cos(turn)*123,y:target.y+Math.sin(turn)*75};if(inside(flank.x,flank.y))setPath(m,flank,45,dt)}
}
function drawOmen(a){
 const ally=a.flash>0,c=ally?"#fff2b0":a.kind==="mirror"||a.kind==="claw"||a.kind==="tide"?"#f6a5da":"#ffae7f";
 ctx.save();ctx.strokeStyle=c;ctx.lineWidth=ally?4:2;ctx.fillStyle=ally?"#f7dda84a":"#e7836836";ctx.beginPath();
 if(a.type==="lane"){
  const nx=-a.uy*a.size,ny=a.ux*a.size*.61,ex=a.x+a.ux*a.reach,ey=a.y+a.uy*a.reach*.61;
  ctx.moveTo(a.x+nx,a.y+ny);ctx.lineTo(ex+nx,ey+ny);ctx.lineTo(ex-nx,ey-ny);ctx.lineTo(a.x-nx,a.y-ny);ctx.closePath()
 }else{ctx.ellipse(a.x,a.y,a.size,a.size*.61,0,0,Math.PI*2);if(a.type==="ring"){ctx.moveTo(a.x+a.size*.48,a.y);ctx.ellipse(a.x,a.y,a.size*.48,a.size*.48*.61,0,0,Math.PI*2,true)}}
 ctx.fill("evenodd");ctx.stroke();if(!ally){
  const w=60;ctx.fillStyle="#161f20";ctx.fillRect(a.x-w/2,a.y+8,w,4);ctx.fillStyle=c;ctx.fillRect(a.x-w/2,a.y+8,w*(1-a.t/a.max),4);label(a.x,a.y-5,a.name,c)
 }ctx.restore()
}
function wildLoot(m){
 if(m.kind==="echofox"){pop(m,"空相","#e6b8ec");return true}
 if(m.kind==="fox"){run.foxDown=true;run.mobs.filter(a=>a.kind==="echofox").forEach(a=>a.hp=0);const corpse=createContainer("foxHusk",m.x,m.y,run.expedition||Math.random()<.45?["nerve","folio"]:["folio"]);run.nodes.push(corpse);saved.bosses++;save();notify("九尾散镜 · 搜取遗骸后向东岸撤离");rareBossDrop(run,corpse);return true}
 if(m.kind==="grazer"||m.kind==="stalker"){run.nodes.push(createContainer("pelt",m.x,m.y,[m.kind==="grazer"?"hide":"seal"],m.kind==="grazer"?"讹兽蜕膜":"狌影遗蜕"));return true}
 return false
}

