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
 spots:[Object.assign(citySpot("villagePool","芦花渡静水 · 钓点",1109,579),{reach:44}),citySpot("cottageDoor","渔家老屋",homeX,homeY+homeDepth/2+9,"door","cottage"),resident("netkeeper",700,504),resident("boatman",974,601),citySpot("reedRoad","芦花渡 · 去浅滩",1192,564,"field","reedbank"),citySpot("hillRoad","青石坡 · 上山",475,480,"door","hill")]},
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
 net:{line:"origins",title:"明日还有一张网",giver:"netkeeper",intro:"岑婆把空锅倒扣在灶上，网摊开，边缘只剩两个绳眼。「你爹说沉网比空锅沉。西滩的旧筐里还有两块桐浮，替我把它们带回来。」从芦花渡出村，把桐浮带回村，交给岑婆。",goals:[goods("floatwood",2,"reedRoad")],reward:{coins:8},xp:20,outro:"岑婆把青鳞匣系在你腰间。「你爹跑水时用过它。有样东西无论如何要带回来，就先放进去。」藏契匣已解锁，在行囊中佩戴。"},
 fang:{line:"origins",after:"net",title:"咬穿浮子的东西",giver:"boatman",intro:"陆栖把一截带血的缆绳递给你。「以前它们只吃鱼。昨夜拴船的铜环一直鸣，它们就一直咬。」可以沿鱼篓驱兽，也可以去晒席旁的绞盘查出怪声。回来告诉他，该换的是网还是缆。",goals:[fact("riverhunt","击退溪兽，或在上游绞盘解除铜缆，再撤回","reedRoad")],reward:{meds:2},xp:25,outro:"你见到它背上的铜丝了。拿着渡口的见证去青石坡，迟砚认得这种旧线。"},
 broth:{line:"riverwork",after:"net",level:2,title:"最后一锅热汤",giver:"netkeeper",intro:"滩尾的人没等到赈济。「陆栖那儿有竿，借来去芦花渡静水钓尾盐鳞鱼。旧舟鱼篓旁还有止血青苔。鱼下锅，青苔敷桨手的伤。」",goals:[goods("saltfish",1,"villagePool"),goods("moss",1,"reedRoad")],reward:{meds:3,coins:12},xp:20,outro:"这锅汤不记账。下回江上见了点灯的人，替我应一声。"},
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
 sites:[landmark("millPool","石桥回水湾 · 钓点",739,454),landmark("ropeDrum","旧涵绞盘 · 听辨铜缆",722,417),landmark("signalReed","搁浅小舟 · 寻桨",927,636),landmark("cityRoad","摆渡灯 · 返回雾溪村",374,687),landmark("riverBell","断碑古祠",1188,401)]}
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
function winchNeeded(){
 return stage("fang")==="active"&&!saved.story.log.fang.flags.riverhunt&&!(run?.room==="reedbank"&&(run.silenced||run.kills));
}
function fieldSites(r=run){
 const sites=r.rooms[r.room].sites;
 if(r.room!=="reedbank")return sites;
 return sites.filter(s=>{
  if(s.type==="ropeDrum")return winchNeeded();
  if(s.type==="signalReed")return stage("oar")==="active"&&!saved.story.log.oar.flags.returnOar&&!r.oarSaved;
  if(s.type==="riverBell")return !saved.origin.bell&&!r.bellprint;
  return true;
 });
}
function reedObjective(r){
 const tracked=activeQuest();
 const id=stage(tracked)==="active"&&contracts[tracked].goals.some(g=>g.where==="reedRoad")?tracked:
  ["fang","oar","net","bridgeOath","broth"].find(k=>stage(k)==="active");
 if(id){
  const goals=contracts[id].goals;
  const lines=[];
  for(const g of goals){
   if(g.item){
    const count=Math.min(g.count,questItems(g.item)+(r.bag[g.item]||0));
    if(count<g.count){
     const held=r.bag[g.item]||0;
     lines.push((g.item==="saltfish"?"石桥回水湾可钓 · ":"")+names[g.item]+" "+count+"/"+g.count+(held?"（已装包 "+held+"）":""));
    }
   }else if(!met(id,g)){
    if(g.id==="riverhunt"&&!r.silenced&&!r.kills)lines.push(r.tracks?"沿兽迹追查鱼篓边的溪兽":"松开上游绞盘，或去南岸驱兽");
    if(g.id==="returnOar"&&!r.oarSaved)lines.push("在东滩搁浅的小舟寻桨");
    if(g.id==="bellprint"&&!r.bellprint&&!saved.origin.bell)lines.push("在断碑古祠听铃拓印");
   }
  }
  return lines.length?contracts[id].title+" · "+lines.join("，"):"目标已达成 · 安全撤回，找"+people[contracts[id].giver].name+"交付";
 }
 return r.bellprint?"已拓下渡铃纹 · 从西南摆渡灯撤回":saved.origin.phase&&!saved.origin.bell?"沿北岸前往断碑古祠听铃":"探索寒溪浅滩 · 西南摆渡灯可撤回";
}
function valleySite(site){
 if(site.type==="millPool"){openFishing("millPool");return true}
 if(!["ropeDrum","signalReed","riverBell"].includes(site.type))return false;
 if(!fieldSites().includes(site))return true;
 endSearch();run.goal=null;
 if(site.type==="ropeDrum"){
  worldAudio.foley("cable");
  openPanel("riverChoice","旧涵绞盘","<h2>绷紧的铜缆</h2><p>缆绳每震一下，鱼篓旁的溪兽就转一次头。你可以卸力让它们自行散去，也可以循足印赶到鱼篓边，亲手驱兽。</p><div class='modalactions'>"+btn("releaseCable","松开绞盘，驱散溪兽")+btn("followTracks","循足印前往兽径")+btn("close","暂且离开")+"</div>");
 }else if(site.type==="signalReed"){
  run.oarSaved=true;worldAudio.foley("wood");pop(site,"取回刻痕船桨","#ffe1a3");notify("你从船底抽出刻了七道痕的桨。安全撤回后交给陆栖。");
  signalQuestUpdate("已找回刻痕船桨 · 待撤回");
 }else{
  worldAudio.foley("shrineBell");pop(site,"铜铃轻响","#edd38f");
  const awakened=!!saved.origin.phase;
  openPanel("bellInscription","断碑古祠","<h2>石缝里的渡铃</h2><p>"+(awakened?"你用听潮吐纳诀放慢呼吸。前六响贴着水面传来，第七响却从脚下的断碑传出。":"你轻触铜铃，碑上的潮纹闪了一下。要听清回声，得先去青岚山门，跟迟砚学会听潮吐纳诀。")+"</p><div class='modalactions'>"+(awakened?btn("copyBell","拓下第七道潮纹"):"")+btn("close","离开古祠")+"</div>");
 }
 updateHud();return true;
}
function valleyAction(a){
 if(!["releaseCable","followTracks","copyBell"].includes(a))return false;
 if(run?.room!=="reedbank")return true;
 if(a==="copyBell"){
  if(panelName!=="bellInscription"||!saved.origin.phase||run.bellprint||saved.origin.bell)return true;
  closePanel();run.bellprint=true;worldAudio.foley("shrineBell");
  pop(run.p,"获得渡铃拓印","#ffe2a4");notify("潮纹已经拓下。带着拓印从西南摆渡灯撤回。");
  signalQuestUpdate("取得渡铃拓印 · 待撤回");
 }else{
  if(panelName!=="riverChoice"||!winchNeeded())return true;
  closePanel();
  if(a==="releaseCable"){
   run.silenced=true;worldAudio.foley("cableRelease");
   for(const m of run.mobs)if(m.hp){m.refuge={x:1035,y:424};m.retreatUntil=run.clock+12}
   pop(run.p,"缆绳已松","#ffe2a4");notify("绞盘停转，溪兽散开。安全撤回后向陆栖复命。");
   signalQuestUpdate("铜缆已解除 · 待撤回");
  }else{
   const quarry=run.mobs.filter(m=>m.hp>0).sort((a,b)=>dist(a,run.p)-dist(b,run.p))[0];
   if(quarry){run.tracks=true;run.target=quarry;worldAudio.foley("leaves");setDestination(run,run.p,quarry);pop(quarry,"溪兽足迹","#ffe2a4");signalQuestUpdate("发现溪兽足迹 · 沿兽径驱兽")}
  }
 }
 updateHud();return true;
}
