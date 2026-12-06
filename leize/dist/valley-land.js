"use strict";
// The surveys retain their quest coordinates. These origins place all three in one river basin.
const valleyOrigins={village:[0,0],hill:[-600,-360],reedbank:[818,-123]};
const valleyViewOrigin=id=>valleyOrigins[id==="cottage"?"village":id];
const cottageCutaway=picture("cottage-cutaway.webp");
const cottagePlateRect=[568,202,304,243];
worldImages.cottageArt=cityArt.cottage;
// Crossing dimensions are in the same ground plane as the painted water mesh.
const ferryDeck={x:1192,y:564,halfLength:74,halfWidth:16,slope:0};
const archDeck={x:1628,y:376,halfLength:78,halfWidth:18,slope:0};
const stoneLanes=[{x:1653,y:240,halfLength:73,halfWidth:10,slope:.18},{x:1590,y:500,halfLength:73,halfWidth:10,slope:.18}];
const bridgeRise=(x,y)=>Math.abs(y-archDeck.y)<=archDeck.halfWidth?Math.max(0,1-Math.pow((x-archDeck.x)/archDeck.halfLength,2))*29:0;
// The monastery and bazaar share a level terrace. The approaches ease down to the river.
function valleyHeight(x,y){
 const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 return 54*ease((x+360)/205)*ease((920-x)/225)*ease((415-y)/140)
}
function floorHeight(scene,x,y){
 const o=valleyViewOrigin(scene);return o?valleyHeight(x+o[0],y+o[1])+bridgeRise(x+o[0],y+o[1]):scene==="street"?marketFloorHeight(x,y):0
}
const valleyPlate=picture("plate-valley.webp");
worldImages.valleyLife=picture("valley-life.webp");
worldImages.villageFacades=picture("village-facades.webp");
worldImages.valleyMaterials=picture("village-materials.webp");
worldImages.valleyVista=picture("valley-vista.webp");
const bankSpine=[[-710,-685,105],[-300,-545,94],[100,-407,83],[532,-330,86],[887,-183,80],[1042,84,66],[1082,274,64],[1124,398,63],[1173,490,56],[1192,564,42],[1244,625,58],[1400,693,83],[1610,709,90],[1852,667,73],[2185,661,96],[2670,658,145],[3520,550,168]];
function shorePair(path,i){
 const [x,y,w]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],dx=b[0]-a[0],dy=(b[1]-a[1])/.61,l=Math.hypot(dx,dy);
 return [[x-dy*w/l,y+dx*w*.61/l],[x+dy*w/l,y-dx*w*.61/l]]
}
// Subdivide the surveyed banks together. Water, the exposed bank and the
// adjoining grass must sample the same height on the sloping bridge approach.
const banks=[];
for(let i=0;i<bankSpine.length-1;i++){
 const a=shorePair(bankSpine,i),b=shorePair(bankSpine,i+1);
 const count=Math.ceil(Math.hypot(b[0][0]-a[0][0],b[0][1]-a[0][1])/48);
 for(let step=0;step<count;step++)banks.push(a.map((p,j)=>p.map((v,k)=>v+(b[j][k]-v)*step/count)))
}
banks.push(shorePair(bankSpine,bankSpine.length-1));
function valleySpline(points){
 const out=[points[0]];
 for(let i=0;i<points.length-1;i++){
  const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(i+2,points.length-1)];
  const n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/22);
  for(let j=1;j<=n;j++){const t=j/n;out.push(b.map((v,k)=>.5*(2*v+(-a[k]+c[k])*t+(2*a[k]-5*v+4*c[k]-d[k])*t*t+(-a[k]+3*v-3*c[k]+d[k])*t*t*t)))}
 }return out
}
// Roads in world space; the pass and the ford are crossed on foot.
const valleyRoads=[
 [63,[[172,73],[217,119],[290,177],[325,243],[369,314],[395,403],[452,491],[532,535],[627,555],[728,580],[829,581],[969,598],[1052,590],[1133,570],[1192,564],[1246,558],[1335,515],[1439,499],[1530,472],[1674,537],[1780,505],[1881,425],[2006,278]]],
 [31,[[1432,496],[1489,435],[1547,379],[1574,376],[1628,376],[1685,376],[1751,380],[1817,407],[1881,425]]],
 [30,[[325,243],[355,272],[390,260],[445,239],[466,196],[465,146]]],
 [38,[[630,555],[676,515],[700,481],[721,425],[721,395]]],
 [34,[[533,535],[502,494],[485,451]]],[32,[[833,581],[849,534],[919,487],[962,442],[982,427]]],
 [31,[[716,579],[775,638],[781,692],[754,734]]],
 [43,[[1530,472],[1491,420],[1484,341],[1508,268],[1588,239],[1712,239],[1853,270],[2006,278]]],
 [31,[[1674,537],[1745,513],[1817,470]]],
 [48,[[172,73],[208,74],[261,83],[307,99],[356,129],[398,151],[465,146],[553,118],[593,85]]],
 [38,[[172,73],[115,64],[57,54],[-3,63]]],[39,[[217,119],[206,92],[212,80],[228,48],[258,7]]],
 [28,[[356,129],[378,154],[398,151]]],[26,[[475,143],[492,188]]],
 [40,[[325,243],[346,261],[358,275],[385,273],[411,259],[465,239],[503,208],[531,169],[554,125],[593,85]]],
 [33,[[348,263],[336,210],[342,170],[356,129]]],
 [38,[[172,73],[110,83],[55,90],[-19,92],[-110,89]]],
 [41,[[555,114],[594,98],[628,100],[652,111]]]
];
const valleyArea=id=>roomsCity[id]||roomLayout[id];
const valleyLinks={hillRoad:{from:"village",to:"hill",x:395,y:403},hillReturn:{from:"hill",to:"village",x:395,y:403},reedRoad:{from:"village",to:"reedbank",x:1192,y:564}};
Object.assign(locationIndex.hillRoad.spot,{x:395,y:403});
Object.assign(locationIndex.hillReturn.spot,{x:995,y:763,title:"青石坡 · 下山回村"});
roomsCity.village.edge=[[205,735],[200,548],[291,447],[354,429],[358,370],[411,352],[439,422],[461,449],[558,337],[812,277],[1000,324],[1066,420],[1111,490],[1136,535],[1240,526],[1260,584],[1132,615],[1068,690],[1020,750],[903,818],[651,834],[547,766]];
roomsCity.hill.edge=[[215,664],[277,481],[360,355],[573,278],[805,249],[1040,280],[1265,342],[1384,446],[1253,603],[1021,683],[1055,784],[1010,818],[951,796],[911,730],[798,699],[650,725],[489,728]];
roomLayout.reedbank.edge=[[303,730],[300,646],[395,640],[422,558],[526,497],[577,390],[611,307],[794,253],[942,298],[1167,311],[1290,384],[1419,487],[1303,628],[1096,688],[928,736],[772,790],[546,753],[451,765]];
roomsCity.village.blocks=riverHouses.village.map((r,i)=>{const [x,y]=r,yaw=[-.21,0,.19][i],c=Math.cos(yaw),s=Math.sin(yaw);
 return riverRect(...r).map(([xx,yy])=>[x+c*(xx-x)-s*(yy-y)/.61,y+s*(xx-x)*.61+c*(yy-y)])});
roomsCity.village.blocks.push([[282,607],[425,608],[565,617],[617,638],[645,742],[478,719],[313,708]]);
roomsCity.village.blocks.push(riverRect(815,470,90,43));
const hillPavilion=riverRect(992,403,54,40);
roomsCity.hill.blocks=[...riverHouses.hill.map(r=>riverRect(...r)),hillPavilion,riverRect(866,576,74,38),riverRect(1028,588,69,35)];
roomsCity.hill.blocks.push(riverRect(1223,432,51,24));
roomsCity.street.blocks.push(riverRect(625,729,51,24));
const marketFork=citySpot("riverBazaar","青石坊 · 山道集市",958,635);
roomsCity.hill.spots.push(marketFork);locationIndex.riverBazaar={area:"hill",spot:marketFork};
// Survey coordinates anchor the eastern post road and western snow pass to their destination maps.
const postRoads={
 street:{origin:[1900,-488],seam:1640,dir:1,width:64,points:[[593,85],[588,101],[648,112],[726,104],[832,94],[956,114],[1050,132],[1144,150],[1220,119],[1320,88],[1510,78],[1710,95],[1930,144],[2110,163],[2216,162],[2294,156],[2370,171],[2430,195],[2502,197],[2571,204],[2574,246],[2550,265]]},
 northRidge:{origin:[-2060,-225],seam:-410,dir:-1,width:52,points:[[172,76],[115,83],[56,90],[-20,92],[-112,89],[-203,74],[-310,65],[-421,70],[-523,80],[-628,95],[-696,111],[-747,113]]}
};
function registerPostRoads(){for(const [id,road] of Object.entries(postRoads)){
 road.line=valleySpline(road.points);
 for(const [area,origin] of [["hill",valleyOrigins.hill],[id,road.origin]]){
  const layout=valleyArea(area);
  (layout.walkways??=[]).push({dir:road.dir,origin,line:road.line,width:road.width,seam:road.seam});
 }
}
}
function onWalkway(x,y,layout){
 for(const {origin,line,width,seam,dir} of layout.walkways||[]){
  const wx=x+origin[0],wy=y+origin[1];
  if(layout===roomsCity.hill&&!licensed()&&(dir===1?wx>605:wx< -105))continue;
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i];
   if(wx<Math.min(a[0],b[0])-width/2||wx>Math.max(a[0],b[0])+width/2||wy<Math.min(a[1],b[1])-width*.305||wy>Math.max(a[1],b[1])+width*.305)continue;
   const dx=b[0]-a[0],dy=(b[1]-a[1])/.61,px=wx-a[0],py=(wy-a[1])/.61;
   const t=Math.max(0,Math.min(1,(px*dx+py*dy)/(dx*dx+dy*dy||1)));
   if((px-t*dx)**2+(py-t*dy)**2<(width*.46)**2)return true;
  }
 }
 return false
}
function renderPostRoad(m,id,origin=[0,0]){
 const route=postRoads[id],local=route.line.map(([x,y])=>[x-origin[0],y-origin[1]]);
 const prior=m.material;
 // Both map chunks contain the same surveyed verge, wheel tracks, markers and bridge.
 const external=origin===route.origin;
 const drawStrip=(width,material,color,z,start,end)=>{
  const line=local.filter(([x])=>(start==null||x+origin[0]>=start)&&(end==null||x+origin[0]<=end));
  if(line.length>1)roadRibbon(m,line,width,material,color,z);
 };
 if(external){
  // A short earth ramp joins the edge of the receiving survey to the riverbank.
  drawStrip(route.width+22,49,"#71805d",-.55,id==="street"?2100:-750,id==="street"?2300:-585)
 }
 drawStrip(route.width+12,55,"#9d967c",1.25);drawStrip(route.width,48,"#bba483",1.58);
 for(let i=9;i<local.length-4;i+=9){
  const [x,y]=local[i],wx=x+origin[0];
  if(id==="street"&&(Math.abs(wx-1050)<110||wx>2190)||id==="northRidge"&&wx< -620)continue;
  m.material=42;m.box(x,y-route.width*.35,.3,6,5,12,"#a49579");
  m.material=43;m.box(x,y-route.width*.35,10,9,4,3,"#776349")
 }
 if(id==="street"&&!external){
  for(let j=-10;j<=10;j++){const x=1050+j*8,y=132+j*1.52;
   m.material=43;m.box(x,y,2.6,8.3,43,2.4,"#997c58",.25);
   if(j%3===0)for(const s of [-1,1])m.box(x,y+s*20,-6,3.3,3.3,24,"#816749");
  }
 }
 m.material=prior
}
// Keep the original rivers, paddies, stone banks and treeline in the approach tile.
function joinPostLandscape(target,id){
 const basin=new SolidMesh();buildRiverBasin(basin);
 const [ox,oy]=postRoads[id].origin;
 const keep=(x,y)=>id==="street"?x>600&&x<2180+22*Math.sin(y*.008):x> -710&&x<520;
 for(let k=0;k<basin.length;k+=30){
  const src=basin.data,x=(src[k]+src[k+10]+src[k+20])/3,y=(src[k+1]+src[k+11]+src[k+21])/3;
  if(!keep(x,y))continue;
  target.reserve(30);
  for(let j=k;j<k+30;j+=10){
   const dest=target.length;target.data.set(src.subarray(j,j+10),dest);
   target.data[dest]-=ox;target.data[dest+1]-=oy;target.length+=10
  }
 }
 for(const p of basin.panels){
  if(!p.surface||!keep(p.surface[0][0],p.surface[0][1]))continue;
  target.panels.push({...p,surface:p.surface.map(([x,y,z,u,v])=>[x-ox,y-oy,z,u,v])})
 }
}
function crossingPostRoad(area,owner){
 const native=postRoads[area],origin=native?.origin||valleyOrigins.hill;
 if(area!=="hill"&&!native)return false;
 const p=owner.p,wx=p.x+origin[0],wy=p.y+origin[1];
 for(const [id,road] of Object.entries(postRoads)){
  if(native&&id!==area)continue;
  const distance=(wx-road.seam)*road.dir;
  if(Math.abs(distance)>55||(native?distance>=-2:distance<=2))continue;
  if(!licensed()||!onWalkway(p.x,p.y,valleyArea(area)))continue;
  const dest=native?"hill":id,offset=native?valleyOrigins.hill:road.origin;
  const x=wx-offset[0],y=wy-offset[1];
  if(!onFloor(x,y,valleyArea(dest)))continue;
  const held=[...keys],stick={...joy},motion={x,y,walk:p.walk,heading:p.heading,face:p.face,moving:p.moving};
  if(dest==="northRidge"){chooseApproach(dest);start();if(!run)return false;run.returnArea="hill"}
  else if(run){run.returnArea="hill";finish(true,"越过松雪界碑，回到了山门驿道。",true)}
  else{city.area=dest;city.goal=null;city.contact="";city.threshold="";saved.origin.settlement=dest}
  Object.assign((run||city).p,motion);for(const k of held)keys.add(k);joy=stick;
  if(!run){refreshCityHud(true);save()}
  return true
 }
 return false
}
function paintPostLanes(g,area){
 const origin=postRoads[area]?.origin||valleyViewOrigin(area);if(!origin)return;
 const selected=postRoads[area]?[postRoads[area]]:Object.values(postRoads);
 g.save();g.lineJoin="round";g.lineCap="round";
 for(const road of selected){
  for(const [w,color] of [[road.width+8,"#948b70"],[road.width,"#b19b74"]]){
   g.beginPath();road.line.forEach(([x,y],i)=>i?g.lineTo(x-origin[0],y-origin[1]):g.moveTo(x-origin[0],y-origin[1]));g.lineWidth=w*.67;g.strokeStyle=color;g.stroke()
  }
 }
 g.restore()
}

function waterOutsideDeck(poly,deck){
 const across=([x,y])=>y-deck.y-(x-deck.x)*deck.slope;
 const edges=[p=>p[0]-deck.x+deck.halfLength,p=>deck.x+deck.halfLength-p[0],
              p=>across(p)+deck.halfWidth,p=>deck.halfWidth-across(p)];
 if(edges.some(distance=>poly.every(p=>distance(p)<=0)))return [poly];
 const water=[];
 let rest=poly;
 for(const distance of edges){
  const inside=[],outside=[];
  for(let i=0;i<rest.length;i++){
   const p=rest[i],q=rest[(i+1)%rest.length],a=distance(p),b=distance(q);
   (a>=0?inside:outside).push(p);
   if((a>0&&b<0)||(a<0&&b>0)){
    const t=a/(a-b),cut=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
    inside.push(cut);outside.push(cut)
   }else if(a===0)outside.push(p)
  }
  if(outside.length>=3&&outside.some(p=>distance(p)<0))water.push(outside);
  rest=inside;if(rest.length<3)break
 }
 return water
}
function blockChannel(area,shores,decks){
 const [ox,oy]=valleyOrigins[area],layout=valleyArea(area);
 for(let i=1;i<shores.length;i++){
  const a=shores[i-1],b=shores[i];
  let water=[[a[0],b[0],b[1],a[1]]];
  for(const deck of decks)water=water.flatMap(poly=>waterOutsideDeck(poly,deck));
  for(const poly of water)layout.blocks.push(poly.map(([x,y])=>[x-ox,y-oy]))
 }
}
// The mill stream splits above the shrine and rejoins the main channel below the old arch.
const millStream=valleySpline([[1105,288],[1310,161],[1530,172],[1659,218],[1640,270],[1616,332],[1628,376],[1630,428],[1590,500],[1560,560],[1550,626],[1578,705]]).map(([x,y],i)=>[x,y,38+9*Math.sin(i*.41)+4*Math.cos(i*.78)]);
const millBanks=millStream.map((_,i)=>shorePair(millStream,i));
const millCrossings=[archDeck,...stoneLanes];
roomLayout.reedbank.blocks=[]; // The original flat survey marked the arch as a solid structure.
for(const area of Object.keys(valleyOrigins)){
 blockChannel(area,bankSpine.map((_,i)=>shorePair(bankSpine,i)),[ferryDeck,...(area==="hill"?[{x:1050,y:132,halfLength:121,halfWidth:22,slope:.19}]:[])]);
 if(area==="hill")blockChannel(area,millBanks,[]);
 if(area==="reedbank")blockChannel(area,millBanks,millCrossings)
}
// Cut away the front and roof of the existing house. Texture coordinates below
// reference the 800 × 450 composition of the original interior painting.
function buildFishingRoom(m){
 const l=homeX-homeWidth/2,r=homeX+homeWidth/2,b=homeY-homeDepth/2,f=homeY+homeDepth/2;
 const old=m.material;
 function timber(x,y,z,w,d,h,color){m.material=43;m.box(x,y,z,w,d,h,color)}
 function art(points,coords){m.paintedQuad("cottageArt",points,coords.map(([u,v])=>[u/800,v/450]))}
 function front(x0,x1,y,lo,hi,u0,v0,u1,v1){
  art([[x0,y,lo],[x1,y,lo],[x1,y,hi],[x0,y,hi]],[[u0,v1],[u1,v1],[u1,v0],[u0,v0]])
 }
 function top(x0,x1,y0,y1,z,u0,v0,u1,v1){
  art([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],[[u0,v0],[u1,v0],[u1,v1],[u0,v1]])
 }
 m.material=42;m.box(homeX,homeY,-3,homeWidth+3,homeDepth+2,3.2,"#837962");
 top(l,r,b,f,.38,195,304,587,432);
 m.material=41;m.box(homeX,b,0,homeWidth,3,66,"#ab977c");
 front(l+2,r-2,b+1.63,.5,66,42,15,752,170);
 for(const x of [l+2,r-2]){
  timber(x,homeY,0,3,homeDepth,7,"#766147");
  timber(x,b+2,0,4,4,67,"#73573d");
  timber(x,f-2,0,4,4,12,"#795b3e")
 }
 timber(homeX,b+1,64,homeWidth+2,4,4,"#755439");
 for(const [x0,x1] of [[l,homeX-15],[homeX+15,r]])timber((x0+x1)/2,f,0,x1-x0,4,6,"#81644d");
 timber(homeX,f,0,30,4,1,"#967752");
 const bed=cottageFurnishings.bed;
 for(const end of [-1,1])for(const side of [-1,1])timber(bed.x+end*(bed.w/2-2),bed.y+side*(bed.d/2-2),.4,3,3,9,"#745335");
 timber(bed.x,bed.y,8,bed.w,bed.d,bed.h-8,"#867454");
 top(bed.x-bed.w/2,bed.x+bed.w/2,bed.y-bed.d/2,bed.y+bed.d/2,bed.h+.12,81,193,263,239);
 front(bed.x-bed.w/2,bed.x+bed.w/2,bed.y+bed.d/2+.12,7,bed.h,72,236,263,255);
 const box=cottageFurnishings.chest,x0=box.x-box.w/2,x1=box.x+box.w/2,y0=box.y-box.d/2,y1=box.y+box.d/2;
 timber(box.x,box.y,.4,box.w,box.d,box.h-.4,"#845a37");
 top(x0,x1,y0,y1,box.h+.12,472,173,634,194);
 front(x0,x1,y1+.12,.6,box.h,465,197,645,269);
 const table=cottageFurnishings.table;
 for(const dx of [-6,6])for(const dy of [-4,4])timber(table.x+dx,table.y+dy,0,2,2,table.h-2,"#765840");
 timber(table.x,table.y,table.h-2,table.w,table.d,2,"#977251");
 m.material=35;m.ball(table.x,table.y,table.h+2,3,2,3,"#716d4a",10);
 m.material=old
}
function buildRiverBasin(m,insideCottage=false){
 const mat=(id,fn)=>{const last=m.material;m.material=id;fn();m.material=last};
 const face=(id,pts,c)=>mat(id,()=>m.quad(...pts,c));
 const beam=(a,b,r,c)=>mat(35,()=>m.beam(a,b,r,c,6));
 const solid=(id,x,y,z,w,d,h,c)=>mat(id,()=>m.box(x,y,z,w,d,h,c));
 const asset=(tile,pts)=>{
  const u=tile%4*.25+.002,v=Math.floor(tile/4)*.25+.002;
  m.paintedQuad("valleyMaterials",pts,[[u,v+.246],[u+.246,v+.246],[u+.246,v],[u,v]])
 };
 const leaf=(id,x,y,z,w,h,a=0)=>{
  const u=id%2*.5+.003,v=Math.floor(id/2)*.5+.003;
  const dx=w*Math.cos(a)/2,dy=w*.305*Math.sin(a);
  m.paintedQuad("valleyFoliage",[[x-dx,y-dy,z],[x+dx,y+dy,z],[x+dx,y+dy,z+h],[x-dx,y-dy,z+h]],[[u,v+.494],[u+.494,v+.494],[u+.494,v],[u,v]])
 };
 function lengthwise(t){ // interpolate each river bank at a given easting
  return banks.map(p=>p[t]).sort((a,b)=>a[0]-b[0])
 }
 // Tile the land up to each shoreline. Tile vertices also follow the elevation of the mountain road.
 function land(side){
  const shore=lengthwise(side),limit=side===0?1840:-1760;
  for(let i=1;i<shore.length;i++){
   const a=shore[i-1],b=shore[i],n=Math.ceil((b[0]-a[0])/65);
   for(let k=0;k<n;k++){
    const at=(s,j)=>{const x=a[0]+(b[0]-a[0])*s,y=a[1]+(b[1]-a[1])*s;return [x,y+(limit-y)*j/20,0]};
    for(let j=0;j<20;j++)face(49,[at(k/n,j),at((k+1)/n,j),at((k+1)/n,j+1),at(k/n,j+1)],"#728455")
   }
  }
 }
 land(0);land(1);
 for(let i=1;i<banks.length;i++){
  const a=banks[i-1],b=banks[i];
  face(50,[[...a[0],-5],[...b[0],-5],[...b[1],-5],[...a[1],-5]],"#397f78");
  for(const j of [0,1])face(55,[[...a[j],-6],[...b[j],-6],[...b[j],.15],[...a[j],.15]],"#8f8871")
 }
 function path(pts,width,id,z){roadRibbon(m,valleySpline(pts),width,id,id===42?"#a19c87":"#bda179",z)}
 for(const [i,[w,pts]] of valleyRoads.entries()){
  path(pts,w+15,55,.32+i*.012);path(pts,w,i>=9?56:48,.62+i*.012)
 }
 function house(x,y,w,d,h,school,front){
  const base=m.length,firstPanel=m.panels.length;
  const l=x-w/2,r=x+w/2,f=y+d/2,b=y-d/2,facade=riverHouses.village.findIndex(row=>row[0]===x&&row[1]===y);
  solid(42,x,y,0,w+5,d+4,7,"#827f6b");solid(41,x,y,7,w,d,h-7,"#bfac88");
  for(const side of [b-.2,f+.2]){const sign=side>y?1:-1;
   if(sign===1&&facade>=0){
    const row=[0,1,2][facade],v=(row+.007)/3,bottom=(row+.992)/3;
    m.paintedQuad("villageFacades",[[l,side,1.1],[r,side,1.1],[r,side,h],[l,side,h]],[[.004,bottom],[.996,bottom],[.996,v],[.004,v]])
   }else for(let i=0;i<3;i++){const a=l+w*i/3,c=l+w*(i+1)/3;
    asset(side===f+.2?(i===1?front:i===0?5:7):7,[[a,side,7],[c,side,7],[c,side,h-1],[a,side,h-1]])}
   for(const xx of [l,l+w/3,r-w/3,r])beam([xx,side+sign,5],[xx,side+sign,h+2],1.9,"#735137");
   beam([l,side+sign,h-2],[r,side+sign,h-2],2.1,"#694a35")
  }
  for(const xx of [l-.2,r+.2]){asset(7,[[xx,b,7],[xx,f,7],[xx,f,h],[xx,b,h]]);beam([xx,b,h],[xx,f,h],2.5,"#6f5941")}
  const rise=school?29:23,hw=w/2+12,hd=d/2+9;
  for(const s of [-1,1]){
   function roofAt(u,v){return [x+hw*u,y+s*hd*v,h+rise*(1-v)**1.6+5.5*Math.abs(u)**5*v]}
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const pts=[roofAt(-1+i/2,(j+1)/3),roofAt(-.5+i/2,(j+1)/3),roofAt(-.5+i/2,j/3),roofAt(-1+i/2,j/3)];
    face(40,pts,"#5d6661")
   }
   for(const end of [-1,1]){mat(41,()=>m.tri([x+end*w/2,y,h+rise],[x+end*w/2,y+s*d/2,h],[x+end*w/2,y,h],"#b4a382"));for(let j=0;j<3;j++)beam(roofAt(end,j/3),roofAt(end,(j+1)/3),1.4,"#969080")}
   beam(roofAt(-1,1),roofAt(1,1),2.5,"#6e6554")
  }
  beam([x-hw-2,y,h+rise],[x+hw+2,y,h+rise],2.5,"#7b7c6f");
  for(let j=0;j<3;j++)solid(42,x,f+3+j*3.2,.6,34+j*2.4,4.5,5-j*1.3,"#928a76");
  if(facade===1){const aw=f+16;for(const s of [-1,1])beam([x+s*w*.27,aw,1],[x+s*w*.27,aw,h-12],2.1,"#7b6345");
   face(54,[[x-w*.32,aw,h-11],[x+w*.32,aw,h-11],[x+w*.32,f,h-4],[x-w*.32,f,h-4]],"#ab976b")
  }else if(!school){const a=l+4,c=l+w*.32;
   face(54,[[a,f+17,h-13],[c,f+17,h-13],[c,f+1,h-4],[a,f+1,h-4]],"#ad956b");
   for(const xx of [a,c])beam([xx,f+16,1],[xx,f+16,h-13],1.35,"#97794c")
  }
  if(facade>=0){
   const yaw=[-.21,0,.19][facade],c=Math.cos(yaw),s=Math.sin(yaw);
   const rot=(xx,yy)=>[x+c*(xx-x)-s*(yy-y)/.61,y+s*(xx-x)*.61+c*(yy-y)];
   for(let k=base;k<m.length;k+=10){const [xx,yy]=rot(m.data[k],m.data[k+1]),nx=m.data[k+3],ny=m.data[k+4];m.data[k]=xx;m.data[k+1]=yy;m.data[k+3]=nx*c-ny*s;m.data[k+4]=nx*s+ny*c}
   for(const panel of m.panels.slice(firstPanel))for(const p of panel.surface)[p[0],p[1]]=rot(p[0],p[1])
  }
 }
 for(const [i,r] of riverHouses.village.entries()){
  if(i===1&&insideCottage)buildFishingRoom(m);
  else house(...r,[54,69,52][i],false,i===0?6:4)
 }
 for(const [i,[x,y,w,d]] of riverHouses.hill.entries())house(x-600,y-360,w,d,[56,76,54][i],true,i===1?6:4);
 // Weathered guide lights at the boathouses, anchored inside existing building footprints.
 for(const [i,[x,y,w,d]] of riverHouses.village.entries()){
  if(insideCottage&&i===1)continue;
  const xx=x+w*.32,yy=y+d*.48;
  mat(35,()=>{m.box(xx,yy,27,5,6,17,"#665a43");m.box(xx,yy+3,28,9,7,2,"#887755");
   m.cyl(xx,yy+3,30,4.2,3,6,"#ffc273",8);m.box(xx,yy+3,36,11,8,2,"#665b47")});
 }
 // Stepped paddies follow the contour of the western bank, with a low drystone retaining face.
 function terrace(cx,cy,w,d,count){
  for(let j=0;j<count;j++){const row=[];for(let i=0;i<=13;i++){
   const t=i/13,x=cx+w*(t-.5)+j*9,y=cy+j*d+Math.sin(t*Math.PI*1.5+j*.22)*19+t*t*17;
   row.push([[x,y,0],[x,y+d-3,0]])
  }
  const h=3+(count-j)*2;
  for(let i=1;i<row.length;i++){const [a,b]=row[i-1],[c,e]=row[i];face(51,[a,c,e,b].map(([x,y])=>[x,y,h]),"#c4ac4f");
   face(42,[[b[0],b[1],0],[e[0],e[1],0],[e[0],e[1],h],[b[0],b[1],h]],"#9a9272")}
  }
 }
 terrace(440,612,336,23,5);terrace(786,790,407,21,4);terrace(1660,-114,510,23,6);terrace(1962,65,360,19,4);
 function creel(x,y,r){
  mat(52,()=>m.cyl(x,y,0,r,r*.63,r*1.15,"#af8c55",12,.76));mat(35,()=>m.cyl(x,y,r*1.13,r*.74,r*.47,.7,"#443a2a",12));
  for(let i=0;i<9;i++){const t=i*2*Math.PI/9;beam([x+r*Math.cos(t),y+r*.63*Math.sin(t),2],[x+r*.76*Math.cos(t),y+r*.48*Math.sin(t),r*1.13],.55,"#cfb282")}
 }
 for(const [x,y,r] of [[432,456,10],[450,454,8],[463,458,6],[752,414,8],[775,477,9],[854,482,8],[1290,524,10]])creel(x,y,r);
 function rack(x,y,w){
  for(const s of [-1,1]){beam([x+s*w/2-4,y+4,0],[x+s*w/2,y,35],1.6,"#8b693e");beam([x+s*w/2+4,y-4,0],[x+s*w/2,y,36],1.3,"#917548")}
  beam([x-w*.54,y,34],[x+w*.54,y,34],1.65,"#867145");
  for(let i=0;i<12;i++){let xx=x-w*.44+i*w*.08,z=22+Math.sin(i*2.3)*2;beam([xx,y,34],[xx,y,z+3],.38,"#af9d76");mat(35,()=>m.ball(xx,y,z,1.8,1,4.6,"#bdc0af",6))}
 }
 solid(42,815,470,0,92,44,4,"#918b72");rack(815,467,76);rack(1392,479,51);
 // Timber landing spans the main stream. A canvas-covered punt rests against its upstream piles.
 const planks=25;for(let i=0;i<planks;i++)solid(43,1121+i*5.7,564,1.2,5.48,32,2.5,"#997c55");
 for(const s of [-1,1])for(let i=0;i<5;i++){const x=1124+i*34.5;solid(43,x,564+s*16,-6,4,3.8,19,"#876c47");
  if(i<4)beam([x,564+s*16,11],[x+34.5,564+s*16,11],.8,"#aea182")}
 function punt(x,y,w,covered){
  const d=w*.108,poly=[[-.52,0],[-.33,-1],[.31,-1],[.52,0],[.31,1],[-.35,1]];
  for(let i=0;i<6;i++){const a=poly[i],b=poly[(i+1)%6];face(43,[[x+a[0]*w*.8,y+a[1]*d*.74,-5],[x+b[0]*w*.8,y+b[1]*d*.74,-5],[x+b[0]*w,y+b[1]*d,2],[x+a[0]*w,y+a[1]*d,2]],"#846446")}
  for(let j=-2;j<=2;j++)solid(43,x+j*w*.14,y,-.6,3,d*1.7,1.6,"#a18c66");
  if(covered){const at=(u,t)=>[x+u*w*.20,y+d*Math.cos(t),2+Math.sin(t)*d*1.75];for(let j=0;j<8;j++)face(54,[at(-1,j*Math.PI/8),at(1,j*Math.PI/8),at(1,(j+1)*Math.PI/8),at(-1,(j+1)*Math.PI/8)],"#a89567")}
 }
 punt(1187,529,77,true);punt(1745,511,57,false);
 function pavilion(x,y,w,h,bell){
  solid(42,x,y,0,w+5,w*.64,4.6,"#888d7e");
  for(const dx of [-1,1])for(const dy of [-1,1])solid(43,x+dx*w*.36,y+dy*w*.20,4,3.3,3.3,h-3,"#805f3f");
  for(const s of [-1,1])face(40,[[x-w*.56,y+s*w*.36,h],[x+w*.56,y+s*w*.36,h],[x+w*.40,y,h+14],[x-w*.40,y,h+14]],"#52665c");
  beam([x-w*.5,y,h+14],[x+w*.5,y,h+14],1.4,"#ab9572");
  if(bell){beam([x,y,h+8],[x,y,h-4],1,"#aa9161");mat(35,()=>m.cyl(x,y,h-20,9,6,17,"#90815b",12,.7))}
 }
 pavilion(392,43,61,48,true);pavilion(2008,254,52,36,false);pavilion(1260,535,42,36,false);
 for(let i=0;i<13;i++)solid(42,220+i*.44,78-i*3.8,.6,63,2.8,1.4,"#9e9b84");
 mat(42,()=>m.cyl(398,151,0,23,15,6,"#8e9583",10));
 mat(35,()=>m.ball(398,151,29,15,10,26,"#7e9b89",7));beam([394,160,16],[403,157,39],1.1,"#9cd6b1",4);
 const ox=818,oy=-123,ax=810+ox,ay=499+oy;
 // The old aqueduct is a masonry arch with a shaded throat and individual voussoirs.
 for(const s of [-1,1])for(let i=0;i<8;i++){const x=ax+s*(32+i*5.4);
  solid(42,x,ay,0,5.5,36,Math.max(1,bridgeRise(x,ay)-3),"#8c8b78")
 }
 for(let i=0;i<15;i++){const a=i*Math.PI/15,b=(i+1)*Math.PI/15,pt=(t,r,y)=>[ax+Math.cos(t)*r,y,2+Math.sin(t)*r*.77];
  face(42,[pt(a,26,ay+18),pt(a,35,ay+18),pt(b,35,ay+18),pt(b,26,ay+18)],"#a39f8c");face(42,[pt(a,26,ay+18),pt(b,26,ay+18),pt(b,26,ay-18),pt(a,26,ay-18)],"#636d68")}
 for(let j=0;j<24;j++){
  const x0=ax-78+j*6.5,x1=x0+6.5,z0=bridgeRise(x0,ay)+1.5,z1=bridgeRise(x1,ay)+1.5;
  face(56,[[x0,ay-18,z0],[x1,ay-18,z1],[x1,ay+18,z1],[x0,ay+18,z0]],"#aaa38c");
  for(const s of [-1,1]){face(42,[[x0,ay+s*18,z0-4],[x1,ay+s*18,z1-4],[x1,ay+s*18,z1+2],[x0,ay+s*18,z0+2]],"#999584");
   if(j%4===0)solid(42,x0,ay+s*18,z0,3,3,8,"#8e927f")}
 }
 // Exposed alluvium covers the inside of the bend. The north footpath stays on turf.
 const floodRim=[[1228,562],[1282,506],[1345,455],[1392,436],[1442,358],[1544,324],[1610,278],[1708,302],[1778,347],[1806,394],[1893,408],[1974,352],[2045,367],[2018,458],[1954,525],[2008,600],[1875,634],[1694,658],[1570,652],[1477,635],[1356,604]];
 mat(57,()=>{for(const tri of earTriangles(floodRim))m.tri(...tri.map(i=>[...floodRim[i],.20]),"#b6aa86")});
 for(const [x,y,w,d] of [[1337,533,20,8],[1415,453,34,12],[1535,351,20,13],[1640,433,25,10],[1690,461,28,9],[1747,553,17,7],[1937,430,33,12],[1824,555,20,11],[1569,611,23,11]]){
  for(let k=0;k<5;k++){const xx=x+Math.cos(k*2.4)*w*.70,yy=y+Math.sin(k*2.4)*d;mat(55,()=>m.ball(xx,yy,.3,w*(.16+.05*k),d*(.24+.06*k),2.8+k,"#918e78",7))}
  prop(5,x+w*.6,y+3,1,w*1.6,w*.88)
 }
 for(let i=1;i<millBanks.length;i++){
  const a=millBanks[i-1],b=millBanks[i];face(50,[[...a[0],1.13],[...b[0],1.13],[...b[1],1.13],[...a[1],1.13]],"#527f73");
  for(const j of [0,1]){const water=millStream[i],w=millBanks[i][j],last=millBanks[i-1][j];
   const rim=(row)=>{const p=millBanks[row][j],center=millStream[row],scale=1.46+.32*Math.sin(row*.31+j);
    return [center[0]+(p[0]-center[0])*scale,center[1]+(p[1]-center[1])*scale,.38]};
   face(55,[[...last,1.1],[...w,1.1],rim(i),rim(i-1)],"#98937a")}
  if(i%2===0){const [x,y]=b[i%2?0:i%3?1:0];if(!millCrossings.some(d=>Math.abs(y-d.y-(x-d.x)*d.slope)<d.halfWidth+6&&Math.abs(x-d.x)<d.halfLength)){
   prop(5,x,y,1,25+i%17,15+i%9);mat(55,()=>m.ball(x+8,y-2,.6,4+i%4,3+i%3,2.4,"#909982",6))}}

 }
 for(const d of stoneLanes){
  const sections=15,length=2*d.halfLength/sections;
  for(let i=0;i<sections;i++){
   const u=-d.halfLength+i*length,v=u+length;
   const corner=(s,side)=>[d.x+s,d.y+s*d.slope+side*d.halfWidth,1.35];
   mat(55,()=>m.extrude([corner(u,-1),corner(v,-1),corner(v,1),corner(u,1)],2.4+i%3*.27,["#a99e85","#b2a88f","#a49d87"][i%3]))
  }
 }

 // A forked bamboo rest and a woven creel mark the dry bank at each fishing spot.
 for(const bank of Object.values(fishingWaters)){
  const [ox,oy]=valleyOrigins[bank.area],x=bank.x+ox-5,y=bank.y+oy-4;
  beam([x,y,0],[x+2,y,17],1.5,"#8b774f");
  beam([x+2,y,14],[x+6,y,19],1,"#b9a772");
  mat(43,()=>m.ball(x-9,y+1,4,6,4,5,"#987449",12));
  mat(43,()=>m.ball(x-9,y+1,8,3.8,2.6,.8,"#493d2b",12));
 }
 if(winchNeeded()){
 const wx=722+ox,wy=417+oy;solid(43,wx,wy-5,0,33,12,3,"#877454");
 for(const s of [-1,1])solid(43,wx+s*11,wy,3,2.6,4,16,"#74593e");
 beam([wx-15,wy,15],[wx+15,wy,15],4,"#917656");beam([wx+14,wy,15],[wx+14,wy+4,25],1.25,"#b79c72");
 }
 mat(42,()=>m.box(2018,274,0,12,6,28,"#939b85",.18));solid(42,2003,275,0,13,5,9,"#8e9681");
 for(const [x,y,w] of [[380,450,115],[580,378,82],[880,372,105],[1113,497,104],[1264,512,82],[1379,397,100],[1460,291,90],[1495,596,83],[1930,309,108],[129,-46,95],[43,153,99],[642,4,91],[362,-67,88]])leaf(x<600&&y<220?1:0,x,y,0,w,w*1.09,.08);
 // Scatter only beyond traveled lanes, with species chosen for dry terraces or the waterline.
 for(let i=0;i<145;i++){const j=1+i%(bankSpine.length-1),a=shorePair(bankSpine,j-1)[i%2],b=shorePair(bankSpine,j)[i%2],t=(i*.381966)%1;
  const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;if(Math.abs(x-1192)<84&&Math.abs(y-564)<35)continue;
  leaf(2,x,y,0,22+i%17,13+i%15,Math.sin(i)*.5);
  if(i%3===0)mat(55,()=>m.ball(x+6,y+2,-2,7+i%6,4+i%4,5,"#9a9a81",6))
 }
 for(const [x,y] of [[443,470],[615,435],[757,416],[867,476],[567,685],[365,304],[130,78],[364,162],[455,73],[1966,292],[1415,485]])for(let k=0;k<4;k++)leaf(3,x+k*7,y+Math.sin(k)*4,0,24,13+k%3,.08);
 // Scenery rooted to the surveyed bank, beside the active footprints.
 function prop(cell,x,y,z,w,h,turn=0){
  const u=cell%3/3+.0015,v=Math.floor(cell/3)*.5+.002;
  const dx=w*Math.cos(turn)/2,dy=w*.305*Math.sin(turn);
  m.paintedQuad("valleyLife",[[x-dx,y-dy,z],[x+dx,y+dy,z],[x+dx,y+dy,z+h],[x-dx,y-dy,z+h]],[[u,v+.496],[u+.330,v+.496],[u+.330,v],[u,v]])
 }
 function dirtYard(x,y,w,d,material){
  const ring=[];for(let i=0;i<31;i++){const a=i*2*Math.PI/31,variation=1+.07*Math.sin(i*2.51);ring.push([x+w*Math.cos(a)*variation,y+d*Math.sin(a)*variation,.46])}
  mat(material,()=>{for(let i=0;i<ring.length;i++)m.tri([x,y,.46],ring[i],ring[(i+1)%ring.length],"#ab9877")})
 }
 dirtYard(505,466,95,40,48);dirtYard(708,434,103,42,48);dirtYard(844,478,78,46,55);
 dirtYard(981,441,82,43,48);dirtYard(247,86,125,55,56);dirtYard(385,128,83,47,56);dirtYard(365,259,79,32,48);
 dirtYard(1190,530,54,18,55);dirtYard(1507,274,52,26,55);dirtYard(2002,278,45,35,42);
 prop(0,817,490,3,118,83);prop(0,457,456,1,53,39,-.17);prop(0,1501,268,0,52,36);
 prop(1,1168,537,-3,116,77,.07);prop(2,398,161,2,68,76);prop(3,392,59,1,90,94);
 prop(2,2010,279,1,60,65,-.15);
 for(const [x,y,w] of [[376,408,139],[574,342,106],[888,316,126],[1037,396,93],[531,731,91],[112,-55,104],[-127,23,80],[475,-64,86],[399,-90,91],[684,9,89],[1268,460,121],[1692,203,110],[1860,300,97]])prop(4,x,y,0,w,w*.92,Math.sin(x)*.24);
 for(const [x,y] of [[379,439],[436,491],[650,445],[745,430],[803,493],[855,487],[956,468],[566,661],[676,742],[1100,497],[1146,520],[1312,520],[1352,553],[1403,531],[1565,295],[1716,578],[1910,330],[2011,296],[363,174],[451,158],[528,117],[129,80],[47,77]])prop(5,x,y,0,30+(x%26),20+(x%19),Math.sin(x)*.24);
 function fence(a,b,n){
  for(let i=0;i<=n;i++){const t=i/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;beam([x,y,0],[x+1,y,13+i%3],1.2,"#826841")}
  for(const h of [5,10])beam([...a,h],[...b,h+1],.9,"#a48a62")
 }
 fence([770,450],[853,450],5);fence([857,450],[864,476],3);fence([554,447],[590,461],3);
 fence([898,422],[895,452],3);fence([489,604],[548,603],4);fence([1820,430],[1840,407],3);
 // A small market at the fork below the monastery, and the gate over the eastern trail.
 house(266,216,74,38,33,false,6);house(428,228,69,35,32,false,4);
 for(const [x,y] of [[291,247],[417,251]]){solid(43,x,y,0,28,12,11,"#8e6840");creel(x+12,y+7,5);creel(x-7,y-1,6)}
 for(const id of Object.keys(postRoads))renderPostRoad(m,id);
 dirtYard(614,91,55,20,48);
 buildPostCart(m,623,72);
 // Canvas awnings and trestle stalls face the through lane, leaving its center clear.
 for(const [x,y] of [[299,227],[444,239]]){
  solid(43,x,y,2,32,9,9,"#836248");for(const dx of [-17,17])solid(43,x+dx,y,0,2,2,28,"#796143");
  face(54,[[x-20,y-7,31],[x+20,y-7,31],[x+20,y+9,26],[x-20,y+9,26]],"#a88c61");
  creel(x-7,y,5);creel(x+9,y+2,4)
 }
 for(const [x,y] of [[357,291],[-102,108],[735,86]]){
  solid(43,x,y,0,3,3,26,"#735c45");solid(43,x,y,19,24,3,7,"#9d865e")
 }
 const gateX=593,gateY=62;for(const s of [-1,1])solid(42,gateX+s*26,gateY,0,16,25,42,"#958f7c");
 solid(43,gateX,gateY,38,63,16,7,"#8a6d47");
 for(const s of [-1,1])face(40,[[gateX-38,gateY+s*16,43],[gateX+38,gateY+s*16,43],[gateX+28,gateY,53],[gateX-28,gateY,53]],"#67706a");
 // Low slopes and woodland run behind the lived-in shore, following a continuous valley wall.
 const ridge=valleySpline([[-750,-480],[-320,-331],[130,-261],[510,-155],[752,96],[887,209],[1030,158],[1210,118],[1490,76],[1730,85],[2000,34],[2355,54],[3000,107]]);
 for(let i=1;i<ridge.length;i++){
  const a=ridge[i-1],b=ridge[i],rise=x=>92+33*Math.sin(x*.009)+15*Math.sin(x*.024);
  const fade=x=>{const t=Math.max(0,Math.min(1,Math.max((685-x)/170,(x-2250)/170)));return t*t*(3-2*t)};
  const levels=(p,j)=>[p[0],p[1]-j*73,-.4+fade(p[0])*(j===0?0:j===1?34:rise(p[0]))];
  if(!fade(a[0])&&!fade(b[0]))continue;
  for(let j=0;j<2;j++)face(49,[levels(a,j),levels(b,j),levels(b,j+1),levels(a,j+1)],"#708561");
  if(fade(a[0])>.55&&i%2===0){const w=58+62*Math.sin(i*2.71)**2;const yy=a[1]-78-29*Math.sin(i*1.9);(i%6?prop:leaf)(i%6?4:0,a[0],yy,42,w,w*(.71+.24*Math.sin(i)**2),Math.sin(i)*.27)}
  if(fade(a[0])>.6&&i%4===0){const w=64+21*Math.sin(i)**2;leaf(0,a[0]+18,a[1]-24,8,w,w*.98)}
 }
 // Patchy silt and gravel bars in the shallows, with reeds following the current.
 for(const [x,y,w,d] of [[1093,335,23,41],[1126,418,18,33],[1279,635,39,13],[1455,684,68,15],[1599,720,46,13],[1802,691,79,18],[2013,660,47,12]]){
  mat(55,()=>m.ball(x,y,-5,w,d,7,"#a09777",12));for(let k=0;k<4;k++)prop(5,x+(k-1.5)*w*.31,y+Math.sin(k)*3,1,19+k*2,14+k)
 }
 // A folded mountain panorama fills the space between the wooded banks and the skyline.
 for(let i=0;i<74;i++){
  const x=-1300+i*60,x1=x+60,at=(xx,top)=>[xx,-605-75*Math.cos(xx*.0024),top?345+28*Math.sin(xx*.004):11];
  const u=1-Math.abs((i%40)/20-1),v=1-Math.abs(((i+1)%40)/20-1);
  m.paintedQuad("valleyVista",[at(x,false),at(x1,false),at(x1,true),at(x,true)],[[u,.995],[v,.995],[v,.055],[u,.055]])
 }
 // Apply one continuous grade to terrain, landmarks, painted faces and characters.
 for(let i=0;i<m.length;i+=10)m.data[i+2]+=valleyHeight(m.data[i],m.data[i+1]);
 for(const panel of m.panels)for(const p of panel.surface)p[2]+=valleyHeight(p[0],p[1])
}

// Preserve the actor and held movement across the shared valley boundaries.
function continueValley(area,owner){
 if(crossingPostRoad(area,owner))return true;
 if(!valleyOrigins[area])return false;
 const o=valleyOrigins[area],p=owner.p,x=p.x+o[0],y=p.y+o[1];
 let to="";
 if(Math.abs(x-395)<53&&Math.abs(y-403)<42){
  if(area==="village"&&y<=402)to="hill";
  if(area==="hill"&&y>=404)to="village";
 }
 if(Math.abs(y-ferryDeck.y)<ferryDeck.halfWidth&&Math.abs(x-ferryDeck.x)<59){
  if(area==="village"&&x>=1193)to="reedbank";
  if(area==="reedbank"&&x<=1192-1)to="village";
 }
 if(!to)return false;
 const origin=valleyOrigins[to],xx=x-origin[0],yy=y-origin[1];
 if(!onFloor(xx,yy,valleyArea(to)))return false;
 const held=[...keys],stickVector={...joy},look=p.heading,hint=owner.hint;
 if(to==="reedbank"){chooseApproach("reedbank");start();if(!run)return false}
 else if(run){run.returnArea="village";finish(true,"过了摆渡灯，随身物资已带回村里。",true)}
 else{city.area=to;city.goal=null;city.threshold="";city.hint="";saved.origin.settlement=to;save();refreshCityHud(true)}
 const dest=run||city;
 Object.assign(dest.p,{x:xx,y:yy,face:p.face,heading:look,walk:p.walk,moving:p.moving});
 for(const k of held)keys.add(k);joy=stickVector;
 if(!run&&hint&&locationIndex[hint])dest.hint=hint;
 if(!run)refreshCityHud(true);
 return true
}
const valleyRoadGraphs=new Map();
function walkingRoad(area,start,end){
 const origin=valleyOrigins[area],layout=valleyArea(area);
 if(!origin||dist(start,end)<130)return null;
 let graph=valleyRoadGraphs.get(area);
 if(!graph){
  graph=[];
  for(const [,line] of valleyRoads)for(const [x,y] of valleySpline(line)){
   const p={x:x-origin[0],y:y-origin[1],neighbors:[]};
   if(!onFloor(p.x,p.y,layout))continue;
   for(const q of graph){const d=dist(p,q);if(d<36&&clearLine(p,q,layout)){p.neighbors.push(q);q.neighbors.push(p)}}
   graph.push(p)
  }
  valleyRoadGraphs.set(area,graph)
 }
 const nearby=p=>graph.filter(q=>dist(p,q)<130&&clearLine(p,q,layout)).sort((a,b)=>dist(p,a)-dist(p,b)).slice(0,4);
 const starts=nearby(start),ends=new Set(nearby(end)),cost=new Map(),via=new Map(),closed=new Set(),open=starts.slice();
 if(!ends.size)return null;
 for(const p of starts)cost.set(p,dist(start,p)*1.2);
 while(open.length){
  open.sort((a,b)=>cost.get(b)+dist(b,end)-cost.get(a)-dist(a,end));
  const p=open.pop();if(closed.has(p))continue;closed.add(p);
  if(ends.has(p)){
   if(cost.get(p)+dist(p,end)>dist(start,end)*1.85)return null;
   const path=[end];for(let v=p;v;v=via.get(v))path.unshift({x:v.x,y:v.y});
   // Skip close samples on each bend but keep the shore and the next junction in sight.
   const result=[];let from=start;
   for(let i=0;i<path.length;i++){while(i+1<path.length&&dist(from,path[i+1])<61&&clearLine(from,path[i+1],layout))i++;
    result.push(path[i]);from=path[i]}return result
  }
  for(const q of p.neighbors){const n=cost.get(p)+dist(p,q);if(n>=(cost.get(q)??Infinity))continue;cost.set(q,n);via.set(q,p);open.push(q)}
 }
 return null
}
