"use strict";
const stageLabels=[];
function stageEffects(m){
 if(!run)return;const r=run;
 for(const f of r.fx)if(!f.ghost&&Number.isFinite(f.tx))m.beam([f.x,f.y+20,31/surveyScale],[f.tx,f.ty+19,28/surveyScale],2.3,f.color,5);
 for(const h of r.hazards)if(h.struck&&h.t>-.21){m.beam([h.x+16,h.y,235],[h.x-6,h.y+3,70],3.3,"#d1f8ff");m.beam([h.x-6,h.y+3,70],[h.x,h.y,2],4,"#effeff")}
}
function screenLabel(ob,z,text,color,priority=1,ref=null){
 const p=projectDiorama(ob.x,ob.y,z);if(p[2]<=8||p[0]<-25||p[0]>width+25||p[1]<55||p[1]>height-30)return;
 stageLabels.push({x:p[0],y:p[1],text,color,priority,ref})
}
let labelHits=[];
function paintLabels(){
 const occupied=[];labelHits=[];
 ctx.font='600 13px "Microsoft YaHei",sans-serif';ctx.textAlign="center";ctx.textBaseline="middle";
 for(const o of stageLabels.sort((a,b)=>b.priority-a.priority)){
  const flag=o.ref?.kind==="npc"?flagFor(o.ref.id):"",badge=flag?24:0;const labelColor=({可接取:"#ffcf77",可交付:"#9cf5ce",进行中:"#abd7e9",线索:"#c3baff"})[flag]||o.color;const w=ctx.measureText(o.text).width+17+badge,h=23,l=o.x-w/2,t=o.y-h;
  if(occupied.some(b=>l<b.x+b.w+3&&l+w>b.x-3&&t<b.y+b.h+2&&t+h>b.y-2))continue;
  const area={x:l,y:t,w,h,ref:o.ref};occupied.push(area);if(o.ref)labelHits.push(area);
  ctx.fillStyle="rgba(13,27,38,.83)";ctx.fillRect(l,t,w,h);ctx.fillStyle=o.color;ctx.fillRect(l+1,t+5,2,h-10);
  if(flag){const cx=l+14,cy=t+h/2;ctx.save();ctx.translate(cx,cy);ctx.rotate(Math.PI/4);ctx.fillStyle=labelColor;ctx.fillRect(-7,-7,14,14);ctx.restore();ctx.fillStyle="#142332";ctx.fillText(({可接取:"!",可交付:"✓",进行中:"·",线索:"?"})[flag],cx,cy);ctx.fillStyle=labelColor}ctx.fillText(o.text,o.x+badge/2+1,t+h/2+1)
 }ctx.textBaseline="alphabetic"
}
function clickedLabel(e){const [x,y]=eventXY(e);return labelHits.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)?.ref}
function polyStroke(pts,color,fill=null){
 if(!pts.length)return;const screen=pts.map(p=>projectDiorama(p[0],p[1],p[2]||1));if(screen.some(p=>p[2]<10))return;
 ctx.beginPath();screen.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke()
}
function circleWorld(a,rx,ry,col,fill=null){polyStroke(meshCircle(40).map(([x,y])=>[a.x+x*rx,a.y+y*ry,2]),col,fill)}
function showCast(a){
 const c=a.flash?"#fff2b0":"#ff9e8e";
 if(a.type==="lane"){
  const x=a.x,y=a.y,ex=x+a.ux*a.reach,ey=y+a.uy*a.reach*.61,nx=-a.uy*a.size,ny=a.ux*a.size*.61;
  polyStroke([[x+nx,y+ny],[ex+nx,ey+ny],[ex-nx,ey-ny],[x-nx,y-ny]],c,"#fb805647")
 }else if(a.type==="ring"){
  const ring=meshCircle(40);for(let i=0;i<ring.length;i++){const s=ring[i],b=ring[(i+1)%ring.length];
   const pos=(d,k)=>projectDiorama(a.x+k[0]*a.size*d,a.y+k[1]*a.size*d*.61,2);
   const p=[pos(1,s),pos(1,b),pos(.48,b),pos(.48,s)];if(p.some(k=>k[2]<8))continue;ctx.beginPath();p.forEach((k,j)=>j?ctx.lineTo(k[0],k[1]):ctx.moveTo(k[0],k[1]));ctx.closePath();ctx.fillStyle="#fb805647";ctx.fill()}
  circleWorld(a,a.size,a.size*.61,c);circleWorld(a,a.size*.48,a.size*.48*.61,c)
 }else circleWorld(a,a.size,a.size*.61,c,"#fb805647");
 screenLabel(a,15,a.name,c,5)
}
function stageHud(){
 if(conversation||panelName==="prologue"||panelName==="fishing"){labelHits=[];return}
 stageLabels.length=0;ctx.save();
 let dest=null;
 if(mode==="city"){const q=activeQuest(),target=cityGuideMark()||(q&&targetFor(q));dest=city.goal;
  for(const s of roomsCity[city.area].spots){
   const npc=s.kind==="npc",flag=npc?flagFor(s.id):"",d=dist(city.p,s);
   const reach=s.id===target||flag||s.id==="valleyPass"||s.id==="cityPass"?830:city.area==="street"?(npc?250:210):495;
   if(d>reach||(s.local&&d>105))continue;
   const name=s.id==="board"?"验票口 · "+railService().status:residentCaption(s,s.title);
   screenLabel(s,npc||s.local?residentHeight(s)+6:(s.id==="toMarket"?81:30)*surveyScale,s.kind==="den"&&atCounter(s.id)?(saved.estate.owned?"按 F 进入洞府":"按 F 查验洞籍"):(flag?flag+" · ":"")+name,flag||s.id===target?"#ffd894":npc||s.local?"#e8efe1":"#a9e4de",s.kind==="den"&&atCounter(s.id)?6:s.id===target?4:npc?3:2,s)
  }
 }else if(mode==="den"){dest=den.goal;for(const s of stations)screenLabel(s,32*surveyScale,stationTitle(s),"#f1d5a5",2,s)}
 else if(run){const r=run,p=r.p;dest=r.goal;
  for(const s of fieldSites(r)){if(dist(p,s)<425)screenLabel(s,34*surveyScale,siteTitle(s)+(s.type==="lift"&&!r.power?" · 无电":s.type==="echoGate"&&(r.duel.scan||r.foxDown)?" · 伪信号":""),"#c6e6d3",1,s)}
  for(const n of r.nodes)if(!n.concealed&&(dist(p,n)<137||n===r.search?.node))screenLabel(n,48*surveyScale,n.title+(n.taken?" · 空":n.locked?" · 锁":""),"#eddaac",3,n);
  for(const m of r.mobs)if(m.hp){if(m.cast)showCast(m.cast);
   if(m===r.target||m.hp<m.max||dist(m,p)<128){const a=projectDiorama(m.x,m.y,actorSize(m)+7);
    if(a[2]>8){ctx.fillStyle="#202633";ctx.fillRect(a[0]-19,a[1],38,4);ctx.fillStyle="#ecac75";ctx.fillRect(a[0]-19,a[1],38*m.hp/m.max,3)}
    if(m===r.target){circleWorld(m,26,16,"#ffc979");screenLabel(m,actorSize(m)+15,"锁定 · "+(m.title||(m.innerDemon?"潮镜心魔":wildlife[m.kind])),"#ffd589",4)}}
  }
  for(const a of r.duel.omens)showCast(a);paintTechniques(true);for(const m of r.mobs)if(m.bite)circleWorld(m,39,24,"#f8c384");
  for(const h of r.hazards)circleWorld(h,h.size,h.size*.61,"#ffa07d","#fb805647");
  if(r.duel.scan)for(const m of r.mobs)if(m.hp&&dist(m,p)<440)circleWorld(m,23,13,"#8ef3dc");
  if(r.duel.rune){circleWorld(p,43,26,r.duel.rune.color);screenLabel(p,82,r.duel.rune.glyph,r.duel.rune.color,5)}
  if(r.guard||r.duel.block)circleWorld(p,22,14,"#ffe7a3");
  if(r.channel)screenLabel(p,81,siteTitle(r.channel.a)+" "+Math.min(100,Math.floor(100*r.channel.t/r.channel.len))+"%","#a9f2cf",6);
  for(const v of r.pop)screenLabel({x:v.x,y:v.y+48},62+(1-v.t)*52,v.msg,v.color,7)
 }
 if(dest){const g=dest.endNode||dest.path?.at(-1)||dest;circleWorld(g,12,7,"#ddf9bf")}
 paintLabels();ctx.restore()
}
function bindOrbit(world){
 const points=new Map();let drag=null,two=false,priorSpan=0,prevMid,ignoreTap=0;
 function touchPair(){
  const [a,b]=[...points.values()];return {mid:[(a[0]+b[0])/2,(a[1]+b[1])/2],span:Math.max(8,Math.hypot(a[0]-b[0],a[1]-b[1]))}
 }
 world.addEventListener("contextmenu",e=>e.preventDefault());
 world.addEventListener("wheel",e=>{if(modal.open||!spatial3D)return;e.preventDefault();diorama.zoom(-Math.max(-180,Math.min(180,e.deltaY))*.0016)},{passive:false});
 world.addEventListener("pointerdown",e=>{
  if(modal.open||!spatial3D)return;
  if(e.pointerType==="touch"){points.set(e.pointerId,[e.clientX,e.clientY]);world.setPointerCapture(e.pointerId);
   if(points.size===2){two=true;const t=touchPair();prevMid=t.mid;priorSpan=t.span}return}
  if(e.button===2||e.button===1){e.preventDefault();world.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};world.classList.add("orbiting")}
 });
 world.addEventListener("pointermove",e=>{
  if(drag?.id===e.pointerId){diorama.rotate((e.clientX-drag.x)*.0075,(e.clientY-drag.y)*.0045);drag.x=e.clientX;drag.y=e.clientY}
  if(!points.has(e.pointerId))return;points.set(e.pointerId,[e.clientX,e.clientY]);
  if(points.size===2){const t=touchPair();diorama.rotate((t.mid[0]-prevMid[0])*.008,(t.mid[1]-prevMid[1])*.004);diorama.zoom(Math.log(t.span/priorSpan));priorSpan=t.span;prevMid=t.mid}
 });
 function release(e){if(drag?.id===e.pointerId){drag=null;world.classList.remove("orbiting")}if(points.has(e.pointerId)){points.delete(e.pointerId);if(two){ignoreTap=performance.now()+250;if(!points.size)two=false}}}
 for(const event of ["pointerup","pointercancel","lostpointercapture"])world.addEventListener(event,release);
 return ()=>performance.now()<ignoreTap||two
}
