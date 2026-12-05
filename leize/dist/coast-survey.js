"use strict";
const surveyFields={
 northRidge:{name:"北原风哨",home:"hill",atlas:"north",ground:"#c2cbd0",edge:[[258,779],[208,668],[322,526],[430,469],[464,354],[656,321],[786,224],[911,243],[972,328],[1142,332],[1332,258],[1440,303],[1353,463],[1186,519],[1018,514],[923,610],[732,649],[567,739],[402,795]],blocks:[districtRect(698,438,84,42),districtRect(1044,411,86,43)],
  paths:[[[335,712],[446,581],[536,497],[542,389],[717,351],[848,300]],[[536,497],[713,568],[911,509],[1075,469],[1198,424],[1313,338]]],
  beacons:[[542,389],[848,300],[1313,338]]},
 southShoal:{name:"南海潮汐岛链",home:"village",atlas:"sea",ground:"#c6b58c",edge:[[193,781],[169,702],[289,598],[457,589],[566,522],[638,508],[669,480],[753,469],[807,393],[926,353],[1030,368],[1144,301],[1297,267],[1411,317],[1438,387],[1317,440],[1181,415],[1066,479],[971,479],[897,564],[790,600],[695,574],[577,616],[506,690],[383,719],[307,795]],blocks:[districtRect(916,418,44,23)],
  paths:[[[263,732],[366,660],[468,648],[590,562],[719,531],[817,511],[877,443],[994,418],[1149,366],[1291,346]]],
  beacons:[[1291,346]]}
};
for(const [id,d] of Object.entries(surveyFields)){
 roomLayout[id]={edge:d.edge,blocks:d.blocks,walls:[]};roomNames[id]=d.name;roomArt[id]=picture(id==="northRidge"?"plate-ridge.webp":"plate-isles.webp");
}
connectOldStreet("hill",citySpot("ridgeTrail","西北雪线 · 步行至风哨",498,449,"field","northRidge"));
connectOldStreet("village",citySpot("tideBoat","复航渔船 · 南海",1108,530,"field","southShoal"));
storyLines.soundings="调查 · 雪水入海";
contracts.snowSound={line:"soundings",after:"tide1",title:"向南倒流的雪水",giver:"hydro",intro:"北原的融水应当晚两日到云川，潮尺却先响了。从青岚山门北行，按西坡、主哨、东崖的次序读出三座风标，带记录回来。",goals:[fact("windLog","顺读三座风标并携记录撤回","ridgeTrail")],reward:{coins:32,coil:1},xp:26,outro:"三座风标都朝海口偏了一拍。陆栖认得这个旧阀号，他的船可以下海了。"};
contracts.tideValve={line:"soundings",after:"snowSound",title:"一艘船的归航灯",giver:"boatman",intro:"北哨的鱼旗总算转了。去南海东滩扶正旧阀，我在登陆栈桥等。要是盐滩上的归航灯也亮了，你就能带货走近路。",goals:[fact("valveLog","校正南海潮阀并携记录返航","tideBoat")],reward:{coins:42,ore:2},xp:30,outro:"我爹架在滩涂的灯，二十年来头一回照着船尾。下次再下海，你认得回来的路了。"};
Object.assign(atlasRegions.world,{
 north:[31,22,"北原风哨","人界 · 北境","从青岚山门的北原驿道上山。西坡有检修箱，东崖风口有巡兽。三座鱼旗可读出融雪异常。","筑基通行","ridgeTrail"],
 sea:[68,85,"南海潮汐岛链","海域 · 表层","向白泠交付风标记录后，回雾溪村搭陆栖的渔船。栈桥可提前撤回，东滩旧阀能接通远岸归航灯。","风哨复航","tideBoat"]
});
function surveyRoom(id){
 const north=id==="northRidge",p=surveyFields[id],entry=p.paths[0][0];
 const sites=north?[landmark("ridgeMarker","雪线里桩 · 东行回山门",1388,323)]:[landmark("cityRoad","西埠渔船 · 返回雾溪",...entry)];
 p.beacons.forEach(([x,y],i)=>sites.push({...landmark(north?"windVane":"saltValve",north?["西坡鱼旗","主哨风标","东崖鱼旗"][i]:"东滩 · 旧潮阀",x,y),index:i}));
 const nodes=north?[createContainer("circuit",489,536,["coil"],"西坡检修箱"),createContainer("orebox",1169,422,["ore"],"东崖风化矿匣")]:
  [createContainer("supply",428,648,["saltfish"],"西埠卸货篮"),createContainer("plant",828,489,["herb"],"盐生药篓"),createContainer("circuit",1247,366,["coil","ore"],"沉阀检修匣")];
 if(!north)nodes[2].concealed=true;
 return {nodes,sites,mobs:north?[mob("hound",662,523),mob("rival",1150,452)]:[mob("hound",812,532),mob("rival",1194,367)]};
}
function surveySite(a){
 const r=run;
 if(a.type==="ridgeMarker"){notify("沿白石里桩向东步行，经青石坊回山门。");return true}
 if(a.type==="windVane"){
  const step=r.windStep||0;if(step===3){notify("三站记录齐全，沿东崖驿道步行回山门。");return true}
  if(a.index!==step){notify("沿融水方向采样，下一站是"+["西坡鱼旗","主哨风标","东崖鱼旗"][step]+"。");return true}
  r.windStep=step+1;notify(["西坡记录已封签，下一站是山脊主哨。","主哨回声慢了一拍，再读东崖。","三站记录齐全，沿东崖驿道步行回山门。"][step]);return true
 }
 if(a.type==="saltValve"){
  if(!r.valveLog){r.valveLog=true;r.rooms.southShoal.nodes[2].concealed=false;r.rooms.southShoal.sites.push(landmark("cityRoad","东岸归航灯 · 返回雾溪",1340,357))}
  notify("潮阀对准海口，检修匣露出水面。东岸归航灯可以撤离。");return true
 }
 return false;
}
function surveyMap(){
 const r=run,sites=r.rooms[r.room].sites;
 const stops=sites.map((s,i)=>({...s,action:"surveyWalk:"+i}));
 openPanel("surveyMap","山海勘测 / 现场路线","<h2>"+roomNames[r.room]+"</h2><p>"+(r.room==="northRidge"?"沿西坡、主哨、东崖采样，沿东崖驿道步行回山门。":r.valveLog?"东岸归航灯已接通，两处均可撤回。":"西埠可随时返航，东面的旧阀通往远岸。")+"</p>"+districtRouteMap(roomArt[r.room],r.p,stops)+'<div class="modalactions">'+btn("atlas:"+surveyFields[r.room].atlas,"九州舆图")+btn("close","返回行动")+"</div>")
}
function buildSurveyField(scene,m,{roof,gate,lamp,skiff}){
 const north=scene==="northRidge",spec=surveyFields[scene],original=m.material;
 m.material=35;
 for(const path of spec.paths)roadRibbon(m,path,north?45:48,35,north?"#a9b0ac":"#b59668",1);
 if(north){
  for(let i=0;i<30;i++){
   const a=i*2.39996,x=807+1140*Math.cos(a),y=491+700*Math.sin(a),h=85+(i%7)*32;
   m.cyl(x,y,-49,219,123,h,"#606e7c",6,.50);m.cyl(x,y,h-49,110,61,h*.75,"#c3d2d9",6,.07);
  }
  for(const trail of spec.paths)for(let i=1;i<trail.length;i++){
   const [ax,ay]=trail[i-1],[bx,by]=trail[i],dx=bx-ax,dy=by-ay,n=Math.ceil(Math.hypot(dx,dy)/24),angle=Math.atan2(dy/.61,dx);
   for(let j=0;j<n;j++){
    const x=ax+(j+.5)*dx/n,y=ay+(j+.5)*dy/n;
    m.box(x,y,1.1,8,23,1.6,j%3?"#a89e92":"#dddccb",angle);
    if(j%3===0){const ox=23*Math.sin(angle),oy=-14*Math.cos(angle);m.cyl(x+ox,y+oy,.2,2.3,1.5,17,"#726147",6);m.ball(x+ox,y+oy,18,2.8,2.2,1.2,"#cfb06b",6)}
   }
  }
  for(const [x,y] of [[422,468],[650,305],[779,221],[1010,319],[1268,261],[935,616],[528,744],[333,604]]){
   for(let j=0;j<5;j++){
    const xx=x+17*j-24,yy=y+9*Math.sin(j*2.2),ht=9+j%3*6;
    m.ball(xx,yy,-4,20+j*2,11+j,ht,"#748290",7);
    m.ball(xx,yy-1,ht*.59,17+j,9,ht*.39,"#e1e5e2",7);
   }
   pine(m,x-25,y-15,0,.60)
  }
  for(const [i,[x,y]] of spec.beacons.entries()){
   const yy=y-24;m.box(x,yy,0,74,32,7,"#858587");roof(x,yy,59,80,44,22,"#416174","#a68452");
   for(const dx of [-26,26])m.box(x+dx,yy,3,5,6,56,"#705a49");
   m.beam([x,yy,6],[x,yy,105],3,"#7b6247");m.ball(x+6,yy,104,19,4,6,"#b99556",8);
   m.tri([x-9,yy,104],[x-23,yy,113],[x-23,yy,98],"#bf9352");
   m.quad([x,yy,95],[x+28,yy+2,93],[x+46,yy+1,86],[x,yy,89],"#e1b655");lamp(x+31,yy,27,.62,"#87dbcb");
   if(i===1)artFront(m,"coastDesign",[726,137,849,185],x,yy+7,8,45,34)
  }
 }else{
  const path=spec.paths[0];
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.ceil(Math.hypot(dx,dy)/13),angle=Math.atan2(dy/.61,dx);
   for(let k=0;k<n;k++){
    const x=a[0]+dx*k/n,y=a[1]+dy*k/n;m.box(x,y,1,14,23,2,k%3?"#a58562":"#b3956d",angle);
    if(k%5===0){const ox=-Math.sin(angle)*20,oy=Math.cos(angle)*13;m.cyl(x+ox,y+oy,-12,3,2.5,33,"#755b46",7)}
   }
  }
  // The reeds follow the high-water mark, leaving the landing and bridge deck clear.
  for(let i=1;i<spec.edge.length-1;i++){
   const a=spec.edge[i],b=spec.edge[i+1],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/12);
   for(let k=0;k<n;k++){
    const x=a[0]+(b[0]-a[0])*k/n,y=a[1]+(b[1]-a[1])*k/n,s=2+Math.sin(x*.3);
    for(let j=0;j<4;j++){const xx=x+3.1*j,ht=7+4*Math.sin(y+j);m.tri([xx-s,y,0],[xx+s,y,0],[xx+3,y+1,ht],"#ac9959");m.ball(xx+3,y+1,ht,1.2,1,2.4,"#d6b56a",5)}
   }
  }
  for(const [x,y] of [[565,499],[876,600],[1168,283],[1376,480]]){
   m.ball(x,y,-32,48,26,30,"#95876d",7);m.ball(x+17,y-8,-19,25,15,18,"#a59b80",6)
  }
  skiff(222,772,93,true);roof(329,625,55,105,55,22,"#687779","#b69660");
  for(const dx of [-38,38])m.box(329+dx,625,0,6,7,56,"#806952");
  for(const [x,y] of [[407,747],[694,632],[1044,555],[1350,454],[985,316],[561,462]]){
   m.ball(x,y,-39,96,44,35,"#a29572",8);pine(m,x,y,-10,.62);
   for(let i=0;i<16;i++){const xx=x+35*Math.sin(i*2.4),yy=y+12*Math.cos(i);m.tri([xx-1.5,yy,-4],[xx+2,yy,-4],[xx+5,yy+1,9+i%7],"#b79956")}
  }
  const x=1291,y=318;m.cyl(x,y,0,58,30,12,"#9c9277",12);m.box(x,y,10,95,15,73,"#557c78");
  artFront(m,"coastDesign",[1386,503,1582,624],x,y+9,10,99,71);
  for(const s of [-1,1])lamp(x+s*51,y+4,18,.67,"#86dfcd")
 }
 for(const block of spec.blocks){const x=(block[0][0]+block[2][0])/2,y=(block[0][1]+block[2][1])/2;
  m.ball(x,y,-4,(block[2][0]-block[0][0])*.52,(block[2][1]-block[0][1])*.52,25,north?"#798994":"#8e8677",8)}
 m.material=original;
}

registerPostRoads();
// Ordinary roads have no fare. The crest survey is signed once through the quest log.
connectOldStreet("hill",citySpot("postLedger","松风桥 · 水位刻线",1570,479));
connectOldStreet("hill",citySpot("bazaarSeal","青石坊 · 鱼纹货簿",999,624));
storyLines.postSurvey="支线 · 山道行商";
contracts.roadManifest={line:"postSurvey",title:"鱼筐上的半枚印",giver:"hillmaster",intro:"昨日的鱼筐送到山门，封泥还好，底下却湿了。替我看看松风桥脚的水线，再到青石坊对认筐印。我好告诉下一班车，哪段路须把筐垫高。",goals:[fact("roadGauge","在东岭关外松风桥西头抄下水线","postLedger"),fact("roadSeal","在青石坊摊棚核对鱼纹货印","bazaarSeal")],reward:{coins:24,herb:2},xp:18,outro:"这半枚印是岑婆的。桥头溅水，垫高两寸就能保住一筐鱼。你把药草捎回去，省她再跑一趟。"};
