"use strict";
// One continuous survey, shared by the bridges, floor collision and both map scales.
const eclipseIslands=[
 ["渡星埠",3150,2480,240,137,"dock"],["磁悬南台",2000,2470,225,128,"exit"],
 ["沉钟仓",1000,2170,218,128,"depot"],["西望楼",565,1550,224,135,"watch"],
 ["金声钟院",900,835,265,159,"bell"],["天工栈",1560,1585,205,137,"work"],
 ["中枢星盘",2150,1340,343,203,"core"],["南部坠庭",2610,2020,204,140,"ruin"],
 ["离子矿洞",3580,1800,245,145,"mine"],["东溟升台",4080,1230,202,122,"east"],
 ["玉屏书台",3340,890,265,160,"scroll"],["风眼祭坛",2240,710,255,158,"storm"],
 ["观象台",1550,400,200,119,"observatory"],["蚀月天阙",2870,290,345,190,"throne"],
 ["古兵冢",1420,1050,180,110,"tomb"],["巡天残堠",3860,505,178,110,"beacon"]
].map(([name,x,y,rx,ry,role],index)=>({name,x,y,rx,ry,role,index}));
const eclipseBridges=[[0,1],[0,7],[0,8],[1,2],[1,7],[2,3],[2,5],[3,4],[3,5],[4,14],[4,12],[5,6],[5,14],[6,7],[6,8],[6,10],[6,11],[7,8],[8,9],[9,10],[10,15],[15,13],[10,13],[11,13],[11,12],[11,14],[12,14]];
const eclipseWidth=4480,eclipseHeight=2730;
const eclipseLords={
 bell:{name:"金声守钟使",kind:"bull",hp:265,size:98},
 scroll:{name:"玉屏画灵",kind:"fox",hp:230,size:95},
 storm:{name:"逐电狴犴",kind:"hound",hp:244,size:81},
 throne:{name:"蚀月司天君",kind:"rival",hp:820,size:135}
};
function lordPortrait(m){return picture("eclipse-lord-"+m.lord+".webp")}
function eclipseSurvey(){
 const floors=eclipseIslands.map(i=>Array.from({length:12},(_,k)=>{const a=k*Math.PI/6;return [i.x+i.rx*Math.cos(a),i.y+i.ry*Math.sin(a)]}));
 const spans=eclipseBridges.flatMap(([a,b],index)=>{const A=eclipseIslands[a],B=eclipseIslands[b],dx=B.x-A.x,dy=B.y-A.y,n=Math.hypot(dx,dy/.61);
  const w=(a+b)%4===0?36:27,nx=-dy/.61/n*w,ny=dx/n*w*.61;
  const t=(i)=>.8/Math.hypot(dx/i.rx,dy/i.ry);
  const ta=t(A),tb=t(B),ax=A.x+dx*ta,ay=A.y+dy*ta,bx=B.x-dx*tb,by=B.y-dy*tb;
  // Outlying galleries follow the cliff contours. A shared cross-section joins each bend.
  const stations=[[ax,ay]],bend=({2:2.8,5:-2.9,9:1.8,16:-1.9,20:2.1,23:-2.3})[index];
  if(bend)for(const [t,v] of [[.34,1],[.68,.84]])stations.push([ax+(bx-ax)*t+nx*bend*v,ay+(by-ay)*t+ny*bend*v]);
  stations.push([bx,by]);
  return stations.slice(1).map(([bx,by],k)=>{
   const [ax,ay]=stations[k];
   return {a,b,fromIsland:k===0,toIsland:k===stations.length-2,ax,ay,bx,by,nx,ny,poly:[[ax+nx,ay+ny],[ax-nx,ay-ny],[bx-nx,by-ny],[bx+nx,by+ny]]}
  })
 });
 const obstacles=[];
 for(const i of eclipseIslands){if(["core","storm","east","exit","mine","ruin","observatory","beacon","tomb"].includes(i.role))continue;
  const x=i.x,y=i.y-i.ry*.64,w=i.role==="throne"?83:52;
  obstacles.push([[x-w,y-15],[x+w,y-15],[x+w,y+15],[x-w,y+15]])
 }
 return {sky:true,edge:[[0,0],[eclipseWidth,0],[eclipseWidth,eclipseHeight],[0,eclipseHeight]],blocks:obstacles,floors,spans,patches:[...floors,...spans.map(s=>s.poly)]}
}
const eclipseFloor=eclipseSurvey();
function eclipseLine(a,b,floor){
 const dx=b.x-a.x,dy=b.y-a.y;
 // Clip the segment against each convex floor and union the covered intervals.
 function clip(poly){
  const box=boundsOf(poly);
  if(Math.max(a.x,b.x)<box[0]||Math.min(a.x,b.x)>box[2]||Math.max(a.y,b.y)<box[1]||Math.min(a.y,b.y)>box[3])return null;
  let lo=0,hi=1;
  for(let i=0;i<poly.length;i++){const A=poly[i],B=poly[(i+1)%poly.length],x=B[0]-A[0],y=B[1]-A[1],v=x*(a.y-A[1])-y*(a.x-A[0]),d=x*dy-y*dx;
   if(Math.abs(d)<1e-9){if(v<0)return null;continue}if(d>0)lo=Math.max(lo,-v/d);else hi=Math.min(hi,-v/d);if(hi<lo)return null
  }return [lo,hi]
 }
 for(const block of floor.blocks)if(clip(block))return false;
 const runs=floor.patches.map(clip).filter(Boolean).sort((u,v)=>u[0]-v[0]);let until=0;
 for(const [lo,hi] of runs){if(lo>until+.00001)break;until=Math.max(until,hi);if(until>=.99999)return true}return false
}
function makeEclipseLord(island){
 const def=eclipseLords[island.role],m=mob(def.kind,island.x,island.y);
 return Object.assign(m,{lord:island.role,title:def.name,hp:def.hp,max:def.hp,elite:true,attackNo:0})
}
function makeEclipseRoom(r){
 r.expedition="eclipse";r.time=720;r.skySeals=0;r.coreTapped=false;
 const room={sites:[],mobs:[],nodes:[]};
 for(const i of eclipseIslands){
  if(eclipseLords[i.role]&&i.role!=="throne")room.mobs.push(makeEclipseLord(i));
  if(["mine","depot","watch","work","ruin","tomb","observatory","beacon"].includes(i.role)){
   const ore=["mine","work","watch"].includes(i.role);
   room.nodes.push(createContainer(ore?"circuit":"scripture",i.x+i.rx*.38,i.y+28,ore?["coil","vial"]:["folio","tonic"],i.name+"遗藏"));
   if(i.role!=="beacon")room.mobs.push(mob(ore?"hound":"stalker",i.x-65,i.y+16))
  }
  if(i.role==="core")room.sites.push(landmark("starWell","中枢星盘 · 引星调息",i.x,i.y));
  if(["exit","east"].includes(i.role))room.sites.push(landmark("gate",i.name+" · 撤离",i.x,i.y))
 }
 r.rooms={court:r.rooms.court,eclipse:room};roomLayout.eclipse=eclipseFloor;roomNames.eclipse="蚀月浮京";scenery.eclipse=[];roomArt.eclipse=picture("eclipse-vista.webp")
}
function eclipseDefeat(m){
 const r=run,final=m.lord==="throne";
 const loot=final?["core","jade"]:["folio","vial"];
 if(Math.random()<(final?.32:.06))loot.push("eclipseCodex");
 if(Math.random()<(final?.22:.04))loot.push("starDial");
 r.nodes.push(createContainer("scripture",m.x,m.y,loot,m.title+" · 遗藏"));
 if(final){r.bossDown=true;saved.bosses++;save();notify("天阙解封 · 搜取司天君遗藏后可由东、南两台撤离");return}
 if(++r.skySeals===3){r.mobs.push(makeEclipseLord(eclipseIslands[13]));notify("三座镇印已解 · 北方蚀月天阙显出司天君真身")}
 else notify(m.title+"已伏 · 镇印 "+r.skySeals+"/3")
}
const eclipseMoves={
 bell:[["叩钟", "ring",1.5,158,26],["撞钟槌","lane",1.05,32,25]],
 scroll:[["点墨","disc",1.12,78,24],["裁云","lane",1,27,22]],
 storm:[["逐电","lane",.9,29,23],["碎星","disc",1.15,68,23]],
 throne:[["星轨裁决","lane",1.16,39,30],["落月印","disc",1.28,94,33],["蚀环归位","ring",1.40,176,36]]
};
function eclipsePhase(m){return !m?0:m.hp/m.max<=.30?3:m.hp/m.max<=.66?2:1}
function eclipsePattern(m,target){
 const list=eclipseMoves[m.lord],phase=m.lord==="throne"?eclipsePhase(m):1;
 const [name,type,base,size,damage]=list[m.attackNo++%list.length];
 const wind=base*(1-(phase-1)*.09),dx=target.x-m.x,dy=(target.y-m.y)/.61,n=Math.hypot(dx,dy)||1;
 m.cast={name,type,t:wind,max:wind,size,damage,kind:m.lord,x:type==="disc"?target.x:m.x,y:type==="disc"?target.y:m.y,ux:dx/n,uy:dy/n,reach:Math.min(310,n+60)};
 // Overlapping marks always leave the same dodge window as ordinary lightning.
 if(phase>=2&&m.attackNo%2===0)hazard(target.x,target.y,phase===3?72:53,phase===3?22:16);
 if(phase===3&&m.attackNo%2===1){for(const d of [-1,1])hazard(target.x+d*86,target.y,45,18)}
 m.face=dx<0?1:-1
}
function eclipseLocation(p){
 for(const i of eclipseIslands)if(inPoly(p.x,p.y,eclipseFloor.floors[i.index]))return i.name;
 for(const s of eclipseFloor.spans)if(inPoly(p.x,p.y,s.poly))return eclipseIslands[s.a].name+"—"+eclipseIslands[s.b].name;
 return "蚀月浮京"
}
function eclipseObjective(r){return r.bossDown?"搜取天阙遗藏，前往东台或南台撤离":r.skySeals===3?"三印已破 · 登北台挑战蚀月司天君":"解除三处镇印 "+r.skySeals+"/3 · 钟院、书台、风眼"}
const eclipseAtlas=picture("eclipse-islands.webp");
const eclipseIcons={dock:0,exit:0,depot:0,watch:3,bell:3,work:0,core:1,ruin:5,mine:5,east:0,scroll:4,storm:1,observatory:1,throne:2,tomb:5,beacon:4};
eclipseAtlas.addEventListener("load",()=>{
 const map=run?.expedition==="eclipse"&&panelName==="railMap"&&panel.querySelector("figure canvas");
 if(map)eclipseChart(map.getContext("2d"),map.width,map.height,run,true)
});
function eclipseChart(g,w,h,r,large){
 const sx=w/eclipseWidth,sy=h/eclipseHeight;
 g.save();
 const sky=g.createRadialGradient(w*.52,h*.48,0,w*.49,h*.46,w*.7);
 sky.addColorStop(0,"#253656");sky.addColorStop(.56,"#18243a");sky.addColorStop(1,"#0c1426");g.fillStyle=sky;g.fillRect(0,0,w,h);
 if(large){
  g.strokeStyle="#43536a";g.globalAlpha=.45;g.lineWidth=.6;g.beginPath();
  for(let x=0;x<w;x+=36){g.moveTo(x,0);g.lineTo(x,h)}for(let y=0;y<h;y+=36){g.moveTo(0,y);g.lineTo(w,y)}g.stroke();g.globalAlpha=1;
  g.fillStyle="#afaaba";for(let k=0;k<155;k++){const x=(k*761+31)%897/897*w,y=(k*k*17+3*k+13)%553/553*h;g.globalAlpha=.15+(k%5)*.08;g.fillRect(x,y,k%7===0?1.8:1,1)}
  g.globalAlpha=1;g.fillStyle="#dac49e";g.font="bold 13px serif";g.fillText("北 ↑",14,22);loadPicture(eclipseAtlas,"high")
 }
 if(large){g.translate(w*.028,h*.042);g.scale(.944,.916)}
 g.scale(sx,sy);
 for(const span of eclipseFloor.spans){g.beginPath();span.poly.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=large?"#7f746d":"#ad9774";g.fill();
  if(large){g.strokeStyle="#cfb089";g.lineWidth=4;g.stroke();g.beginPath();g.moveTo(span.ax,span.ay);g.lineTo(span.bx,span.by);g.setLineDash([12,14]);g.strokeStyle="#e2be82";g.lineWidth=2;g.stroke();g.setLineDash([])}
 }
 for(const i of eclipseIslands){
  const p=eclipseFloor.floors[i.index],boss=eclipseLords[i.role],undefeated=r.mobs.some(m=>m.lord===i.role&&m.hp>0),exit=["exit","east"].includes(i.role);
  const col=exit?"#85d9cb":boss?(undefeated?"#f2ab8a":i.role==="throne"&&!r.bossDown?"#c5a1dd":"#879aab"):"#aec2cd";
  g.beginPath();p.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=boss?"#44314b":"#2c4554";g.fill();g.strokeStyle=col;g.lineWidth=large?4:8;g.stroke();
  if(large&&pictureReady(eclipseAtlas)){
   const tile=eclipseIcons[i.role],cw=eclipseAtlas.naturalWidth/3,ch=eclipseAtlas.naturalHeight/2;
   const scale=["throne","bell","scroll","storm","core"].includes(i.role)?1.22:1.02,iw=i.rx*2*scale,ih=Math.min(iw*.80,i.ry*3.64);
   g.drawImage(eclipseAtlas,tile%3*cw,Math.floor(tile/3)*ch,cw,ch,i.x-iw/2,i.y-ih*.65,iw,ih)
  }
  if(large){g.save();g.translate(i.x,i.y+i.ry*.85);g.scale(1/sx,1/sy);g.fillStyle=col;g.textAlign="center";g.font="bold "+Math.max(10,w*.016)+"px serif";const size=g.measureText(i.name).width;g.fillStyle="#101728ec";g.fillRect(-size/2-5,-11,size+10,17);g.fillStyle=col;g.fillText(i.name,0,2);if(boss||exit){g.font="10px sans-serif";g.strokeStyle="#12172c";g.lineWidth=3;const caption=exit?"◇ 撤离":undefeated?"◆ 首领":i.role==="throne"&&!r.bossDown?"三印封锁":"已破印";g.strokeText(caption,0,16);g.fillText(exit?"◇ 撤离":undefeated?"◆ 首领":i.role==="throne"&&!r.bossDown?"三印封锁":"已破印",0,16)}g.restore()}
 }
 g.beginPath();g.arc(r.p.x,r.p.y,large?23:48,0,Math.PI*2);g.fillStyle="#fff5b3";g.fill();g.strokeStyle="#40ccac";g.lineWidth=9;g.stroke();g.restore()
}
function eclipseMap(r){
 openPanel("railMap","封境勘地录",'<section class="expedition-map"><div class="chart-heading"><h2>蚀月浮京</h2><b>'+Math.ceil(r.time/60)+' 分钟内撤离</b></div><figure><canvas width="900" height="548" aria-label="十六座浮岛、连桥与撤离台"></canvas></figure><p>'+eclipseObjective(r)+'</p><small>金点为当前位置。西线经望楼上钟院，东线沿矿洞抵书台，中线星盘北接风眼。</small></section>');
 const canvas=panel.querySelector("figure canvas");eclipseChart(canvas.getContext("2d"),canvas.width,canvas.height,r,true)
}

function buildEclipseCity(m){
 const bronze="#a97b4c",gold="#f4b568",jade="#62dad7",ink="#283a52",violet="#a38ced";
 function lamp(x,y,h,c){m.material=0;m.box(x,y,0,9,7,h,bronze);m.material=91;m.box(x,y,h,14,10,11,c);m.material=0;m.box(x,y,h+11,19,13,3,ink)}
 function paintedStone(cell,vertices){
  const u=(cell%2)*.5,v=Math.floor(cell/2)*.5,e=.003;
  m.paintedQuad("eclipseTiles",vertices,[[u+e,v+e],[u+.5-e,v+e],[u+.5-e,v+.5-e],[u+e,v+.5-e]])
 }
 function pagoda(x,y,w,d,levels){
  let z=4;for(let k=0;k<levels;k++){
   const step=28+k*3;
   m.box(x,y,z,w*.74,d*.7,step,"#55383b");
   for(const side of [-1,1]){
    m.material=91;m.box(x,y+side*d*.355,z+8,w*.69,2,11,gold);m.material=0;
    for(let j=-4;j<=4;j++)m.box(x+w*j*.081,y+side*d*.368,z+7,1.8,2,14,ink);
    m.box(x,y+side*d*.369,z+12,w*.69,2,1.4,ink);
    for(const end of [-1,1])m.cyl(x+end*w*.39,y+side*d*.38,z,2.8,2,step,"#874947",8)
   }
   fieldMesh.gable(m,x,y,z+step,w,d,16,ink);
   for(const side of [-1,1]){
    const fx=w*.365,front=y+side*(d*.37+1.2);
    paintedStone(levels>=4?1:0,[[x-fx,front,z+step],[x+fx,front,z+step],[x+fx,front,z+1],[x-fx,front,z+1]]);
    paintedStone(2,[[x-w*.38,y,z+step+16.6],[x+w*.38,y,z+step+16.6],[x+w*.5,y+side*d*.5,z+step+5.7],[x-w*.5,y+side*d*.5,z+step+5.7]])
   }
   m.box(x,y+d*.48,z+step+3,w,2,2,jade);
   z+=step+12;w*=.82;d*=.84
  }
  m.cyl(x,y,z,4,3,20,bronze,8,.2)
 }
 for(const i of eclipseIslands){
  const poly=eclipseFloor.floors[i.index],dest=i.role==="throne",metal=dest?gold:jade;
  for(let k=0;k<poly.length;k++){
   const A=poly[k],B=poly[(k+1)%poly.length],base=p=>[i.x+(p[0]-i.x)*.77,i.y+(p[1]-i.y)*.77,-114-(k%3)*18];
   m.material=35;m.quad([...A,-5],[...B,-5],base(B),base(A),["#3d4058","#48556d","#39455c"][k%3]);
   m.tri(base(A),base(B),[i.x+17,i.y,-232-i.index%4*18],"#384058");
   if(k%3===1){const ax=A[0]*.7+B[0]*.3,ay=A[1]*.7+B[1]*.3;m.beam([ax,ay,-15],[ax+3,ay,-82],2.8,violet,5)}
  }
  m.material=90;m.extrude(poly.map(p=>[...p,-6]),6,"#88909c");
  m.material=0;
  for(const radius of [.67,.86])fieldMesh.ring(m,i.x,i.y,.9,Math.min(i.rx,i.ry/.71)*radius,1.3,bronze,false,0,32);
  const bx=i.x,by=i.y-i.ry*.64;
  if(["core","throne","storm","observatory"].includes(i.role)){
   const rx=i.rx*.48,ry=i.ry*.58;paintedStone(3,[[bx-rx,i.y-ry,.75],[bx+rx,i.y-ry,.75],[bx+rx,i.y+ry,.75],[bx-rx,i.y+ry,.75]])
  }
  // Recessed bronze paving follows the route into each island from its own bridge mouths.
  for(const span of eclipseFloor.spans.filter(s=>s.a===i.index&&s.fromIsland||s.b===i.index&&s.toIsland)){
   const end=span.a===i.index?[span.ax,span.ay]:[span.bx,span.by];
   for(const side of [-1,1])m.beam([bx+span.nx*.54*side,i.y+span.ny*.54*side,.45],[end[0]+span.nx*.54*side,end[1]+span.ny*.54*side,.45],.85,bronze,4)
  }
  if(["dock","watch","work","depot","scroll","bell","throne"].includes(i.role)){
   pagoda(bx,by,i.role==="throne"?203:i.role==="bell"?135:118,68,dest?5:i.role==="watch"?3:2);
   if(i.role==="bell"){m.cyl(bx,by+24,8,22,14,35,bronze,12,.75);m.cyl(bx,by+24,8,25,16,5,gold)}
   if(i.role==="scroll"){for(const side of [-1,1])m.cyl(bx+side*62,by+31,3,4,3,88,bronze);
    m.box(bx,by+32,20,116,2,61,"#7dc8ba");m.paintedQuad("eclipseScroll",[[bx-57,by+33,80],[bx+57,by+33,80],[bx+57,by+33,20],[bx-57,by+33,20]],[[0,0],[1,0],[1,1],[0,1]])}
  }else if(["core","storm","observatory","throne"].includes(i.role)){
   m.cyl(bx,by,0,35,23,9,bronze);
   for(const yaw of [0,1.20])fieldMesh.ring(m,bx,by,64,55,3.2,yaw===0?gold:violet,true,yaw,28);
   m.ball(bx,by,64,12,8,12,violet,8)
  }else if(["mine","tomb","ruin","beacon"].includes(i.role)){
   for(let j=0;j<5;j++){const x=bx-47+j*23,y=by+Math.cos(j)*15;m.cyl(x,y,0,8+j,6+j,16+j*7,ink,6);m.cyl(x,y,15+j*7,8+j,6+j,14,violet,6,.12)}
  }
  if(i.role==="throne"||i.role==="bell"||i.role==="scroll"){
   for(const d of [-1,1]){const dx=bx+d*i.rx*.55;
    pagoda(dx,by+19,64,32,1);lamp(dx-d*24,by+48,20,gold)}
  }
  if(["depot","work","dock"].includes(i.role))for(let j=0;j<4;j++){
   const x=bx-i.rx*.47+j*13,y=by+9+(j%2)*10;m.box(x,y,1,14,12,11,"#735648");m.box(x,y,11,15,13,2,bronze)
  }
  if(["exit","east","dock"].includes(i.role)){
   for(const dir of [-1,1]){m.cyl(bx+dir*42,by,0,6,5,57,"#75444a",8);m.box(bx+dir*42,by,53,15,10,4,jade)}
   m.box(bx,by,58,109,12,8,bronze);fieldMesh.gable(m,bx,by,65,132,30,13,ink)
  }
  if(i.role==="tomb")for(let j=0;j<5;j++)m.box(bx-65+j*31,by-8,1,6,4,37-j*3,"#b9af99");
  for(const side of [-1,1])lamp(i.x+side*i.rx*.6,by+5,24,metal);
 }
 for(const [j,s] of eclipseFloor.spans.entries()){
  m.material=90;m.extrude(s.poly.map(p=>[...p,-7]),7,j%3?"#85818c":"#9a877e");m.material=0;
  const steps=Math.ceil(Math.hypot(s.bx-s.ax,s.by-s.ay)/55);
  for(const side of [-1,1]){
   const v=t=>[s.ax+(s.bx-s.ax)*t+s.nx*side,s.ay+(s.by-s.ay)*t+s.ny*side];
   for(let k=0;k<=steps;k++){const [x,y]=v(k/steps);m.box(x,y,0,5,4,13,bronze);
    if(k%4===0)m.box(x,y,13,6,5,4,jade);
    if(k<steps)m.beam([x,y,11],[...v((k+1)/steps),11],1.75,"#737e82",4)}
  }
 }
 // Distant buildings hang beyond the moat; their foundations never enter the walking survey.
 for(let k=0;k<19;k++){const x=-620+k*310,y=-460-150*Math.cos(k*1.6);
  m.cyl(x,y,-260,85,48,255,"#343853",8,.83);pagoda(x,y,116,65,2+k%4)}
}
function eclipseGround2D(g){
 const o=run.p;g.fillStyle="#172039";g.fillRect(o.x-2200,o.y-1400,4400,2800);
 for(const s of eclipseFloor.spans){g.beginPath();s.poly.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle="#908996";g.fill();g.strokeStyle="#b7a582";g.stroke()}
 for(const i of eclipseIslands){const poly=eclipseFloor.floors[i.index];g.beginPath();poly.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle="#51516a";g.fill();g.strokeStyle="#71c5ca";g.stroke();g.fillStyle="#ecdcbb";g.textAlign="center";g.font="19px serif";g.fillText(i.name,i.x,i.y-i.ry*.72)}
}
