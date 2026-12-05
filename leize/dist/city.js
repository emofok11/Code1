"use strict";
const people={
 officer:{name:"岑照",role:"管理局调查官",frame:0,line:"报案先说时间，再说看见了什么。传闻留在最后一栏。"},
 merchant:{name:"绛九",role:"九尾商街掌柜",frame:1,line:"旧东西有旧东西的价。你从雷泽带出来的货，我按品相当面结清。"},
 engineer:{name:"罗栓",role:"龙脉线检修长",frame:2,line:"列车进站有铃，泵站回流没铃。夜班的人要学会分辨这两种动静。"},
 doctor:{name:"青荇",role:"百草堂药师",frame:3,line:"药材入库要看三样：叶脉、气味、采下来的时辰。"},
 hydro:{name:"白泠",role:"南渠水文员",frame:4,line:"我每个整点描一次水线。潮尺会留下淤泥，电子表只留下数字。"},
 courier:{name:"小满",role:"末班信使",frame:5,line:"去站厅？走南桥快。我要送药的话，还得先拐去青师傅那儿。"}
};
const cityArt={street:picture("yunchuan.webp"),bureau:picture("bureau.webp"),market:picture("fox-market.webp"),station:picture("dragon-station.webp")};
const residentArt=picture("citizens.webp");
const residentPaintHeights=[190,192,198,181,187,175,181,198,190];
// Physical crown-to-sole heights in the same units as the 64-unit player.
const residentStature=[62,61,63,57,61,56,55,62,61];
const residentLifeArt=picture("resident-life.webp");
function residentHeight(s){return residentStature[(people[s.id]||s.local).frame]}
const stationWaitArt=picture("station-passengers.webp");
function residentBaseSheet(s){
 const file="actors/citizen-"+(people[s.id]||s.local).frame+".webp";
 return artRevisions[file]?picture(file):residentArt
}
function residentMotionSheet(s){
 const frame=(people[s.id]||s.local).frame;
 const row=s.local?.walkRow!=null?9+s.local.walkRow:frame;
 const file="actors/resident-"+row+".webp";
 return artRevisions[file]?picture(file):residentLifeArt
}
function residentPoseCell(s,frame){
 const height=residentPaintHeights[frame],seed=residentSeed(s);
 if(!s.moving&&s.local?.waitRow!=null&&stationWaitArt.naturalWidth&&!residentWork(s)){
  const step=Math.floor((time+s.local.waitPhase)*3)%16;
  return {image:stationWaitArt,src:[step%8*192,(s.local.waitRow*2+Math.floor(step/8))*256,192,256],height,foot:250}
 }
 const motion=residentMotionSheet(s);
 if(pictureReady(motion)){
  const working=!!residentWork(s)&&s.duty.elapsed>1.5&&s.duty.elapsed<5.5&&conversation?.who!==s.id;
  const cycle=s.moving?2:working?1:0,row=s.local?.walkRow!=null?9+s.local.walkRow:frame;
  const step=s.moving?Math.floor(s.walk||0)%8:Math.floor(time*(working?3.3:2.4)+(seed%13))%8;
  return {image:motion,src:[(cycle*8+step)*144,motion===residentLifeArt?row*192:0,144,192],height:144,foot:187.5}
 }
 const base=residentBaseSheet(s);
 const preview=displayPicture(base);
 if(preview!==base&&pictureReady(preview)){const scale=preview.naturalWidth/256;return {image:preview,src:[0,0,preview.naturalWidth,preview.naturalHeight],height:height*scale,foot:250*scale}}
 return {image:base,src:[base===residentArt?frame%3*256:0,base===residentArt?Math.floor(frame/3)*256:0,256,256],height,foot:250}
}
function moveResident(s,x,y){
 const dx=x-s.x,dy=(y-s.y)/.61,distance=Math.hypot(dx,dy);
 if(distance<.001)return;
 s.walk=((s.walk||0)+distance/5.5)%8;s.moving=true;
 s.heading=Math.atan2(dy,dx);if(Math.abs(dx)>.01)s.face=dx<0?-1:1;
 s.x=x;s.y=y
}
const citySpot=(id,title,x,y,kind="fixture",dest="")=>({id,title,x,y,kind,dest});
const resident=(id,x,y)=>citySpot(id,people[id].name,x,y,"npc");
const marketEntry={x:1191,front:419,back:339,steps:449,width:62,threshold:388};
const marketTreads=[10.1,9,8,5.9,3.8,1.7];
function marketFloorHeight(x,y){
 const side=Math.abs(x-marketEntry.x);
 if(side>46||y<marketEntry.back-2||y>marketEntry.steps+3.2)return 0;
 if(y>=marketEntry.front-5.5&&y<=marketEntry.front+5.5&&side<=42)return 10.1;
 const step=Math.floor((marketEntry.steps+3.2-y)/6.4);
 if(step>=0&&step<5&&side<=(91-step*2)/2)return 1.7+step*2.1;
 return y<=marketEntry.front+2&&side<=marketEntry.width/2?9:0
}
const roomsCity={
 street:{name:"云川城",sub:"南渠广场",spawn:[800,741],
 spots:[citySpot("toBureau","神兽管理局",382,468,"door","bureau"),citySpot("toMarket","九尾商街",marketEntry.x,marketEntry.threshold,"door","market"),citySpot("toStation","龙脉线车站",1318,699,"door","station"),citySpot("toDen","洞府归阵",803,213,"den"),citySpot("gauge","南渠潮尺",368,577),resident("hydro",426,587),resident("courier",703,764)]},
 bureau:{name:"神兽管理局",sub:"接案大厅",spawn:[804,798],
 spots:[resident("officer",336,430),citySpot("table","灵脉沙盘",817,411),citySpot("archive","证物档案柜",1243,401),citySpot("bureauOut","返回南渠广场",800,839,"door","street")]},
 market:{name:"九尾商街",sub:"百草与旧物铺",spawn:[800,797],
 spots:[resident("doctor",354,489),resident("merchant",987,432),citySpot("repairBench","旧物修理台",1262,507),citySpot("marketOut","返回南渠广场",801,842,"door","street")]},
 station:{name:"龙脉线车站",sub:"雷泽支线 · 一号站台",spawn:[555,446],
 spots:[resident("engineer",249,467),citySpot("dispatch","调度台",191,468),citySpot("board","山海支线 · 上车",810,382),citySpot("stationOut","返回南渠广场",490,518,"door","street")]}
};
// Residents follow the footpaths between workplaces and stay put while approached.
const locals=[
 {area:"street",id:"porter",name:"送药脚夫",frame:2,walkRow:1,route:[[536,621],[560,559],[634,510],[750,481],[960,490],[1140,516]],line:"青荇的冷箱有一根白棉绳；打双结的是赶末班的急药。绳结错了，站务就会把它放进普通货厢。"},
 {area:"street",id:"clerk",name:"抄表员",frame:4,walkRow:2,route:[[975,660],[908,677],[796,687],[695,676],[621,667]],line:"水文员守的是潮，抄表员记的是电。要把两本账按同一分钟摊开，得去管理局的沙盘。"},
 {area:"station",id:"commuter",name:"候车乘客",frame:1,walkRow:3,waitRow:0,waitPhase:.35,route:[[610,451],[663,433],[746,407],[787,397]],line:"我在北线修水泵，天天赶末班。公告一换，我就得重新给家里报到站的时辰。"},
 {area:"station",id:"nightFitter",name:"换班钳工",frame:2,walkRow:1,waitRow:1,waitPhase:2.4,route:[[686,406],[722,410],[770,428],[839,444],[881,464]],line:"听见两短一长的铃声再往黄线前走。那是检修班把轨上的接地符收干净了。"},
 {area:"station",id:"waybillRunner",name:"送单学徒",frame:5,walkRow:0,waitRow:2,waitPhase:4.1,route:[[884,473],[839,462],[780,459],[700,477],[622,479]],line:"急件送往雷泽，只认当班调度的朱印。我在这儿等罗师傅签最后一联。"}
];
for(const l of locals){
 const s=citySpot(l.id,l.name,...l.route[0],"local");Object.assign(s,{local:l,index:1,pause:l.waitRow!=null?2.4+l.waitPhase:1,face:1});roomsCity[l.area].spots.push(s)
}
const locationIndex={};for(const [area,room] of Object.entries(roomsCity))for(const spot of room.spots)locationIndex[spot.id]={area,spot};
const raidHints={raidTrace:"荒废机造坊 · 配电台",raidGarden:"百草药圃 · 药材容器",raidWorks:"荒废机造坊 · 检修箱",raidLift:"荒废机造坊 · 东侧货梯"};
let city=null;
function enterCity(area="street",from=""){
 const room=roomsCity[area];if(!room||run)return;if(!licensed()&&!["hill","village","cottage"].includes(area)){notify("持青岚山门的筑基通行灯方可入关");return}saved.origin.settlement=area;
 const atHomeDoor=city&&((area==="cottage"&&from==="village")||(area==="village"&&from==="cottage"));
 const held=atHomeDoor?[...keys].filter(k=>["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k)):[];
 const previous=atHomeDoor?city.p:null;
 closePanel();
 const via=from==="den"&&area==="street"?locationIndex.toDen.spot:from&&room.spots.find(s=>s.kind==="door"&&s.dest===from);
 const spawn=via&&area!=="station"?[via.x,via.y+(via.kind==="den"?48:0)]:room.spawn;
 city={area,p:{x:spawn[0],y:spawn[1],walk:previous?.walk||0,heading:previous?.heading??1.40,face:previous?.face||1,moving:false},goal:null,contact:"",hint:"",refresh:0};
 city.threshold=via?.id||room.spots.find(s=>dist(city.p,s)<23)?.id||"";setMode("city");for(const k of held)keys.add(k);refreshCityHud(true);save();
}
function atCounter(id){const v=locationIndex[id];return !!(mode==="city"&&v?.area===city.area&&dist(city.p,v.spot)<(v.spot.reach??78)&&clearLine(city.p,v.spot))}
function nearestCitizen(){return roomsCity[city.area].spots.filter(s=>atCounter(s.id)).sort((a,b)=>dist(city.p,a)-dist(city.p,b))[0]}
function flagFor(person){
 const qs=Object.keys(contracts).filter(id=>contracts[id].giver===person);
 if(qs.some(ready))return "可交付";if(qs.some(obtainable))return "可接取";if(qs.some(id=>stage(id)==="active"))return "进行中";
 const id=activeQuest();return id&&stage(id)==="active"&&targetFor(id)===person?"线索":""
}
function guideTo(id){
 if(mode!=="city")return;
 const fieldGuides={raidTrace:"southWild",raidWorks:"southWild",raidLift:"southWild",raidGarden:"eastWild"};const target=locationIndex[id]||locationIndex[fieldGuides[id]]||locationIndex.board;
 closePanel();city.hint=target.spot.id;
 if(planCityWalk(target))notify("正在寻路 · "+target.spot.title+"　WASD 可中止");
 refreshCityHud(true)
}
function planCityWalk(target){
 const area=city.area,room=roomsCity[area],p=city.p,through=target.area!==area;
 const spot=through?nextCityDoor(area,target.area):target.spot;
 city.goal=null;
 if(!spot){notify("当前区域没有已开放的通路");return false}
 let end={x:spot.x,y:spot.y},path;
 const road=through&&postStops[spot.id]?postRoads.street:null;
 if(road){
  if(!licensed()){notify("东岭关需筑基通行灯");return false}
  const origin=area==="hill"?valleyOrigins.hill:road.origin,dir=area==="hill"?1:-1;
  const stations=road.line.filter(q=>(q[0]-road.seam)*dir<35);
  if(dir<0)stations.reverse();
  const points=stations.map(([x,y])=>({x:x-origin[0],y:y-origin[1]}));
  let best=0;for(let i=1;i<points.length;i++)if(dist(p,points[i])<dist(p,points[best]))best=i;
  const head=routeTo(p,points[best],room);if(head.length)path=[...head,...points.slice(best+1)];
 }else{
  if(through&&valleyLinks[spot.id])end.y+=area==="hill"?9:-9;
  if(!through&&spot.id==="reedRoad")end.x-=28;
  if(!through&&valleyLinks[spot.id]&&spot.id!=="reedRoad")end.y+=area==="hill"?-18:18;
  path=walkingRoad(area,p,end)||routeTo(p,end,room);
  if(!path.length&&!through){
   for(let i=0;i<12&&!path.length;i++){
    const angle=i*Math.PI/6,q={x:end.x+Math.cos(angle)*32,y:end.y+Math.sin(angle)*23};
    if(clearLine(q,spot,room))path=routeTo(p,q,room)
   }
  }
 }
 if(!path?.length){notify("暂时找不到可行走的道路 · "+spot.title);return false}
 city.goal={path,endNode:spot,target:target.spot.id,through};return true
}
function advanceCityWalk(dt){
 const g=city.goal,p=city.p;if(!g||dt<=0)return;
 if(!g.through&&atCounter(g.endNode.id)&&dist(p,g.endNode)<Math.min(40,g.endNode.reach??78)){
  city.goal=null;notify("已抵达"+g.endNode.title+" · 按 F 交互");return
 }
 const dest=g.path[0];
 if(!dest){city.goal=null;
  if(g.through&&g.endNode.kind==="door"&&atCounter(g.endNode.id)&&!postStops[g.endNode.id]&&!valleyLinks[g.endNode.id])interactCity(g.endNode);
  else if(!g.through&&!atCounter(g.endNode.id)&&g.endNode.kind==="npc")planCityWalk(locationIndex[g.target]);
  else notify(atCounter(g.endNode.id)?"已抵达"+g.endNode.title+" · 按 F 交互":"已到路口 · "+g.endNode.title);
  return
 }
 const dx=dest.x-p.x,dy=dest.y-p.y,t=Math.min(1,dt/Math.max(.00001,Math.hypot(dx/213,dy/175)));
 const before={x:p.x,y:p.y};move(p,dx*t,dy*t);
 if(dist(dest,p)<1)g.path.shift();
 p.moving=dist(p,before)>.01;if(p.moving){p.walk+=dt*13;if(Math.abs(dx)>.5)p.face=Math.sign(dx)}
 else if(Math.hypot(dx*t,dy*t)>.1){city.goal=null;notify("道路受阻 · 请重新选择目标")}
}
function cityGuideMark(){
 const target=locationIndex[city.hint];
 if(!target)return "";
 return target.area===city.area?target.spot.id:nextCityDoor(city.area,target.area)?.id
}
function cityTick(dt){
 const p=city.p,{dx,dy}=impulse();
 p.moving=false;const len=Math.hypot(dx,dy);
 if(len){city.goal=null;const old={x:p.x,y:p.y};move(p,dx/len*213*dt,dy/len*175*dt);p.moving=dist(old,p)>.04;if(p.moving){p.walk+=dt*13;if(Math.abs(dx)>.1)p.face=dx>0?1:-1}}
 else advanceCityWalk(dt);
 const target=city.goal?.target;
 if(continueValley(city.area,city)){if(!run&&target)planCityWalk(locationIndex[target]);return}autoThreshold();if(mode!=="city"||modal.open)return;advanceResidents(dt);if((city.refresh-=dt)<=0)refreshCityHud()
}
function refreshCityHud(force=false){
 if(!city||mode!=="city")return;city.refresh=.20;
 const room=roomsCity[city.area],near=nearestCitizen(),id=activeQuest(),q=contracts[id];
 $("#cityName").textContent=room.name;$("#district").textContent=room.sub;
 if(city.area==="hill"){
  const x=city.p.x-600,y=city.p.y-360,place=x< -95?"北原驿道":x>1080?"南渠驿道":x>650?"松风桥道":x>555&&y<135?"东岭关车驿":Math.hypot(x-358,(y-260)*1.4)<103?"青石坊":"";
  if(place){$("#cityName").textContent=place;$("#district").textContent=x< -95?"西往风哨 · 东回山门":x>555?"东往云川 · 西回青岚":"北上听潮院 · 南下雾溪村"}
 }
 $("#cityQuestState").textContent=q?(storyLines[q.line].split(" · ")[0]+" · "+(ready(id)?"待交付":stage(id)==="active"?"进行中":"待接取")):"委托追踪";
 $("#cityTask").textContent=q?q.title:"云川案卷已结";
 $("#cityHint").textContent=q?questHint(id):"可自由探索、交易与出城";
 observeCityProgress(id,$("#cityHint").textContent);updateSecondaryQuest(id);$("#cityNear").textContent=near?.kind==="den"?(saved.estate.owned?"按 F 进入洞府":"按 F 查验洞籍"):near?"F · "+near.title:"WASD 移动 · 左键挥刀 · F 交互";$("#cityUse").disabled=!near;
 if(force)$("#footercenter").textContent=licensed()?"云川城 · 城市通行证已连接":"寒溪河谷 · "+realm().name+" · 历练 "+discipleLevel()+" 级"
}
function drawCitizen(s){
 if(!pictureReady(displayPicture(residentBaseSheet(s))))return;
 const cell=residentPoseCell(s,(people[s.id]||s.local).frame),scale=residentHeight(s)/cell.height,w=cell.src[2];
 ellipse(s.x,s.y,14,4,"#10242788",true);ctx.save();ctx.translate(s.x,s.y);ctx.scale(s.face||1,1);
 ctx.drawImage(cell.image,...cell.src,-w*scale/2,-cell.foot*scale,w*scale,cell.src[3]*scale);ctx.restore()
}
function drawCity(){
 const room=roomsCity[city.area],p=city.p,near=nearestCitizen(),q=activeQuest(),target=cityGuideMark()||(q?targetFor(q):"");
 const actors=[...room.spots.filter(s=>s.kind==="npc"||s.local),{...p,hero:true}].sort((a,b)=>a.y-b.y);
 if(!spatial3D)for(const actor of actors){ctx.save();
  if(actor.hero){if(!conversation)ring(p,"#a5e8d2",13);drawHero(p,64)}else drawCitizen(actor);ctx.restore()}
 if(conversation||panelName==="prologue")return;
 for(const spot of room.spots){
  const npc=spot.kind==="npc",focused=near?.id===spot.id,flag=npc?flagFor(spot.id):"",targeted=spot.id===target||spot.id===city.goal?.endNode?.id;
  const col=flag||targeted?"#ffd18e":npc?"#d9eedc":"#a5e1e4";
  if(!npc&&!spot.local){ring(spot,col,focused?18:11)}
  if(npc||spot.kind==="door"||spot.kind==="den"||focused||targeted||city.area!=="street"||spot.id==="gauge"){
   label(spot.x,spot.furniture?spot.furniture.y-spot.furniture.h-7:spot.y-(npc?66:18),spot.kind==="den"&&focused?(saved.estate.owned?"按 F 进入洞府":"按 F 查验洞籍"):(flag?flag+" · ":"")+residentCaption(spot,spot.title),col)
  }
 }
 if(city.goal){const dest=city.goal.endNode||city.goal.path?.at(-1)||city.goal;ellipse(dest.x,dest.y,15,6,"#ffe1a0")}
}
const postStops={
 cityPass:{origin:"东岭关",mid:"松风岭",end:"南渠车驿",view:"hill",line:"车把式把山门灯悬到车前。驿道先盘上松风岭，再沿南渠下行，远处的城楼便是云川。"},
 valleyPass:{origin:"南渠车驿",mid:"松风岭",end:"东岭关",view:"village",line:"回程车沿南渠溯流而上。翻过松风岭便到东岭关，从青石坊走下坡路，就是雾溪村。"}
};
function postPanel(spot){
 const route=postStops[spot.id];
 openPanel("postStop","东岭驿道 / "+route.origin,"<h2>"+route.origin+"车班</h2><p>"+route.line+'</p><ol class="post-stops"><li>'+route.origin+'</li><li>'+route.mid+'</li><li>'+route.end+'</li></ol><p>持灯可沿车辙步行往返，驿车也免费载客</p>'+btn("postBoard:"+spot.id,"登车前往"+route.end)+btn("close","留在此处"))
}
function boardPost(id){
 if(!postStops[id]||panelName!=="postStop"||!licensed()||!atCounter(id))return;
 const spot=locationIndex[id].spot,route=postStops[id],from=city.area,hint=city.hint;
 openPanel("postRide","东岭驿道 / 行车中",'<div class="post-window"><img alt="" src="'+artSource(cityArt[route.view].dataset.asset)+'"></div><h2>'+route.origin+' → '+route.end+'</h2><ol class="post-stops"><li aria-current="step">'+route.origin+'</li><li>'+route.mid+'</li><li>'+route.end+'</li></ol><p role="status">车轮驶上驿道。</p>'+btn("postArrive","略过车程"));
 const owner=city,started=performance.now(),nodes=Array.from(panel.querySelectorAll(".post-stops li"));
 function arrive(){
  if(city!==owner||panelName!=="postRide")return;
  enterCity(spot.dest,from);if(hint&&hint!==id)guideTo(hint);else notify("已到"+route.end+" · 在车驿按 F 可乘回程车")
 }
 city.arrivePost=arrive;
 function travel(now){
  if(city!==owner||panelName!=="postRide"||!modal.open)return;
  const t=now-started,stage=t<900?0:t<2600?1:2;
  if(!nodes[stage].hasAttribute("aria-current")){
   for(const node of nodes)node.removeAttribute("aria-current");nodes[stage].setAttribute("aria-current","step");
   panel.querySelector('[role="status"]').textContent=stage===1?"松风岭到了，车轮压过山脊的石道。":"车夫收紧缰绳，前面就是"+route.end+"。"
  }
  if(t>=3900)arrive();else requestAnimationFrame(travel)
 }
 requestAnimationFrame(travel)
}
function interactCity(s){
 if(!s||!atCounter(s.id))return;if(valleyLinks[s.id]){notify("沿"+s.title+"继续步行");return}city.goal=null;city.contact=s.id;
 if(s.id==="riverBazaar"){notify("北上石阶通听潮院，东沿车辙到东岭关，南下青石坡回雾溪村。");return}
 if(s.id==="ridgeTrail"){notify(licensed()?"沿白石里桩往西北走，到鱼旗下便是北原。":"界碑外风雪渐重，须筑基持灯出关。");return}
 if(s.id==="postLedger"||s.id==="bazaarSeal"){const flag=s.id==="postLedger"?"roadGauge":"roadSeal";if(flag==="roadSeal"&&stage("roadManifest")==="active"&&!saved.story.log.roadManifest.flags.roadGauge){notify("摊主把货簿留在手边：先去松风桥抄清水线，再回来对印。");return}const changed=recordFact(flag);worldAudio.foley("cloth");notify(changed?(flag==="roadGauge"?"从桥头抄下水线，去青石坊核对货印。":"摊主按下鱼纹货印，回山门找迟砚复命。"):(flag==="roadGauge"?"桥脚水位平稳，路标指东去南渠。":"摊主翻开货簿，咸鱼与干药分筐放在棚下。"));return}
 if(s.id==="villagePool"){openFishing(s.id);return}
 if(s.id==="cottageChest"){openCottageChest();return}
 if(s.id==="rootStone"){riverFixture();return}if(s.id==="cityPass"&&!licensed()){notify("完成山门课业，筑基后可过东岭关");return}
 if(postStops[s.id]){postPanel(s);return}
 if(s.kind==="door"){
  const old=city.area,hint=city.hint;enterCity(s.dest,old);
  if(hint&&hint!==s.id)guideTo(hint);return
 }
 city.hint="";
 if(s.kind==="field"){roadStart(s);return}
 if(s.kind==="den"){enterDen(city.area);return}
 if(s.local){showDialogue(s.id);return}
 if(s.kind==="npc"){
  recordFact("talk-"+s.id);
  if(s.id==="engineer"&&stage("letter2")==="active"&&saved.story.log.letter2.flags.roster)recordFact("postmark");
  showDialogue(s.id);return
 }
 fixture(s.id)
}
function talkLine(id){
 if(id==="engineer"&&stage("letter2")==="active"&&saved.story.log.letter2.flags.postmark)return "轮值第七组，老号码还在。戳盖在骑缝上，哪天换了信封都认得出来。";
 if(id==="engineer"&&stage("tide1")==="active")return "二十一时十七分断的牵引电。那会儿我就在闸旁，手表刚和调度台对过。";
 if(id==="merchant"&&stage("tide3")==="active")return "借电单是我的字。那年救护车的冷箱快化了，我让他们借一夜冷链电。底单右下的复位栏，到今天还是空的。";
 if(id==="hydro"&&stage("tide3")==="active")return "这不是上游泄洪的长峰。水先退半寸，再顶回三寸，是回流泵在吃自己的尾水。";
 if(id==="hydro"&&stage("letter1")==="active")return "守潮人是夜班七个人共用的名字。泵房虽然拆了，轮值簿还在局里的沙盘终端。";
 if(saved.story.order&&id==="engineer")return orderText();
 return people[id].line
}

function orderText(){return saved.story.order==="medical"?"夜班客运停开，医疗冷链优先。雷泽作业车照常发车。":saved.story.order==="stagger"?"末班慢行，泵站错峰送电。雷泽支线恢复调度余量。":"夜班列车待命，回流泵参数等待复核。"}
function fixture(id,msg=""){
 if(!atCounter(id))return;const q=saved.story.log,spot=locationIndex[id].spot;city.contact=id;
 let content="";
 if(id==="gauge"){
  recordFact("gauge");content="<p>潮尺第七格压着一道新泥线。记录纸上，两次浪峰隔了一分钟。白泠在末尾标注了水位回落的时刻：21:18。</p>"
 }else if(id==="table"){
  if(stage("letter2")==="active")recordFact("roster");
  content="<p>旧轮值簿 · 南泵房，第七组。七枚签章围着同一张交接图。</p>";
  if(stage("tide3")==="active"&&!q.tide3.flags.audit){
   const unlocked=q.tide3.flags["talk-merchant"]&&q.tide3.flags["talk-hydro"];
   content+='<h3>事故复核</h3><p>'+(unlocked?"负载已断，回水仍上冲。底单的复位栏空着。你会检修哪条支路？":"尚缺证词。分别找绛九核账、向白泠核对峰形。")+'</p>'+btn("audit:rain","上游雨洪",!unlocked)+btn("audit:return","冷链临时旁路",!unlocked)
  }else if(q.tide3?.flags.audit)content+="<p>复核结论已存档：检修旁路未复位，夜班牵引与回水形成闭环。</p>"
 }else if(id==="archive"){
  content='<p>本地案卷按签收状态归档。接案、领赏请与调查官本人交接。</p>'+btn("journal:tide","翻阅案卷")
 }else if(id==="repairBench"){
  content='<p>台上备有替换线圈。剑匣破损 '+saved.wear+'/3。以 18 灵铢更换绕组，恢复全部耐久。</p>'+btn("cityRepair","委托修复 · 18 铢",saved.wear<=0||saved.coins<18)
 }else if(id==="board"){
  content=stationTickets()
 }else if(id==="dispatch"){
  content='<p>'+orderText()+'</p>';
  if(stage("tide4")==="active"&&!saved.story.order)content+='<h3>签发七日临时调令</h3><p>签发后将载入本存档。错峰方案缩短货梯撤离半秒；夜停客运方案让百草堂每份补给减收六铢。</p>'+btn("order:stagger","签发 · 错峰慢行")+btn("order:medical","签发 · 冷链优先")
 }
 openPanel("fixture","云川城 / "+roomsCity[city.area].name,"<h2>"+spot.title+"</h2>"+content+(msg?'<p class="dialognote">'+msg+'</p>':"")+'<div class="modalactions">'+btn("close","离开")+'</div>');refreshCityHud(true)
}
function service(kind,msg=""){
 const id=kind==="trade"?"merchant":"doctor";if(!atCounter(id))return;
 let rows="",price=saved.story.order==="medical"?12:18;
 if(kind==="trade"){rows=owned(saved).map(k=>row(items[k].art,names[k]+" ×"+saved[k],itemDesc(k),btn("citySell:"+k,"售一份"))).join("")||"<p>目前仓中没有可寄售的货物。</p>";rows+=row("crystal","雷灵晶","每枚 24 铢。",btn("cityBuy","买入",saved.coins<24))}
 if(kind==="trade"){rows=upgradeRow(2,"buyPack")+rows;if(saved.charm)rows+=row("seal","避雷护符 · "+saved.charm+" 枚","带上库存中的一枚护符出战。",btn("carryCharm",saved.carryCharm?"取消随身佩戴":"下次出战佩戴"))}
 else rows=row("pill","出战药包 · 回春丹 ×2","交给来往车班，计入洞府药库。",btn("cityMed","配领 · "+price+" 铢",saved.coins<price));
 openPanel("service","九尾商街 / "+people[id].role,"<h2>"+(kind==="trade"?"九尾货栈":"百草堂")+"</h2><p>现有灵铢 "+saved.coins+"</p>"+rows+(msg?'<p class="dialognote">'+msg+'</p>':"")+btn("talk:"+id,"返回交谈"))
}
function cityChart(){
 const landmarks=["toDen","toBureau","toMarket","toStation","squareToSouth","valleyPass"];
 const position=s=>[(s.x-120)/14,(s.y+5)/10];
 const pins=landmarks.map(id=>{
  const spot=locationIndex[id].spot,[x,y]=position(spot);
  return '<button class="chart-pin" data-act="guide:'+id+'" style="left:'+x+'%;top:'+y+'%">'+spot.title+'</button>'
 }).join("");
 const [x,y]=position(city.p);
 return '<div class="canal-chart"><canvas id="canalPlan" width="840" height="440" aria-hidden="true"></canvas>'+pins+'<i class="you-dot" role="img" aria-label="当前位置" style="left:'+x+'%;top:'+y+'%"></i></div><p class="chart-key"><i></i>你在这里　·　点击地标标记方向，WASD 前往</p>'
}
function paintCityChart(room){
 const canvas=document.getElementById("canalPlan");if(!canvas)return;
 const g=canvas.getContext("2d"),x=v=>(v-120)*.6,y=v=>(v+5)*.44;
 function shape(path,fill,stroke){
  g.beginPath();path.forEach(([a,b],i)=>i?g.lineTo(x(a),y(b)):g.moveTo(x(a),y(b)));g.closePath();
  g.fillStyle=fill;g.fill();g.lineWidth=2;g.strokeStyle=stroke;g.stroke()
 }
 g.fillStyle="#162d3e";g.fillRect(0,0,840,440);
 for(let i=0;i<260;i++){
  const a=(i*97.3)%840,b=(i*57.9)%440;
  g.strokeStyle=i%3?"#244251":"#294959";g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+5,b-2,a+14,b);g.stroke()
 }
 shape(room.edge,"#52615e","#b4aaa0");for(const p of room.blocks)shape(p,"#344d49","#8b9c81");
 g.strokeStyle="#cead77";g.lineWidth=2;g.setLineDash([4,5]);g.beginPath();g.moveTo(x(800),y(848));g.lineTo(x(835),y(607));g.lineTo(x(805),y(174));g.stroke();g.setLineDash([]);
 loadPicture(worldImages.concept);const im=displayPicture(worldImages.concept);if(!im.naturalWidth)return;
 const stamps=[[14,806,159,95,65],[0,380,444,100,62],[1,1190,444,88,53],[1,1250,698,78,47],[4,714,564,43,31],[4,1068,613,37,28]];
 const scale=im.naturalWidth/2048;
 for(const [i,a,b,w,h] of stamps)g.drawImage(im,((i%4)*512+2)*scale,(Math.floor(i/4)*512+2)*scale,508*scale,508*scale,x(a)-w/2,y(b)-h,w,h)
}
function cityDirectory(){if(["village","hill","cottage"].includes(city.area)){openAtlas("valley");return}
 const room=roomsCity[city.area],square=city.area==="street";
 if(districtPlans[city.area]){
  const stops=room.spots.filter(s=>!s.local).map(s=>({...s,action:"guide:"+s.id}));
  openPanel("directory","云川道路图 / "+room.name,"<h2>"+room.name+"</h2><p>"+room.sub+"</p>"+districtRouteMap(cityArt[city.area],city.p,stops)+btn("close","收起道路图"));return
 }
 const entries=square?["valleyPass","officer","merchant","engineer","doctor","hydro","courier","gauge","southWild","eastWild","board","southToTea"]:room.spots.map(s=>s.id);
 const places=entries.filter(id=>locationIndex[id]).map(id=>{const v=locationIndex[id],who=people[id];return '<button data-act="guide:'+id+'"><b>'+v.spot.title+'</b><small>'+roomsCity[v.area].name+' · '+(who?.role||"设施")+'</small></button>'}).join("");
 const routes='<div class="street-route"><button data-act="guide:gauge">南渠广场</button><i>⇄</i><button data-act="guide:southToTea">南关渡市 · 茶寮</button><i>⇄</i><button data-act="guide:herbPorter">东堤药街</button></div>';
 openPanel("directory","CITY GUIDE / 城区导览",'<h2>'+room.name+'导览</h2>'+(square?cityChart():"")+routes+'<p>南关通往雷泽，东堤石拱通往药圃。</p><div class="directory">'+places+'</div>');
 if(square)paintCityChart(room)
}
function cityAction(a){
 const [op,id]=a.split(":");
 if(op==="postBoard"){boardPost(id);return true}
 if(op==="postArrive"){if(panelName==="postRide")city?.arrivePost?.();return true}
 if(op==="city"&&!run){
  if(["hill","village","cottage"].includes(mode==="city"?city.area:saved.origin.settlement)&&mode!=="den"){
   if(mode!=="city")enterCity(saved.origin.settlement);guideTo("cityPass");return true
  }
  enterCity("street",mode==="den"?"den":"");return true}
 if(op==="journal"){journal(id||contracts[activeQuest()]?.line||"tide");return true}
 if(op==="track"&&stage(id)==="active"){saved.story.tracked=id;save();journal(contracts[id].line);return true}
 if(mode!=="city")return false;
 if(op==="cityTrackGuide"){const q=activeQuest();if(q)followQuest(q);else cityDirectory();return true}
 if(op==="guide"){guideTo(id);return true}if(op==="directory"){cityDirectory();return true}
 if(op==="cityUse"){interactCity(nearestCitizen());return true}
 if(op==="accept"){acceptQuest(id);return true}if(op==="deliver"){deliverQuest(id);return true}
 if(op==="talk"&&people[id]){showDialogue(id);return true}
 if(op==="service"){service(id);return true}
 if(op==="audit"&&panelName==="fixture"&&atCounter("table")&&stage("tide3")==="active"){const f=saved.story.log.tide3.flags;if(f["talk-merchant"]&&f["talk-hydro"]){if(id==="return")recordFact("audit");fixture("table",id==="return"?"复核通过，可向岑照交卷。":"上游当夜没有降雨，重看借电单的复位栏。")}return true}
 if(op==="order"&&["stagger","medical"].includes(id)&&panelName==="fixture"&&atCounter("dispatch")&&stage("tide4")==="active"&&!saved.story.order){saved.story.order=id;recordFact("order");save();fixture("dispatch","调令已张贴至站厅。");return true}
 if(op==="ticket"||op==="special"){buyOrBoard(op,id);return true}
 if(op==="buyPack"&&id==="2"&&panelName==="service"&&atCounter("merchant")){if(obtainPack(2))service("trade","巡渠背囊已登记，下次出战配发二十格。");return true}
 if(op==="carryCharm"&&panelName==="service"&&atCounter("merchant")&&saved.charm){saved.carryCharm=!saved.carryCharm;save();service("trade");return true}
 if(op==="citySell"&&panelName==="service"&&atCounter("merchant")&&items[id]&&saved[id]>0){saved[id]--;saved.coins+=items[id].value;save();service("trade","已售出"+names[id]);return true}
 if(op==="cityBuy"&&panelName==="service"&&atCounter("merchant")&&saved.coins>=24){saved.coins-=24;saved.ore++;save();service("trade","雷灵晶已入库。");return true}
 if(op==="cityMed"&&panelName==="service"&&atCounter("doctor")){const price=saved.story.order==="medical"?12:18;if(saved.coins>=price){saved.coins-=price;saved.meds+=2;save();service("medicine","两枚回春丹已入库。")}return true}
 if(op==="cityRepair"&&panelName==="fixture"&&atCounter("repairBench")&&saved.wear>0&&saved.coins>=18){saved.coins-=18;saved.wear=0;save();fixture("repairBench","绕组已更换。");return true}
 return false
}

