"use strict";
// Roads, occupied footprints and doors are in the same survey plane as the actors.
const districtPlans={
 southWard:{
  ground:36,edge:[[620,900],[592,741],[365,720],[365,747],[335,747],[335,717],[280,712],[139,654],[143,518],[310,456],[360,392],[660,354],[735,294],[886,294],[956,344],[1202,338],[1380,241],[1518,224],[1555,308],[1410,481],[1508,544],[1496,655],[1293,719],[1256,722],[1256,769],[1224,769],[1224,724],[995,741],[1032,900]],
  roads:[[126,[[814,879],[814,645],[803,482],[800,337]]],[63,[[207,616],[456,597],[814,605],[1134,586],[1412,602]]],[44,[[455,600],[409,538],[416,458]]],[53,[[1114,590],[1170,472],[1322,392],[1445,291]]]],
  booths:[[540,529,107,47],[652,527,88,47],[986,508,105,49],[1111,502,89,45],[448,655,109,43],[1144,659,108,39]],
  features:[[414,435],[800,330],[1446,270]]
 },
 market:{
  ground:37,edge:[[650,878],[582,768],[256,748],[132,694],[128,466],[274,400],[530,377],[732,303],[862,303],[910,356],[1177,358],[1438,427],[1493,515],[1470,694],[1162,772],[1079,793],[965,880]],
  roads:[[120,[[800,862],[802,689],[760,542],[784,350]]],[56,[[224,625],[464,580],[764,551],[982,497],[1305,515]]],[50,[[309,493],[560,469],[769,432],[975,435],[1250,468]]],[55,[[311,490],[272,548],[250,635],[489,705],[799,690],[1055,726],[1278,648],[1301,516]]]],
  booths:[[482,623,108,48],[578,605,64,42],[1085,579,107,48],[1190,605,75,46]],
  features:[[354,471],[987,412],[1262,485]]
 },
 eastWard:{
  ground:39,edge:[[486,891],[437,792],[236,758],[162,659],[171,490],[282,412],[414,340],[698,324],[893,264],[1190,220],[1431,194],[1528,224],[1542,310],[1383,445],[1326,602],[1179,730],[933,805],[889,896]],
  roads:[[98,[[687,878],[691,763],[744,674]]],[67,[[744,674],[546,625],[431,522],[405,382]]],[58,[[431,521],[510,433],[709,383],[987,324],[1215,289],[1445,256]]],[74,[[744,674],[955,630],[1116,540],[1228,433],[1320,359],[1445,256]]],[37,[[271,687],[433,626],[545,625]]]],
  beds:[[[520,521],[613,458],[885,398],[983,407],[890,470],[650,539]],[[618,568],[757,508],[1038,420],[1106,429],[1012,509],[777,589]],[[788,610],[1027,522],[1149,440],[1178,445],[1101,530],[950,605]]],
  booths:[],features:[[401,359],[1445,235]]
 }
};
function districtRect(x,y,w,d){return [[x-w/2,y-d/2],[x+w/2,y-d/2],[x+w/2,y+d/2],[x-w/2,y+d/2]]}
for(const [id,p] of Object.entries(districtPlans)){
 const room=roomsCity[id];room.edge=p.edge;room.blocks=[...p.booths.map(b=>districtRect(...b)),...(p.beds||[])];room.walls=[];
}
const districtBuildings={
 southWard:[[408,348,190,132],[625,296,167,104],[975,296,167,104]],
 market:[[344,362,199,107],[540,348,135,89],[989,295,225,145],[1259,374,179,119],[1409,421,105,94]],
 eastWard:[[377,303,178,90],[213,359,138,82]]
};
for(const [id,buildings] of Object.entries(districtBuildings))roomsCity[id].blocks.push(...buildings.map(b=>districtRect(...b)));
function placeDistrictSpot(id,x,y){const s=locationIndex[id].spot;s.x=x;s.y=y}
placeDistrictSpot("southToEast",1445,291);placeDistrictSpot("southWild",800,347);placeDistrictSpot("southToTea",416,458);
placeDistrictSpot("eastToSouth",687,843);placeDistrictSpot("eastWild",1445,256);placeDistrictSpot("eastToMarket",405,382);
roomsCity.eastWard.spawn=[690,799];
roomsCity.eastWard.sub="百草行栈与山麓梯田";roomsCity.southWard.sub="南关验潮门与双埠";roomsCity.market.sub="百草药铺与绛九货栈";
const districtBoard=picture("ward-design.webp"),coastBoard=picture("coast-design.webp");
worldImages.wardDesign=districtBoard;worldImages.coastDesign=coastBoard;worldImages.districtStone=picture("ward-materials.webp");
Object.assign(cityArt,{southWard:picture("plate-ferry.webp"),market:picture("plate-foxstreet.webp"),eastWard:picture("plate-herbward.webp")});
const caveSiteArt=picture("plate-cave-site.webp"),caveBuiltArt=picture("plate-cave-built.webp");
const builtArtRects={forge:[304,260,116,147],store:[332,458,138,140],altar:[763,70,176,241],lab:[1216,244,100,148],depart:[1280,543,143,167]};
function districtRouteMap(image,person,stops){
 const pinStyle=p=>'left:'+p.x/16+'%;top:'+p.y/9+'%';
 const pins=stops.map((s,i)=>'<button class="ward-pin" data-act="'+s.action+'" style="'+pinStyle(s)+'" title="'+s.title+'" aria-label="前往'+s.title+'">'+(i+1)+'</button>').join("");
 const key=stops.map((s,i)=>'<button data-act="'+s.action+'"><b>'+(i+1)+'</b>'+s.title+'</button>').join("");
 return '<div class="ward-route"><img src="'+artSource(image.dataset.asset)+'" alt="沿道路分布的地标"><i class="you-dot" aria-label="当前位置" role="img" style="'+pinStyle(person)+'"></i>'+pins+'</div><p class="chart-key"><i></i>你在这里　·　点击地标查看目标，WASD 前往</p><div class="ward-key">'+key+'</div>';
}
function roadRibbon(m,path,width,material,color,z){
 const prior=m.material;m.material=material;
 const sides=path.map(([x,y],i)=>{
  const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],vx=b[0]-a[0],vy=(b[1]-a[1])/.61,len=Math.hypot(vx,vy)||1;
  const dx=-vy/len*width*.5,dy=vx/len*width*.305;
  return [[x+dx,y+dy,z],[x-dx,y-dy,z]];
 });
 for(let i=1;i<sides.length;i++)m.quad(sides[i-1][0],sides[i-1][1],sides[i][1],sides[i][0],color);
 m.material=prior;
}
function artFront(m,atlas,rect,x,y,z,width,height){
 const sw=atlas==="wardDesign"?1536:1672,sh=atlas==="wardDesign"?1024:941;
 const [u,v,r,b]=rect.map((n,i)=>n/(i%2?sh:sw)),l=x-width/2,h=x+width/2;
 m.paintedQuad(atlas,[[l,y,z],[h,y,z],[h,y,z+height],[l,y,z+height]],[[u,b],[r,b],[r,v],[u,v]]);
}
function pine(m,x,y,z,size){
 m.cyl(x,y,z,5*size,3*size,34*size,"#655441",6,.7);
 for(let i=0;i<3;i++)m.cyl(x,y,z+(18+i*17)*size,(26-i*5)*size,(17-i*3)*size,(39-i*5)*size,["#355c54","#48715a","#638663"][i],8,.04);
}
function flowerBeds(m,poly,index){
 const cx=poly.reduce((a,p)=>a+p[0],0)/poly.length,cy=poly.reduce((a,p)=>a+p[1],0)/poly.length;
 m.extrude(poly.map(([x,y])=>[x,y,.5]),10,"#88917c");
 const soil=poly.map(([x,y])=>[cx+(x-cx)*.96,cy+(y-cy)*.92,11]);m.extrude(soil,2,"#6d7954");
 for(let x=Math.min(...poly.map(v=>v[0]))+5;x<Math.max(...poly.map(v=>v[0]));x+=11){
  for(let y=Math.min(...poly.map(v=>v[1]))+5;y<Math.max(...poly.map(v=>v[1]));y+=10){
   const xx=x+3*Math.sin(y),yy=y+2*Math.cos(x);if(!inPoly(xx,yy,poly))continue;
   const ht=19+3*Math.sin(x+y);m.tri([xx-3,yy,12],[xx+3,yy,12],[xx+2,yy,ht+2],"#718c59");
   m.ball(xx+1,yy,ht,3.3,2.3,3.7,["#b899d3","#e4b955","#e0ddbe"][index%3],5)
  }
 }
}
function populateDistrict(scene,m,kit){
 const {roof,tree,lamp,gate,house,skiff,litString,lightbox,skyline,shelves}=kit,plan=districtPlans[scene];
 const box=(...a)=>m.box(...a),beam=(...a)=>m.beam(...a),cyl=(...a)=>m.cyl(...a);
 if(scene==="eastWard"){
  const edge=plan.edge;
  for(let i=1;i<edge.length-1;i++){
   const [x,y]=edge[i],[u,v]=edge[i+1],len=Math.hypot(u-x,v-y);
   for(let k=0;k<len;k+=17){const f=k/len,xx=x+(u-x)*f,yy=y+(v-y)*f;
    if(Math.hypot(xx-1445,yy-256)<56)continue;
    const h=5+(i+k)%9;
    m.ball(xx,yy,1,12,7,h,k%3?"#72815d":"#939863",6);
    if(k%4===0)m.ball(xx+4,yy,h*.8,3,2,3,"#ccba83",6)
   }
  }
 }
 for(const [i,[width,path]] of plan.roads.entries()){
  roadRibbon(m,path,width+8,35,scene==="eastWard"?"#90947d":"#9f8e7f",.31+i*.08);
  roadRibbon(m,path,width,scene==="eastWard"?38:plan.ground,"#afaaa3",.35+i*.08)
 }
 function booth([x,y,w,d],i){
  const prior=m.material;m.material=35;
  const shade=scene==="market"?(i%2?"#874c69":"#684260"):(i%2?"#a66d4a":"#b98a56");
  box(x,y,0,w,d,18,"#634e43");box(x,y,17,w+3,d+4,3,"#b69572");
  for(const s of [-1,1]){box(x+s*(w/2-4),y+d*.42,1,3,3,50,"#765848");box(x+s*(w/2-4),y-d*.42,1,3,3,64,"#765848")}
  for(let j=0;j<5;j++){const l=x-w*.55+j*w*.22,r=l+w*.22;m.quad([l,y-d*.59,65],[r,y-d*.59,65],[r,y+d*.60,51],[l,y+d*.60,51],j%2?shade:"#c9a480")}
  for(let k=-1;k<=1;k++){
   const xx=x+k*w*.28;cyl(xx,y,20,12,8,7,"#926c44",10,1.18);
   for(let j=0;j<6;j++){const t=j*2.4;m.ball(xx+6*Math.cos(t),y+4*Math.sin(t),27,4,2.5,2.8,scene==="southWard"?(k===-1?"#abc4bb":"#c68361"):"#cfa368",6)}
  }
  const crop=scene==="southWard"?(i%2?[943,257,1021,288]:[408,247,480,280]):(i%2?[1208,557,1266,598]:[64,547,140,600]);
  artFront(m,"wardDesign",crop,x,y+d/2+.7,3,w-6,17);
  m.material=prior;
 }
 plan.booths.forEach(booth);
 if(scene==="southWard"){
  skyline(2);
  const old=m.material;m.material=35;
  // The frontier road continues across the backwater beyond the playable threshold.
  box(800,4,-50,139,596,50,"#77786c");
  box(800,-387,-52,1520,259,53,"#76806f");
  roadRibbon(m,[[800,310],[800,-250],[763,-420]],103,36,"#9b978a",1.1);
  for(const side of [-1,1])for(let j=0;j<14;j++){
   const x=800+side*62,y=278-j*40;cyl(x,y,0,4,3,14,"#8c8878",6);
   if(j<13)beam([x,y,10],[x,y-40,10],1.2,"#aea386");if(j%4===0)lamp(x,y,14,.52,"#8ce5c9")
  }
  // Build the arch around its clear opening, with a masonry soffit visible from the road.
  const front=345,back=294,at=(i,y)=>[800+65*Math.cos(i*Math.PI/12),y,62+42*Math.sin(i*Math.PI/12)];
  for(let i=0;i<12;i++){
   const a=at(i,front),b=at(i+1,front),u=at(i,back),v=at(i+1,back);
   const shade=["#a39a87","#a99e8b","#938a7b"][i%3];
   m.quad(a,b,[b[0],front,120],[a[0],front,120],shade);
   m.quad(u,v,b,a,"#615e53");m.quad(v,u,[u[0],back,120],[v[0],back,120],shade);
   beam(b,[800+(b[0]-800)*1.12,front+.3,62+(b[2]-62)*1.22],.52,"#5f5a52")
  }
  for(const sign of [-1,1]){
   const x=800+sign*89;box(x,319,0,48,52,120,"#948f7e");
   artFront(m,"wardDesign",sign<0?[633,103,699,240]:[879,103,944,240],x,front+.8,2,46,116);
   lamp(x,front+5,66,.69,"#7ce5c9")
  }
  box(800,319,117,226,66,8,"#686759");roof(800,319,124,247,88,25,"#365960","#bc9e6a",true);
  box(800,313,143,139,47,32,"#826f52");artFront(m,"wardDesign",[660,34,917,65],800,337,145,137,29);
  roof(800,313,174,169,67,28,"#395a64","#c6a062",true);
  m.material=old;house(408,348,190,132,2,"#dcac71",0);
  artFront(m,"wardDesign",[127,66,339,173],408,417,5,177,96);
  for(const s of [-1,1]){
   const x=800+s*175;box(x,296,-10,167,104,112,"#787975");
   artFront(m,"wardDesign",[528,113,602,210],x,349,2,130,99);roof(x,296,103,183,119,29,"#405565","#af9264",true);
   cyl(800+s*98,355,0,12,8,12,"#777c78",8);lamp(800+s*98,355,11,.91,"#86e9d2")
  }
  for(let i=0;i<6;i++){const x=1185+i*48,y=420-i*26;
   for(const sy of [-1,1]){box(x,y+sy*20,0,8,7,77,"#8d4641");cyl(x,y+sy*20,0,8,6,8,"#8d8a7d",6)}
   roof(x+19,y-12,76,72,64,19,"#405669","#b89960");if(i%2===0)lamp(x,y+19,48,.65)
  }
  // The crane and mooring bollards frame the water end of the freight road.
  for(const [x,y] of [[568,706],[1036,720]]){
   cyl(x,y,-11,10,8,57,"#766448",8);beam([x,y,43],[x-33,y-3,55],3,"#a78657");
   beam([x,y,23],[x-23,y-2,52],2,"#805f46");beam([x-32,y-3,54],[x-32,y-3,28],.9,"#bba073");
   m.ball(x-32,y-3,27,3,2,3,"#74807b",6)
  }
  for(const side of [-1,1]){for(let k=0;k<6;k++){const x=800+side*(164+55*k),y=700-k*4;box(x,y,0,9,8,24,"#79614a");if(k)beam([x-side*55,y+4,18],[x,y,18],1.5,"#776149")}}
  for(const [x,y,n] of [[350,712,8],[1240,720,11]]){
   for(let j=0;j<n;j++)box(x,y+j*4.4,.4,30,4,2,j%3?"#9e805d":"#b2936e");
   for(const side of [-1,1]){box(x+side*15,y+n*4.2,-45,4,4,58,"#786047");cyl(x+side*15,y+n*4.2,13,3,2.5,3,"#b99f74",7)}
  }
  skiff(277,745,126,true);skiff(1160,768,136,true);tree(284,419,0,.78,true);
 }else if(scene==="market"){
  skyline(2);
  for(const [x,y,w,d,h,c] of [[344,362,199,107,2,"#c49a6c"],[540,348,135,89,2,"#d5999c"],[989,295,225,145,2,"#e391bc"],[1259,374,179,119,2,"#ad8fae"],[1409,421,105,94,2,"#bea06e"]])house(x,y,w,d,h,c,1);
  for(const [x,y,w] of [[96,444,135],[43,599,139],[1561,467,131],[1564,645,133]]){
   house(x,y,w,83,2,"#cc9d78",1);
   artFront(m,"wardDesign",x<800?[145,466,350,608]:[1194,462,1435,613],x,y+43,4,w-8,87);
  }
  artFront(m,"wardDesign",[145,466,359,610],344,419,4,176,102);
  artFront(m,"wardDesign",[1131,472,1458,615],989,372,4,208,102);
  shelves(1262,452,104,48,false);buildFoxLantern(m,984,369,157);
  gate(781,324,138,81,"#ac8baa");gate(1060,755,79,53,"#8fb9ae");
  for(const [a,b] of [[[314,437,119],[975,411,135]],[[458,617,108],[1170,603,102]],[[241,706,118],[1269,688,118]]]){
   for(const s of [a,b])box(s[0],s[1],0,4,4,s[2],"#74515a");litString(a,b,26,10,["#ffd48f","#f5ac84","#df9ab9"])
  }
  for(const [x,y] of [[400,420],[1220,436],[1420,645],[170,616]])tree(x,y,0,.57,true);
  lightbox(1093,378,36,"九尾",2.4,false,"#ef97b9");
 }else{
  for(const [i,p] of plan.beds.entries())flowerBeds(m,p,i);
  house(377,303,178,90,2,"#c9b282",0);house(213,359,138,82,1,"#acb287",0);
  artFront(m,"wardDesign",[95,845,271,945],377,350,5,163,88);
  gate(1447,235,115,81,"#96bf9c");shelves(258,409,86,43,true);
  for(const [x,y] of [[328,403],[568,389],[1264,297]]){box(x,y,0,53,20,22,"#8c7050");cyl(x,y,23,21,11,4,"#bd9b61",12)}
  for(let i=0;i<38;i++){const a=i*2.39996,x=807+1080*Math.cos(a),y=495+680*Math.sin(a);
   m.ball(x,y,-48,235,151,93+(i%5)*24,["#58725c","#687c63","#778566"][i%3],9);
   for(let k=0;k<4;k++)pine(m,x+44*Math.sin(i+k*2),y+33*Math.cos(i*2+k),28+(i%3)*10,.67+(k%3)*.18)
  }
  for(const [x,y,w,d] of [[901,196,144,68],[1159,121,116,65],[589,205,96,48]]){
   house(x,y,w,d,1,"#c1b47f",0);pine(m,x+w*.7,y+4,1,.85)
  }
  for(const [x,y] of [[221,617],[501,725],[1038,718],[1288,487],[1535,405],[653,299],[1042,238]])tree(x,y,0,.57,false);
  for(const [x,y] of [[525,469],[966,561],[1227,385],[616,702]]){cyl(x,y,0,8,6,13,"#8a8a70",8);lamp(x,y,13,.58)}
 }
}
