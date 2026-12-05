"use strict";
// The existing rank is a city cultivation license (筑基 / 金丹 / 元婴).
// Household progress predates that license and is versioned separately.
const roots={
 water:{name:"水灵根",effect:"灵力上限 +12"},
 wood:{name:"木灵根",effect:"服药额外恢复 6 气血"},
 metal:{name:"金灵根",effect:"近身斩击伤害 +3"}
};
function readOrigin(v,legacy){
 const migrated=!v&&legacy,phase=migrated?2:[0,1,2].includes(v?.phase)?v.phase:0;
 return {phase,xp:Math.min(9999,Math.max(0,Math.floor(Number(v?.xp)||0),migrated?240:0)),
  root:Object.hasOwn(roots,v?.root)?v.root:phase?"water":"",reedArt:v?.reedArt===true,
  bell:v?.bell===true||!!migrated,quiet:v?.quiet===true||!!migrated,mirror:v?.mirror===true||!!migrated,
  legacy:!!migrated||v?.legacy===true,settlement:["cottage","village","hill","street","station","market","eastWard","southWard","bureau","tea"].includes(v?.settlement)?v.settlement:migrated?"street":"village"}
}
const discipleLevel=()=>1+Math.floor(saved.origin.xp/30);
const licensed=()=>saved.origin.phase===2;
const canTemperGold=()=>licensed()&&discipleLevel()>=6&&saved.origin.quiet;
const canTemperSoul=()=>licensed()&&discipleLevel()>=9&&saved.origin.mirror;
const riverArt=picture("river-valley.webp");
const riverRect=(x,y,w,d)=>[[x-w/2,y-d/2],[x+w/2,y-d/2],[x+w/2,y+d/2],[x-w/2,y+d/2]];
const riverHouses={village:[[485,418,134,61],[721,368,152,69],[982,396,126,56]],hill:[[597,390,147,69],[858,301,232,100],[1115,377,133,64]]};
const riverEdge=[[223,725],[205,574],[337,464],[340,355],[570,279],[805,259],[1037,295],[1236,377],[1390,510],[1321,677],[1130,767],[955,761],[868,838],[679,844],[610,775],[396,774]];
const fishInlet=[[922,506],[956,468],[1034,447],[1192,445],[1283,468],[1232,508],[1110,538],[998,553],[942,538]];
Object.assign(people,{
 netkeeper:{name:"岑婆",role:"补网人",frame:6,line:"你爹留下的船还系在芦花渡。井水返咸，村里只剩这一张拖网。早潮刚退，去找点桐木吧，今晚还得靠它吃饭。"},
 boatman:{name:"陆栖",role:"芦花渡摆渡人",frame:7,line:"看这牙印，咬的是浮子。你到旧祠边上听听，那铃啊，总比水声慢半拍。"},
 hillmaster:{name:"迟砚",role:"青岚山门守灯人",frame:8,line:"先听潮水把话说完。等你能在退潮前把人带回来，我就把这盏灯交给你。"}
});
// The room uses the same surveyed footprint as the middle fishing house in the village.
const [homeX,homeY,homeWidth,homeDepth]=riverHouses.village[1];
const cottageFurnishings={
 bed:{x:homeX-45,y:homeY-20,w:48,d:22,h:13},
 chest:{x:homeX+40,y:homeY-22,w:38,d:16,h:21},
 table:{x:homeX-7,y:homeY-23,w:17,d:12,h:18}
};
const chest=cottageFurnishings.chest;
Object.assign(roomsCity,{
 cottage:{name:"渔家老屋",sub:"雾溪村 · 自家住处",spawn:[homeX-7,homeY+4],
  edge:riverRect(homeX,homeY,homeWidth-10,homeDepth-4),
  blocks:Object.values(cottageFurnishings).map(o=>riverRect(o.x,o.y,o.w+2,o.d+2)),
  spots:[Object.assign(citySpot("cottageChest","旧木箱 · 存取物资",chest.x,chest.y+chest.d/2+5),{reach:23,furniture:chest}),
   Object.assign(citySpot("cottageOut","出门 · 雾溪村",homeX,homeY+homeDepth/2-5,"door","village"),{reach:14})]},
 village:{name:"雾溪村",sub:"寒溪河谷 · 断粮的渔埠",spawn:[757,582],edge:[...riverEdge.slice(0,9),[1311,595],[1185,617],[1072,622],[1009,655],[1001,702],[1059,746],...riverEdge.slice(10)],blocks:[...riverHouses.village.map(r=>riverRect(...r)),fishInlet],
 spots:[citySpot("cottageDoor","渔家老屋",homeX,homeY+homeDepth/2+9,"door","cottage"),resident("netkeeper",700,504),resident("boatman",974,601),citySpot("reedRoad","芦花渡 · 去浅滩",1192,564,"field","reedbank"),citySpot("hillRoad","青石坡 · 上山",475,480,"door","hill")]},
 hill:{name:"青岚山门",sub:"寒溪河谷 · 听潮院",spawn:[817,479],edge:riverEdge,blocks:[...riverHouses.hill.map(r=>riverRect(...r)),riverRect(992,403,53,38)],
 spots:[resident("hillmaster",812,440),citySpot("rootStone","问脉石",998,511),citySpot("hillReturn","石桥 · 雾溪村",657,713,"door","village"),citySpot("cityPass","东岭关车驿 · 往云川",1193,445,"door","street")]}
});
roomsCity.street.spots.push(citySpot("valleyPass","南渠车驿 · 返回寒溪",625,754,"door","hill"));
for(const [area,room] of Object.entries(roomsCity))for(const spot of room.spots)locationIndex[spot.id]={area,spot};
Object.assign(lore,{floatwood:"磨圆的桐木被细绳勒出双槽，捏起来还有弹性。",saltfish:"鳞片沾着白盐霜，渔家用芦叶裹着过冬。",reedBook:"防水油纸上画着三笔芦叶，恰好落在挥刀的三个收势点。",rootPearl:"内核没有固定相位，与问脉石相触时才发出谐音。"});
contracts.tide1.level=4;contracts.tide3.requires=["rail1"];contracts.hunt2.level=6;
roomNames.reedbank="寒溪浅滩";roomArt.reedbank=picture("plate-reedbank.webp");cityArt.cottage=picture("plate-cottage.webp");cityArt.village=picture("plate-village.webp");cityArt.hill=picture("plate-hill.webp");
roomLayout.reedbank={edge:[[183,702],[240,582],[341,558],[395,448],[535,406],[594,307],[786,256],[925,328],[1160,322],[1278,385],[1425,484],[1304,622],[1080,687],[933,727],[769,807],[540,758],[348,803]],blocks:[riverRect(810,499,121,72)],walls:[]};
Object.assign(storyLines,{origins:"主线 · 河床的第七响",riverwork:"支线 · 渡口人家",pilgrim:"历练 · 山门课业"});
Object.assign(contracts,{
 net:{line:"origins",title:"明日还有一张网",giver:"netkeeper",intro:"岑婆把空锅倒扣在灶上，网摊开，边缘只剩两个绳眼。「你爹说沉网比空锅沉。西滩的旧筐里还有两块桐浮，替我把它们带回来。」从芦花渡出村，回老屋把桐浮存进木箱，再交给她。",goals:[goods("floatwood",2,"reedRoad")],reward:{coins:8},xp:20,outro:"岑婆把青鳞匣系在你腰间。「你爹跑水时用过它。有样东西无论如何要带回来，就先放进去。」藏契匣已解锁，在行囊中佩戴。"},
 fang:{line:"origins",after:"net",title:"咬穿浮子的东西",giver:"boatman",intro:"陆栖把一截带血的缆绳递给你。「以前它们只吃鱼。昨夜拴船的铜环一直鸣，它们就一直咬。」可以沿鱼篓驱兽，也可以去晒席旁的绞盘查出怪声。回来告诉他，该换的是网还是缆。",goals:[fact("riverhunt","击退溪兽，或在上游绞盘解除铜缆，再撤回","reedRoad")],reward:{meds:2},xp:25,outro:"你见到它背上的铜丝了。拿着渡口的见证去青石坡，迟砚认得这种旧线。"},
 broth:{line:"riverwork",after:"net",level:2,title:"最后一锅热汤",giver:"netkeeper",intro:"滩尾的人没等到赈济。捎一尾盐鳞鱼和一团青苔，热汤给人，青苔敷桨手的伤。",goals:[goods("saltfish",1,"reedRoad"),goods("moss",1,"reedRoad")],reward:{meds:3,coins:12},xp:20,outro:"这锅汤不记账。下回江上见了点灯的人，替我应一声。"},
 rootcall:{line:"origins",after:"fang",level:2,title:"借一盏山门灯",giver:"hillmaster",intro:"迟砚没有问你杀了几只兽。他递来一盏灯，火芯随着你的呼吸发颤。「上山那口气还欠着呢。把手放在院东的石心上，听见哪一下，就在哪一下呼气。」",goals:[fact("tested","在听潮院测定灵根","rootStone")],reward:{herb:2},xp:30,outro:"记下这一息。青岚门的听潮诀只教你收势回气，救急时比一道雷更有用。"},
 bridgeOath:{line:"pilgrim",after:"rootcall",requires:["broth"],level:4,title:"无人敲响的渡铃",giver:"hillmaster",intro:"摆渡人说，旧祠的铃在无风时响。去上游看看声音从哪里来，再带两束草药回山。村口欠下的那锅汤，也该先还清。",goals:[fact("bellprint","寻得旧祠的回声并活着带回","reedRoad"),goods("herb",2,"reedRoad")],reward:{coins:28,ore:1},xp:35,outro:"你记的是伤员上岸那一拍。今日筑基，凭此灯过东岭关。带原始记录去找云川的调查官。"}
});
function riverRoom(){
 const basket=(kind,title,x,y,fixed=[])=>{
  const ids=[...fixed,weightedItem({herb:4,moss:3,saltfish:3,floatwood:2})];
  if(Math.random()<.18)ids.push("reedBook");
  return {type:"container",kind,x,y,title,openSound:"leaves",slots:bundleRolls(ids),seen:0,elapsed:0,taken:false,opened:false}
 };
 return {nodes:[basket("supply","搁浅的补网筐",517,638,["floatwood","floatwood"]),basket("plant","旧舟鱼篓",856,660,["saltfish","moss"]),basket("plant","药婆的晒席",690,391,["herb","herb"])],
 mobs:[[832,610],[1002,416]].map(([x,y])=>({...mob("hound",x,y),hp:32,max:32})),
 sites:[landmark("ropeDrum","旧涵绞盘 · 听辨铜缆",722,417),landmark("signalReed","搁浅小舟 · 寻桨",927,636),landmark("cityRoad","摆渡灯 · 返回雾溪村",374,687),landmark("riverBell","断碑古祠",1188,401)]}
}
function riverCorpse(m){
 const loot=["saltfish"];if(Math.random()<.12)loot.push("reedBook");
 return {type:"container",kind:"beast",x:m.x,y:m.y,title:"溪兽遗物",slots:bundleRolls(loot),seen:0,elapsed:0,opened:false,taken:false}
}
function riverSettlement(r){
 const o=saved.origin;o.xp+=Math.min(22,(r.harvested&&Object.values(r.bag).some(q=>q>0)?8:0)+Math.min(2,r.kills)*5+(r.bossDown||r.foxDown?4:0));
 if(r.oarSaved)recordFact("returnOar",false);if(r.room==="reedbank"&&(r.kills||r.silenced))recordFact("riverhunt",false);
 if(r.bellprint){o.bell=true;recordFact("bellprint",false)}
 if(r.silentPower&&r.channelExit==="lift"){if(!o.quiet)r.newWitness="无声的货梯 · 金丹试印";o.quiet=true}
 if(r.readMirror&&r.foxDown){if(!o.mirror)r.newWitness="镜里迟来的回声 · 元婴试印";o.mirror=true}
}
function awardTraining(id,q){
 const o=saved.origin;o.xp+=q.xp||18;
 if(id==="net")q.perk="青鳞藏契匣配发";
 if(id==="rootcall"){o.phase=1;saved.practice.main="breath";if(!saved.practice.known.includes("breath"))saved.practice.known.push("breath")}
 if(id==="bridgeOath"){o.phase=2;document.querySelector('nav [data-act="city"]').lastChild.textContent="云川主城";saved.practice.main="scan";for(const k of ["scan","thunder"])if(!saved.practice.known.includes(k))saved.practice.known.push(k)}
}
function riverFixture(){
 const o=saved.origin,active=stage("rootcall")==="active";
 if(active&&!o.root)o.root=Object.keys(roots)[Math.floor(Math.random()*3)];
 if(active)recordFact("tested");save();
 const buttons=licensed()&&saved.rank>0&&saved.rootPearl?Object.entries(roots).filter(([k])=>k!==o.root).map(([k,v])=>btn("reroot:"+k,"改感"+v.name)).join(""):"";
 openPanel("rootStone","青岚 / 问脉石","<h2>问脉石</h2><p>"+(o.root?roots[o.root].name+" · "+roots[o.root].effect:"石面没有亮起。先与迟砚谈谈拜师的事。")+"</p><p>金丹以后可用一枚无相髓珠改换灵根。已学武学与修为保留。</p>"+buttons+btn("close","离开"))
}
function trainingPanel(){meridianFolio("root")}
function originAction(a){
 if(a.startsWith("atlas:")){openAtlas(a.slice(6));return true}
 if(a==="learnReed"&&!run&&panelName==="training"&&saved.reedBook&&!saved.origin.reedArt){saved.reedBook--;saved.origin.reedArt=true;save();trainingPanel();return true}
 if(a.startsWith("reroot:")){const k=a.slice(7);if(panelName==="rootStone"&&atCounter("rootStone")&&saved.rank>0&&licensed()&&Object.hasOwn(roots,k)&&k!==saved.origin.root&&saved.rootPearl){saved.rootPearl--;saved.origin.root=k;save();riverFixture()}return true}
 if(a==="training"||(!licensed()&&a==="cult:open")){if(!run)trainingPanel();return true}
 if(!licensed()&&!run&&["city","home","forge","start"].includes(a)){
  if(a==="city")enterCity(saved.origin.settlement);
  else if(a==="home"&&mode==="city")guideTo("reedRoad");
  else notify("先在青岚山门筑基，再持灯通过东岭关。");return true
 }
 return false
}

contracts.net.perk="青鳞藏契匣";
contracts.fang.perk="听缆身法 · 招架时机延长";
contracts.rootcall.perk="青岚护心衣 · 听潮吐纳诀";
contracts.oar={line:"riverwork",after:"fang",title:"另一端还有人",giver:"boatman",intro:"「每晚有个孩子来数桨。七条船，只有六支桨。」陆栖翻开湿账本，最后一行墨迹糊成了一道弯。沿南面的旧舟鱼篓往东找，浅处有只倒扣的船。",goals:[fact("returnOar","寻回搁浅小舟的船桨并撤回","reedRoad")],reward:{coins:14,meds:1},xp:25,outro:"瞧见没？那孩子用桨柄又划了一道。这回七条船，总算都有桨了。"};
function valleySite(a){
 if(a.type==="ropeDrum"){
  if(run.silenced){notify("铜缆已经松开，芦苇间只剩风声。");return true}
  openPanel("riverChoice","寒溪 / 旧涵绞盘","<h2>网绳为什么会响</h2><p>铁轴每转一圈，埋进河泥的铜缆便发一次颤。两头溪兽隔着水朝同一个方向竖起耳朵。</p>"+btn("releaseCable","松开老闸，卸去缆绳的张力")+btn("close","沿兽迹查看"));return true
 }
 if(a.type==="signalReed"){if(stage("oar")!=="active"){notify("船底压着一支刻了七道痕的桨，回村问问陆栖。");return true}run.oarSaved=true;notify("你在船底抽出刻痕的桨，带着它安全撤回。");return true}
 return false
}
function valleyAction(a){if(a!=="releaseCable")return false;
 if(run?.room==="reedbank"&&panelName==="riverChoice"){run.silenced=true;for(const m of run.mobs)if(m.hp){m.refuge={x:1035,y:424};m.retreatUntil=run.clock+12}closePanel();notify("铜缆落水，溪兽从网边退开。把缘由告诉陆栖。")}return true}
