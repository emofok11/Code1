"use strict";
let spatial3D=false;
const actorSize=m=>m.lord?eclipseLords[m.lord].size:({fox:108,echofox:108,bull:118,stalker:47,grazer:39,rival:64,hound:32}[m.kind]||64);
const lookHistory=new WeakMap();
function facing(raw){return raw.heading??(raw.face===-1?Math.PI:0)}
function actorAt(kind,id,raw,size,frame=0){
 const prev=lookHistory.get(raw),dx=prev?raw.x-prev.x:0,dy=prev?raw.y-prev.y:0,travel=Math.abs(dx)+Math.abs(dy)>.025;
 let heading=facing(raw);
 if(kind==="hero"&&raw.poseUntil>time&&(raw.pose?.startsWith("melee")||raw.pose==="launcher"))heading=raw.strikeHeading??heading;
 else if(travel)heading=Math.atan2(dy/.61,dx);else if(raw.heading==null)heading=prev?.heading??(kind==="citizen"?1.25:heading);
 lookHistory.set(raw,{x:raw.x,y:raw.y,heading});
 return {kind,id,x:raw.x,y:raw.y,size,heading,raw,frame,moving:travel,weapon:saved.practice.arm,air:raw.air?Math.sin(Math.min(1,raw.air/1.1)*Math.PI)*34:0}
}
function renderStage(){
 if(!dioramaReady())return false;
 const id=run?.room||(mode==="den"?"den":mode==="city"?city.area:approach);
 const p=run?.p||(mode==="den"?den.p:mode==="city"?city.p:{x:815,y:640,face:1});
 const actors=[actorAt("hero","hero",p,64)],props=[];
 if(mode==="city")for(const s of roomsCity[id].spots.filter(s=>s.kind==="npc"||s.local))actors.push(actorAt("citizen",s.id,s,64,(people[s.id]||s.local).frame));
 if(valleyViewOrigin(id)){
  const origin=valleyViewOrigin(id);
  for(const other of ["village","hill"])if(other!==id){
   const off=valleyOrigins[other];for(const s of roomsCity[other].spots.filter(s=>s.kind==="npc")){
    const x=s.x+off[0]-origin[0],y=s.y+off[1]-origin[1];if(Math.hypot(x-p.x,y-p.y)<820)
     actors.push({...actorAt("citizen",s.id,s,64,people[s.id].frame),x,y})
   }
  }
 }
 if(run){
  for(const [i,m] of run.mobs.entries())if(m.hp>0)actors.push(actorAt(m.innerDemon?"hero":m.kind,"mob"+i,m,actorSize(m)));
  for(const n of run.nodes)if(!n.concealed)props.push({id:n.kind,x:n.x,y:n.y,kind:n.kind,opened:n.opened||n.taken});
  for(const s of run.rooms[id].sites)if(!(id==="reedbank"&&["cityRoad","riverBell","ropeDrum","signalReed","millPool"].includes(s.type))&&!["windVane","saltValve"].includes(s.type))props.push({id:s.type,x:s.x,y:s.y,kind:s.type,opened:false});
  if(run.duel.lure)actors.push(actorAt("hero","lure",run.duel.lure,64))
 }
 const layout=mode==="city"?roomsCity[id]:id==="den"?denLayout:roomLayout[id];
 return renderDiorama({scene:journeys[id]?.base||id,expedition:run?.expedition,layout:journeys[id]?roomLayout[journeys[id].base]:layout,view,width,height,actors,focus:p,time,props})
}
function eventXY(e){const b=world.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
function projectPaintedActor(x,y,z=0){
 const rise=run?.room==="reedbank"?bridgeRise(x+valleyOrigins.reedbank[0],y+valleyOrigins.reedbank[1]):0;
 return [x*view.s-view.x,(y-rise-z)*view.s-view.y,H+16-y]
}
function hitFurniture(e,box){
 const project=spatial3D?projectDiorama:projectPaintedActor,[mx,my]=eventXY(e);
 const xs=[],ys=[];
 for(const x of [box.x-box.w/2,box.x+box.w/2])for(const y of [box.y-box.d/2,box.y+box.d/2]){
  for(const z of [0,box.h]){
   const p=project(x,y,spatial3D?z*surveyScale:z);
   if(p[2]>8){xs.push(p[0]);ys.push(p[1])}
  }
 }
 return mx>=Math.min(...xs)&&mx<=Math.max(...xs)&&my>=Math.min(...ys)&&my<=Math.max(...ys)
}
function screenHit(e,objects,getHeight,tolerance=20){
 const [mx,my]=eventXY(e);
 const project=spatial3D?projectDiorama:projectPaintedActor;
 return objects.map(obj=>{
  const h=getHeight(obj),foot=project(obj.x,obj.y),top=project(obj.x,obj.y,h);
  const a=Math.max(13,Math.min(49,Math.abs(foot[1]-top[1])*.34))+tolerance*.3;
  const dy=my-Math.max(Math.min(foot[1],my),Math.min(foot[1],top[1]));
  const dx=mx-(top[0]+foot[0])*.5;return {obj,d:Math.hypot(dx/a,dy/tolerance),depth:foot[2]}
 }).filter(p=>p.depth>8&&p.d<1).sort((a,b)=>a.d-b.d||a.depth-b.depth)[0]?.obj
}
const pickMasks=new WeakMap();
function targetAtScreen(e){
 const [mx,my]=eventXY(e),{c,s}=diorama.axes();
 const test=[];
 for(const m of run.mobs){if(!m.hp)continue;const size=actorSize(m),lift=m.air?Math.sin(Math.min(1,m.air/1.1)*Math.PI)*34:0;
  const im=Art.get(m.kind==="echofox"?"fox":m.innerDemon?"player":m.kind),iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;if(!iw||!ih)continue;
  const project=spatial3D?projectDiorama:projectPaintedActor;
  const low=project(m.x,m.y,lift+1),high=project(m.x,m.y,lift+size+1),v=(my-high[1])/(low[1]-high[1]);if(v<0||v>1||low[2]<8)continue;
  const z=lift+size*(1-v)+1,mid=project(m.x,m.y,z),edge=spatial3D?project(m.x+c*size*iw/ih/surveyScale/2,m.y-s*size*iw/ih/surveyScale*.61/2,z):[mid[0]+view.s*size*iw/ih/2];
  let u=.5+(mx-mid[0])/(2*Math.abs(edge[0]-mid[0])||1);if(u<0||u>=1)continue;
  if(Math.cos(facing(m))*c-Math.sin(facing(m))*s>=0)u=1-u;
  if(!pickMasks.has(im)){const cv=document.createElement("canvas");cv.width=64;cv.height=64;const g=cv.getContext("2d");g.drawImage(im,0,0,64,64);pickMasks.set(im,g.getImageData(0,0,64,64).data)}
  const mask=pickMasks.get(im);if(mask[(Math.min(63,Math.floor(v*64))*64+Math.min(63,Math.floor(u*64)))*4+3]>34)test.push({m,d:low[2]})
 }
 return test.sort((a,b)=>a.d-b.d)[0]?.m
}
function cycleTarget(){
 if(!run)return;const live=run.mobs.filter(m=>m.hp>0&&dist(m,run.p)<550).sort((a,b)=>dist(a,run.p)-dist(b,run.p));
 run.target=live[(live.indexOf(run.target)+1)%live.length]||null;
 if(run.target)notify("锁定"+wildlife[run.target.kind]+(combatSight(run.p,run.target)?"":" · 实体掩体后"))
}
function targetMarker(){
 const m=run.target;if(!m?.hp||!run.mobs.includes(m))return;
 const c=combatSight(run.p,m)?"#ffdb84":"#9cc6e4";ring(m,c,20);label(m.x,m.y-actorSize(m)-9,"锁定 · "+(m.title||wildlife[m.kind]),c)
}
function combatSight(a,b){
 // Light foliage, water and foreground artwork do not absorb a shot. Only a solid
 // higher than the muzzle with an actual ground contact can interrupt its path.
 const walls=activeFloor().walls||[];
 return !walls.some(poly=>{
  if(inPoly(a.x,a.y,poly)||inPoly(b.x,b.y,poly))return true;
  const dx=b.x-a.x,dy=b.y-a.y;
  return poly.some(([x,y],i)=>{const [bx,by]=poly[(i+1)%poly.length],ex=bx-x,ey=by-y,det=dx*ey-dy*ex;
   if(Math.abs(det)<1e-8)return false;const t=((x-a.x)*ey-(y-a.y)*ex)/det,u=((x-a.x)*dy-(y-a.y)*dx)/det;return t>0&&t<1&&u>=0&&u<=1})
 })
}
const yardCargo={court:[804,604],works:[674,516],forest:[642,410]};
function setupYard(){
 for(const [id,room] of Object.entries({...roomLayout,...roomsCity,den:denLayout})){
  room.walls=id==="works"?room.blocks.filter(p=>p.some(([x,y])=>x>870&&x<1020&&y<485)):id==="bureau"||id==="tea"?room.blocks.filter(p=>p.length>=5):[];
  const coords=yardCargo[id];if(!coords)continue;
  const [x,y]=coords,w=42,d=23,base=[[x-w/2,y-d/2],[x+w/2,y-d/2],[x+w/2,y+d/2],[x-w/2,y+d/2]];
  if(!base.every(([a,b])=>onFloor(a,b,room)))continue;
  room.blocks.push(base);room.walls.push(base);
 }
}
function connectOldStreet(area,spot){roomsCity[area].spots.push(spot);locationIndex[spot.id]={area,spot}}
connectOldStreet("street",citySpot("squareToSouth","南关渡市",800,854,"door","southWard"));
connectOldStreet("market",citySpot("marketToEast","东堤药街",1060,724,"door","eastWard"));
setupYard();
