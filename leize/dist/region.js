"use strict";
const artRevisions=JSON.parse(document.getElementById("art-revisions")?.textContent||"{}");
const pictureCache=new Map(),preparedAssetURLs=new Map();
function artSource(file){
 if(preparedAssetURLs.has(file))return preparedAssetURLs.get(file);
 if(typeof offlineArt!=="undefined")return offlineArt[file];
 return artRevisions[file]?file+"?rev="+artRevisions[file]:file
}
const smallPictures=new WeakMap(),artRequestTime=new WeakMap();
function picture(file){
 if(!pictureCache.has(file)){
  const image=new Image();image.dataset.asset=file;pictureCache.set(file,image)
 }
 return pictureCache.get(file)
}
function loadPicture(image,priority="auto",retry=false){
 if(!(image instanceof HTMLImageElement)||image.hasAttribute("src")&&!retry)return;
 const url=artSource(image.dataset.asset);if(!url)return;
 artRequestTime.set(image,performance.now());image.fetchPriority=priority;image.decoding="async";
 image.src=retry&&!url.startsWith("data:")?url+(url.includes("?")?"&":"?")+"retry="+Date.now():url
}
function firstPicture(image){
 // Foreground sprites are sampled at native resolution, including the first playable frame.
 if(typeof offlineArt!=="undefined"||image===actorPoses||image===residentArt||image===heroIdleArt||image===heroWalkArt)return image;
 if(smallPictures.has(image))return smallPictures.get(image);
 const name="quick/"+image.dataset.asset.replace(/\.[^.]+$/,".webp");
 const small=artRevisions[name]?picture(name):image;
 smallPictures.set(image,small);return small
}
function pictureReady(img){return !!img?.naturalWidth&&img.complete}
function displayPicture(image){const small=smallPictures.get(image),sample=firstLight.get(image?.dataset?.asset);
 return pictureReady(image)?image:pictureReady(small)?small:pictureReady(sample)?sample:image}
const roomArt={garden:picture("herb-garden.webp"),works:picture("machine-hall.webp"),home:picture("sanctum.webp")};
const roomNames={court:"雷泽前庭",garden:"百草药圃",works:"荒废机造坊"};
const point=(x,y)=>({x,y});
const roomLayout={court:{},garden:{},works:{}};
// Survey polygons are immutable once installed. Reject distant banks before testing their edges.
const surveyBounds=new WeakMap();
function boundsOf(poly){
 let b=surveyBounds.get(poly);
 if(!b){b=[Infinity,Infinity,-Infinity,-Infinity];for(const [x,y] of poly){
  b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y)
 }surveyBounds.set(poly,b)}
 return b
}
function inPoly(x,y,points){const b=boundsOf(points);if(x<b[0]||y<b[1]||x>b[2]||y>b[3])return false;
 let within=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const [a,b]=points[i],[c,d]=points[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)within=!within}return within}
function onFloor(x,y,layout){
 if(layout.sky)return layout.patches.some(p=>inPoly(x,y,p))&&!layout.blocks.some(p=>inPoly(x,y,p));
 return (inPoly(x,y,layout.edge)||(layout.walkways&&onWalkway(x,y,layout)))&&!layout.blocks.some(poly=>inPoly(x,y,poly))}
function activeFloor(){
 if(mode==="city")return roomsCity[city.area];
 if(mode==="den")return denLayout;
 return roomLayout[run?.room]||roomLayout.court
}
function clearLine(a,b,layout=activeFloor()){
 if(layout.sky)return eclipseLine(a,b,layout);
  if(!onFloor(b.x,b.y,layout))return false;
  const dx=b.x-a.x,dy=b.y-a.y;
  if(layout.walkways&&(!inPoly(a.x,a.y,layout.edge)||!inPoly(b.x,b.y,layout.edge))){
   const steps=Math.ceil(Math.hypot(dx,dy)/12);
   for(let i=1;i<steps;i++)if(!onFloor(a.x+dx*i/steps,a.y+dy*i/steps,layout))return false
  }
  const left=Math.min(a.x,b.x),right=Math.max(a.x,b.x),top=Math.min(a.y,b.y),bottom=Math.max(a.y,b.y);
  for(let k=-1;k<layout.blocks.length;k++){
   const poly=k<0?layout.edge:layout.blocks[k],box=boundsOf(poly);
   if(right<box[0]||left>box[2]||bottom<box[1]||top>box[3])continue;
   for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [vx,vy]=poly[j],[wx,wy]=poly[i],ex=wx-vx,ey=wy-vy,den=dx*ey-dy*ex;
    if(Math.abs(den)<1e-9)continue;
    const t=((vx-a.x)*ey-(vy-a.y)*ex)/den,u=((vx-a.x)*dy-(vy-a.y)*dx)/den;
    if(t>1e-8&&t<1-1e-8&&u>=0&&u<=1){if(k<0&&layout.walkways&&onWalkway(a.x+t*dx,a.y+t*dy,layout))continue;return false}
   }
  }
  return true
}
// Eight-connected grid with line-of-sight simplification. Use the same boundaries for clicks, movement and fire.
const navEdges=new WeakMap();
function routeTo(start,end,layout=activeFloor()){
 if(!onFloor(end.x,end.y,layout))return [];
 let edges=navEdges.get(layout);if(!edges){edges=new Map();navEdges.set(layout,edges)}
 if(clearLine(start,end,layout))return [end];
 const step=30,box=boundsOf(layout.edge),minX=Math.floor(Math.min(box[0],start.x,end.x)/step)*step-step,minY=Math.floor(Math.min(box[1],start.y,end.y)/step)*step-step;
 const cols=Math.ceil((Math.max(box[2],start.x,end.x)-minX)/step)+2,rows=Math.ceil((Math.max(box[3],start.y,end.y)-minY)/step)+2;
 const key=(x,y)=>Math.round((y-minY)/step)*cols+Math.round((x-minX)/step);
 const pos=k=>point(minX+k%cols*step,minY+Math.floor(k/cols)*step);
 const root=key(start.x,start.y),open=[root],cost=new Map([[root,0]]),parent=new Map(),closed=new Set();
 for(let tries=0;open.length&&tries<2100;tries++){
  open.sort((a,b)=>cost.get(b)+dist(pos(b),end)-cost.get(a)-dist(pos(a),end));
  const k=open.pop();if(closed.has(k))continue;closed.add(k);const p=k===root?start:pos(k);
  if(clearLine(p,end,layout)){
   const path=[end];let v=k;while(v!==root){path.unshift(pos(v));v=parent.get(v)}
   const short=[];let from=start;for(let i=0;i<path.length;i++){while(i+1<path.length&&clearLine(from,path[i+1],layout))i++;short.push(path[i]);from=path[i]}return short
  }
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const nx=k%cols+dx,ny=Math.floor(k/cols)+dy;if(nx<0||nx>=cols||ny<0||ny>=rows)continue;
   const next=ny*cols+nx,q=pos(next);if(closed.has(next))continue;
   const link=cols+","+minX+","+minY+","+Math.min(k,next)+","+Math.max(k,next);let clear=k===root?clearLine(p,q,layout):edges.get(link);
   if(clear===undefined){clear=clearLine(p,q,layout);edges.set(link,clear)}if(!clear)continue;
   const score=cost.get(k)+dist(p,q);if(score>=(cost.get(next)??Infinity))continue;
   parent.set(next,k);cost.set(next,score);open.push(next)
  }
 }return []
}
const landmark=(type,title,x,y,extra={})=>({type,title,x,y,...extra});
function passage(to,title,x,y){return landmark("passage",title,x,y,{to})}
function buildRooms(){
 const c=createContainer;
 const hidingPlaces=[[1135,687,"断桥下游的石龛"],[385,548,"西田埂的药师私藏"],[1395,386,"温室后溪的药师私藏"]];
 const [cx,cy,cacheName]=hidingPlaces[Math.floor(Math.random()*hidingPlaces.length)];
 const cache=c("reliquary",cx,cy,["lotus"],cacheName);cache.concealed=true;
 return {
 northRidge:surveyRoom("northRidge"),southShoal:surveyRoom("southShoal"),reedbank:riverRoom(),forest:forestRoom(),
 court:{
  nodes:[c("supply",456,679,["moss"]),c("orebox",662,651,["ore"]),c("orebox",887,564),c("ledger",713,417),c("reliquary",1072,395)],
  mobs:[mob("bull",1010,351),mob("rival",1145,512),mob("hound",933,600)],
  sites:[landmark("cityRoad","南关回城道",480,834),{...gate,type:"gate",title:"南门撤离阵"},{...altar,type:"altar",title:"渡劫台"},passage("garden","西行 · 百草药圃",315,510),passage("works","东行 · 机造坊",1254,524)]},
 garden:{
  nodes:[c("plant",650,712),c("apothecary",446,346,["herb","note"]),c("ledger",1236,338,["key"],"监造私匣"),c("reliquary",1143,704),c("plant",406,550),
   c("plant",530,462,[],"西畦晾草篮"),c("plant",920,313,[],"育苗圃种匣"),c("orebox",1155,614,["bolt"],"溪桥养护箱"),cache],
  mobs:[mob("hound",1300,552)],
  sites:[landmark("cityRoad","东堤回城道",637,858),passage("court","返回前庭",679,813),passage("works","检修暗道 · 机造坊",1512,352),passage("forest","林际栈道 · 青丘",320,395)]},
 works:{
  nodes:[c("circuit",646,634,["fuse"]),c("orebox",867,697),c("circuit",1379,493),c("vault",795,242,["chip"]),c("ledger",548,442)],
  mobs:[mob("rival",1015,584),mob("hound",750,503),mob("hound",1294,610)],
  sites:[passage("court","返回前庭",774,801),passage("garden","检修暗道 · 药圃",485,288),landmark("relay","货梯配电台",1346,353),landmark("lift","货运升降梯",1282,716)]}
 }
}
function enterRoom(id,from,boarding=false){
 const r=run;if(!r||!Object.hasOwn(r.rooms,id)||r.expedition&&(!boarding||id!==r.expedition||from!=="court")||Object.hasOwn(journeys,id)&&(!boarding||id!==r.expedition))return false;
 endSearch();r.room=id;r.target=null;const current=r.rooms[id];r.nodes=current.nodes;r.mobs=current.mobs;
 const entrance=id==="eclipse"?eclipseIslands[0]:surveyFields[id]?current.sites[0]:(id==="forest"||id==="shrine")?forestSpots.entry:id==="furnace"?{x:774,y:779}:current.sites.find(a=>a.to===from);if(entrance){r.p.x=entrance.x;r.p.y=entrance.y}
 r.goal=null;r.duel.swing=null;r.duel.trails=[];r.duel.impacts=[];r.slide=null;r.channel=null;r.duel.lure=null;r.duel.omens=[];for(const m of r.mobs)m.cast=null;r.hazards=[];r.fx=[];r.pop=[];r.inv=1.4;r.p.walk=0;r.p.moving=false;lastMapMode="";
 $("#mapSector").textContent=roomNames[id];$("#areaName").textContent=journeys[r.expedition]?.name||roomNames[id];updateHud();notify("已抵达"+roomNames[id])
}
function siteAction(a){
 const r=run;
 if(a.type==="starWell"&&r.expedition==="eclipse"){
  if(r.coreTapped){notify("星盘已暗，本次封境的星力已经耗尽");return true}
  r.coreTapped=true;r.p.hp=Math.min(hpMax,r.p.hp+30);r.p.qi=Math.min(qiMax(),r.p.qi+45);beep(730,.27);
  pop(r.p,"引星调息","#a9eedd");notify("星盘回响 · 恢复 30 气血、45 灵力");return true
 }
 if(valleySite(a)||surveySite(a))return true;
 if(a.type==="container"){beginSearch(a);return true}
 endSearch();
 if(a.type==="cityRoad"){r.returnArea=surveyFields[r.room]?.home||(r.room==="reedbank"?"village":r.room==="court"?"southWard":"eastWard");r.channel={a,t:0,len:2+pressure()*.035};r.goal=null;return true}
 if(a.type==="passage"){if(r.expedition||Object.hasOwn(journeys,a.to)){notify("此处没有通往封境的地面道路");return true}enterRoom(a.to,r.room);return true}
 if(a.type==="relay"){
  if(r.power){
   if(stage("tide2")==="active"&&!saved.story.log.tide2.flags.trace&&!r.trace){r.trace=true;notify("曲线已写入暂存磁片，成功撤离后才能交卷")}
   else notify("货梯已通电，可前往东侧撤离");return true
  }
  if(removeCarried("fuse")){r.power=true;r.silentPower=true;notify("熔断芯已接入 · 货梯可静默撤离")}
  else{r.goal=null;r.channel={a,t:0,len:4};r.noise=20;if(!r.alarmed){r.alarmed=true;r.mobs.push(mob("rival",1269,281),mob("hound",1020,582))}notify("强接电源会惊动守卫 · 在配电台坚持 4 秒")}
  return true
 }
 if(a.type==="lift"&&!r.power){notify("先启动配电台 · 检修箱中常有熔断芯");return true}
 return false
}
function siteTitle(a){if(a?.type==="starWell")return run?.coreTapped?"中枢星盘 · 已耗尽":a.title;if(a?.type==="ropeDrum")return "旧涵绞盘 · 解除铜缆";if(a?.type==="riverBell")return saved.origin.phase?"断碑古祠 · 听铃拓印":"断碑古祠 · 练气后可听铃";if(a?.type==="relay"&&run?.power&&stage("tide2")==="active"&&!run.trace)return "抄录停机曲线";return a?.title||interactions[a?.type]||"互动"}
function areaHint(){if(run.room==="eclipse")return "M 查看浮岛图 · 中枢星盘可调息一次，东台和南台可撤离";if(run.room==="northRidge")return "西坡 → 主哨 → 东崖，采齐风向后再撤回。";if(run.room==="southShoal")return "西埠可随时返航，深搜东阀可接通近岸归航灯。";if(run.room==="reedbank")return "西滩取桐浮，渡口鱼篓有食药，上游旧祠听铃。向西南的摆渡灯撤回。";
 if(run.room==="forest")return "西枫经匣有残页。北坛可照镜辨伪，青玉信标在东岸。";
 if(run.room==="garden"&&run.clue)return "药笺线索 · "+run.clue;
 if(run.room==="garden"){
  const {x,y}=run.p;
  return y>680&&x<810?"入圃石阶 · 左沿西畦找药屉，右循溪桥去温室。":x<600?"西畦药庐 · 药屉藏药笺，西口通青丘。":x>1050&&y<445?"北岸温室 · 搜监造私匣取库钥，沿北堤可进机坊。":x>1030?"沿溪检修道 · 桥边有养护箱，水渠东岸有巡兽。":"中央育苗圃 · 绕花畦可达药庐和北岸温室。"
 }
 if(run.room==="works")return run.power?"货梯已通电，可从东侧撤离。":"检修箱找熔断芯，配电台可启用货梯。";
 return "西侧药圃搜药找钥，东侧机坊夺宝撤离。"
}
function itinerary(){if(run?.expedition){expeditionMap();return}if(surveyFields[run?.room]){surveyMap();return}if(run?.room==="reedbank"){openAtlas("reedbank");return}
 openPanel("map","LEIZE / 路线图",'<h2>山海禁区通路</h2><p>当前区域 · '+(roomNames[run?.room]||"行动整备")+'</p><div class="route-grid"><div><b>百草药圃</b><small>低危 · 药材、库钥</small></div><i>⇄ 检修暗道 ⇄</i><div><b>荒废机造坊</b><small>高危 · 密库、货梯</small></div><div class="junction">西栈道　↖　　　　↗　东侧门</div><div class="court"><b>雷泽前庭</b><small>夔牛、渡劫台、南门撤离阵</small></div></div><p>普通野外自南关或东堤出城，青丘数据林从药圃西缘的林际栈道进出。专列只开往凭票封境。西枫经匣产出残页；北镜树坛辨伪，东岸青玉台撤离。</p><p><b>药圃搜索路线</b><br>西畦沿石路到药庐找药笺，可转入青丘。中路绕苗圃到温室取库钥。东路穿溪桥搜养护箱，绕开巡兽后沿检修暗道进机坊。</p><p>监造私匣的钥匙可开启机坊密库。携带熔断芯可安静启动货梯，强接电源会引来守卫。各区间可往返，已翻开的容器保留原物。</p>'+btn("close","收起路线图"))
}
function drawSite(a){
 const isExit=["gate","lift"].includes(a.type),locked=a.type==="lift"&&!run.power;
 const color=locked?"#a6adb0":isExit?"#96f4c6":a.type==="passage"?"#8bd4e9":"#efc487";
 const radius=a.type==="altar"&&run.rite?164:27;ring(a,color,radius);
 label(a.x,a.y-17,(a.type==="echoGate"&&(run.duel.scan||run.foxDown)?"伪信号 · 镜像":siteTitle(a))+(locked?" · 无电":""),color)
}
function drawChest(n){
 if(n.concealed)return;
 const def=chests[n.kind],near=dist(n,run.p)<145;ctx.save();ctx.globalAlpha=n.taken?.52:1;
 sprite(def.art,n.x,n.y,n.kind==="vault"?56:n.kind==="bull"?48:39);
 if(near||n.locked){label(n.x,n.y-42,n.title+(n.taken?" · 已空":n.locked?" · 上锁":""),def.color)}
 ctx.restore()
}
let gardenRadarRoutes;
function drawRadar(){
 const legend=document.querySelector(".mapfoot .diamond")?.parentElement;
 if(legend){const next=run?.expedition?"首领栖地":"渡劫台";if(legend.lastChild?.textContent!==next)legend.lastChild.textContent=next}
 if(run?.expedition==="eclipse"){eclipseChart(rg,340,156,run,false);return}
 if(run?.expedition){paintExpeditionChart(rg,340,156,run,false);return}
 const layout=run?activeFloor():roomLayout[approach]||roomLayout.court;const edge=layout.edge;
 const xs=edge.map(p=>p[0]),ys=edge.map(p=>p[1]),xmin=Math.min(...xs)-30,ymin=Math.min(...ys)-28;
 const sx=340/(Math.max(...xs)-xmin+30),sy=156/(Math.max(...ys)-ymin+28);
 const x=v=>(v-xmin)*sx,y=v=>(v-ymin)*sy;
 rg.fillStyle="#0e2423";rg.fillRect(0,0,340,156);
 rg.save();for(const [i,poly] of [edge,...layout.blocks].entries()){
  rg.beginPath();poly.forEach(([a,b],j)=>rg[j?"lineTo":"moveTo"](x(a),y(b)));rg.closePath();rg.fillStyle=i?"#0c201d":"#294a3f";rg.fill();rg.strokeStyle="#547766";rg.stroke();if(!i)rg.clip()
 }
 if(layout===roomLayout.reedbank){const o=valleyOrigins.reedbank;rg.strokeStyle="#b4ac80";rg.lineWidth=1;
  for(const [,road] of valleyRoads){rg.beginPath();for(const [i,[a,b]] of road.entries())rg[i?"lineTo":"moveTo"](x(a-o[0]),y(b-o[1]));rg.stroke()}
 }rg.restore();
 const dot=(a,t,size)=>{rg.fillStyle=t;rg.fillRect(x(a.x)-size/2,y(a.y)-size/2,size,size)};
 if(surveyFields[run?.room])for(const path of surveyFields[run.room].paths){
  rg.strokeStyle="#899981";rg.lineWidth=1.5;rg.beginPath();path.forEach(([u,v],i)=>rg[i?"lineTo":"moveTo"](x(u),y(v)));rg.stroke()
 }
 if(run?.room==="garden"){
  const start={x:679,y:813};
  gardenRadarRoutes??=[[446,346],[920,313],[1155,614]].map(([x,y])=>routeTo(start,{x,y},layout));
  for(const path of gardenRadarRoutes){
   rg.strokeStyle="#6c8a78";rg.lineWidth=1;rg.beginPath();rg.moveTo(x(start.x),y(start.y));
   for(const p of path)rg.lineTo(x(p.x),y(p.y));rg.stroke()
  }
 }
 if(run){
  run.nodes.filter(n=>!n.taken&&!n.concealed&&(n.opened||dist(n,run.p)<220)).forEach(n=>dot(n,"#d6b67e",4));
  run.mobs.filter(m=>m.hp>0&&(run.duel.scan>0||dist(m,run.p)<200)).forEach(a=>dot(a,"#ef8877",4));
  for(const s of fieldSites()){const c=s.type==="passage"?"#8bd4e9":["lift","gate","cityRoad"].includes(s.type)?"#9af1c6":"#e6bd80";dot(s,c,8)}
  dot(run.p,"#fffce3",8)
 }else{const sites=lobbySites[approach];sites.forEach(a=>dot(a,a.type==="passage"?"#8bd4e9":"#e6bd80",8))}
 rg.font="11px monospace";rg.fillStyle="#a6cabb";rg.fillText("N",5,14)
}


let approach="garden";
let lobbySites={};
function chooseApproach(id){
 const entries={northRidge:["北原风哨","N O R T H　 R I D G E","由西向东记录鱼旗。","东崖驿道可步行返回山门。","雪线 · 风急"],southShoal:["南海潮汐岛链","T I D A L　 I S L E S","沿退潮栈桥寻找旧阀。","西埠渔船随时可以返航。","低潮 · 盐滩"],reedbank:["寒溪浅滩","H A N X I　 S H O A L","沿芦花渡收回失散的浮子。","向西南的灯桩撤回。","退潮 · 低危"],
  forest:["青丘数据林","Q I N G Q I U　 G R O V E","信标有两声回响，只有青玉台上的那盏灯是真的。","绕西枫搜经匣，或入中央镜阵猎九尾。","数据雾 · 幻象区"],
  garden:["百草药圃","H E R B　 G A R D E N","雾中的药屉还留着药师最后一批存货。","循监造私匣找出库钥，穿过检修暗道可抵达机坊。","薄雾 · 低危"],
  court:["雷泽前庭","T H U N D E R　 M A R S H","南门撤离阵仍在运转。","北方有夔牛巡游，东西两路分别通往药圃与机坊。","雷暴 · 中危"],
  works:["荒废机造坊","F O U N D R Y","封存的白泽算片仍在深处发光。","搜取熔断芯接通货梯；若强送电，守卫将循声赶来。","炉心 · 高危"]
 };
 const e=entries[id];if(!e)return;if(!lobbySites.garden)lobbySites=Object.fromEntries(Object.entries(buildRooms()).map(([k,room])=>[k,room.sites]));approach=id;document.querySelector(".welcome h1").textContent=e[0];
 document.querySelector(".roman").textContent=e[1];document.querySelector(".welcome p").innerHTML=e[2]+"<br>"+e[3];
 document.querySelector(".weather").innerHTML='<svg><use href="#weather"/></svg>'+e[4];
 document.querySelectorAll(".approach").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.act==="approach-"+id)));
 $("#mapSector").textContent=roomNames[id];lastMapMode=""
}
