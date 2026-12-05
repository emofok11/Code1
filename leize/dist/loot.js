"use strict";
// Each carried unit has its own footprint and pack position.
const items = {
 astralPass:{name:"星枢合符",tier:3,bulk:1,value:180,heat:4,art:"key",use:"金丹修士在云川龙脉站台消耗一枚，可进入蚀月浮京。禁炉或镜宫首领掉落。"},
 eclipseCodex:{name:"蚀月引星诀",tier:4,bulk:1,value:690,heat:20,art:"scroll",use:"带回后在武学中消耗一份感悟研习，星轨能打断蓄势。"},
 starDial:{name:"浑天星仪",tier:4,bulk:2,value:780,heat:24,art:"core",use:"带回后在本命法宝栏契合。御器可显影并震击周身敌人。"},
 note:{name:"水印药笺",tier:1,bulk:1,value:13,heat:0,art:"scroll",use:"在本局行囊内辨读，找到药师留下的私藏"},
 ore:   {name:"雷灵晶",tier:1,bulk:1,value:12,heat:3,art:"crystal",use:"炼丹、修复剑匣和渡劫的基础灵材"},
 bone:  {name:"夔牛雷骨",tier:3,bulk:2,value:88,heat:9,art:"sword",use:"锻炉强化雷铳"},
 core:  {name:"雷鸣妖丹",tier:4,bulk:2,value:210,heat:28,art:"core",use:"准备金丹渡劫供物"},
 herb:  {name:"雾芽草",tier:0,bulk:1,value:6,heat:0,art:"leaf",use:"两束可在丹炉炼制两枚回春丹"},
 moss:  {name:"止血青苔",tier:0,bulk:1,value:8,heat:0,art:"leaf",use:"局内即时恢复 18 气血"},
 silk:  {name:"绝缘蚕丝",tier:1,bulk:1,value:18,heat:1,art:"coil",use:"与玄铜线圈合用，修复剑匣"},
 vial:  {name:"凝露玉瓶",tier:2,bulk:1,value:36,heat:3,art:"pill",use:"局内补充 40 灵力"},
 lotus: {name:"月髓莲",tier:3,bulk:1,value:84,heat:8,art:"leaf",use:"丹炉可炼制四枚回春丹"},
 tonic: {name:"还阳散",tier:2,bulk:1,value:32,heat:2,art:"pill",use:"局内即时恢复 48 气血"},
 bolt:  {name:"旧制铆钉",tier:0,bulk:1,value:5,heat:0,art:"gear",use:"铁器商收购的废料"},
 coil:  {name:"玄铜线圈",tier:1,bulk:1,value:17,heat:1,art:"coil",use:"修复剑匣的导灵绕组"},
 plate: {name:"玄铁重板",tier:1,bulk:3,value:29,heat:2,art:"gear",use:"早期高总价零件，占用三格"},
 fuse:  {name:"青铜熔断芯",tier:2,bulk:1,value:34,heat:3,art:"chip",use:"在机造坊配电台静默启动货梯"},
 chip:  {name:"白泽算片",tier:3,bulk:1,value:96,heat:9,art:"chip",use:"机造坊军规器件，黑市高价收购"},
 key:   {name:"监造库钥",tier:2,bulk:1,value:46,heat:2,art:"key",use:"开启机造坊监造密库，开锁消耗一把"},
 seal:  {name:"残缺符契",tier:1,bulk:1,value:24,heat:2,art:"scroll",use:"旧仙门的凭信，可在库房兑换灵铢"},
 jade:  {name:"封存螭玉",tier:3,bulk:2,value:115,heat:12,art:"core",use:"高价值古物，携带后易引来追猎"},
 lens:  {name:"烛龙虹膜",tier:4,bulk:2,value:246,heat:24,art:"chip",use:"监造密库的稀有藏品"},
 pearl: {name:"雨师遗珠",tier:4,bulk:1,value:164,heat:16,art:"core",use:"药圃封存的珍稀灵物"}
};
Object.assign(items,{
 furnacePass:{name:"天鼓禁炉车票",tier:2,art:"scroll",value:32,heat:1,use:"撤离入库后，在龙脉线站台验销进入天鼓禁炉。"},shrinePass:{name:"九尾镜宫车票",tier:3,art:"scroll",value:42,heat:1,use:"撤离入库后，在站台验销进入九尾镜宫。"},thunderCodex:{name:"太古鸣雷真解",tier:4,art:"scroll",value:340,heat:48,use:"成功撤离后可在藏经台参悟完整极品秘籍。"},mirrorCodex:{name:"九尾折光天书",tier:4,art:"scroll",value:360,heat:48,use:"成功撤离后可在藏经台参悟完整极品秘籍。"},
 folio:{name:"功法残页",tier:2,art:"scroll",value:45,heat:6,use:"在修行阵盘以残页及感悟研习武学；西枫经匣必有"},
 nerve:{name:"幻神经晶",tier:4,art:"core",value:185,heat:25,use:"九尾真身遗留的晶核，用于命器铭刻与元婴试炼"},
 hide:{name:"讹兽蜕膜",tier:1,art:"leaf",value:24,heat:2,use:"薄膜留存体表幻纹，可在符台一次制成四张雾符"},
 charm:{name:"避雷护符",tier:2,art:"seal",value:58,heat:2,use:"装备后本局每次受击减伤 3 点。成功撤离后保留在护符位，可手动卸下或寄存"},
 surveyPack:{name:"折叠巡渠背囊",tier:2,art:"satchel",value:80,heat:1,use:"展开装备为 5×4 背囊；成功撤离后登记版型"},
 vaultPack:{name:"折叠监造行箱",tier:4,art:"vault",value:170,heat:5,use:"展开装备为 6×5 行箱；成功撤离后登记版型"}
});
Object.assign(items,{
 floatwood:{name:"桐木网浮",tier:0,art:"gear",value:2,heat:0,use:"网晒干后，需靠桐木浮子托起上沿。送给雾溪村的岑婆。"},
 saltfish:{name:"盐鳞鱼",tier:0,art:"leaf",value:4,heat:0,use:"寒溪的咸水小鱼，可交给岑婆熬汤或卖给行商。"},
 reedBook:{name:"芦刀抄本",tier:1,art:"scroll",value:16,heat:0,use:"渡口脚夫的练刀手记。撤离后在修行录研读，近斩增伤四点。"},
 rootPearl:{name:"无相髓珠",tier:4,art:"core",value:280,heat:30,use:"金丹后携回青岚问脉石，选择新灵根并消耗一枚。"}
});
Object.assign(items,{
 willowDace:{name:"柳叶青",tier:0,art:"leaf",value:6,heat:0,use:"喜在渡口柳荫下群游，可带回交易。"},
 emberPerch:{name:"赤鳍石鲈",tier:1,art:"leaf",value:10,heat:0,use:"石桥回水湾的急流鱼，鱼鳍呈朱红色。"},
 mirrorCarp:{name:"金镜鲤",tier:1,art:"leaf",value:15,heat:0,use:"铜镜般的大鳞是河谷鱼市喜爱的吉兆。"},
 frostTrout:{name:"霜纹溪鳟",tier:2,art:"leaf",value:22,heat:0,use:"背鳍隐有寒星般的斑纹，常逆着桥下的水流游动。"},
 moonVeil:{name:"月纱灵鱼",tier:3,art:"leaf",value:34,heat:0,use:"长尾在回水里舒展，可收藏或换取灵铢。"}
});
const footprints={mirrorCarp:[2,1],frostTrout:[2,1],moonVeil:[2,1],nerve:[2,1],hide:[1,2],bone:[3,1],core:[2,2],plate:[3,1],lens:[2,1],jade:[1,2],coil:[2,1],silk:[1,2],lotus:[1,2],key:[1,2],surveyPack:[2,1],vaultPack:[2,2]};
for(const [id,item] of Object.entries(items)){[item.w,item.h]=footprints[id]||[1,1];item.bulk=item.w*item.h}
const indivisible=new Set(["astralPass","eclipseCodex","starDial","rootPearl","reedBook","core","lens","jade","charm","surveyPack","vaultPack","key","nerve","pearl","thunderCodex","mirrorCodex"]);
const pileLimits={ore:8,herb:12,moss:10,bolt:16,tonic:3,vial:4,lotus:3,folio:6,note:4,bone:2,plate:3,hide:4,chip:5};
for(const [id,i] of Object.entries(items))i.stack=indivisible.has(id)?1:pileLimits[id]||Math.max(2,Math.floor(8/i.bulk));
function bundleRolls(ids){
 const list=[];
 for(const id of ids){const slot=list.find(p=>p.id===id&&p.qty<items[id].stack);if(slot)slot.qty++;else list.push(newPiece(id))}
 return list
}
const identifySeconds=[1,1.7,2.6,3.8,5.4];
const grades=["凡品","良品","珍品","上品","至宝"];
const gradeColors=["#c2c9bc","#99dbab","#92c4ec","#dbacf3","#f8c67b"];
const chests={
 scripture:{name:"古镜藏经匣",art:"case",color:"#d9bfe8",sound:2,picks:2,pool:{folio:3,seal:5,chip:1}},
 foxHusk:{name:"九尾镜髓",art:"core",color:"#f3bccf",sound:4,picks:2,pool:{nerve:1,jade:2,hide:4}},
 pelt:{name:"林兽遗蜕",art:"satchel",color:"#adc6ce",sound:1,picks:1,pool:{hide:4,herb:4,silk:2}},
 supply:{name:"行脚背囊",art:"satchel",color:"#bed19f",sound:1,picks:2,pool:{moss:5,herb:4,bolt:3,seal:1,tonic:1,surveyPack:1}},
 orebox:{name:"矿工工具箱",art:"chest",color:"#aec9b1",sound:3,picks:2,pool:{ore:6,bolt:4,coil:4,plate:2,fuse:1}},
 apothecary:{name:"百草药屉",art:"cabinet",color:"#95e5b0",sound:1,picks:3,pool:{herb:7,moss:6,tonic:4,vial:3,lotus:1}},
 plant:{name:"药师采药篮",art:"basket",color:"#a3da91",sound:0,picks:2,pool:{herb:6,moss:4,silk:3,lotus:1}},
 ledger:{name:"监造信匣",art:"case",color:"#b7b3dc",sound:2,picks:2,pool:{seal:6,silk:3,vial:2,key:1,charm:1,folio:2,furnacePass:1,shrinePass:1}},
 circuit:{name:"配电检修箱",art:"switchbox",color:"#8acbdc",sound:3,picks:3,pool:{coil:5,fuse:4,plate:3,ore:2,chip:1}},
 reliquary:{name:"沉香供柜",art:"cabinet",color:"#e5c487",sound:2,picks:3,pool:{seal:4,vial:4,jade:2,lotus:2,pearl:1}},
 vault:{name:"监造密库",art:"vault",color:"#e5b472",sound:8,picks:3,pool:{chip:4,jade:4,bone:3,lens:2,vaultPack:1,charm:2}},
 rival:{name:"散修行囊",art:"satchel",color:"#dca888",sound:1,picks:2,pool:{tonic:4,seal:3,ore:2,key:1,charm:2,surveyPack:1}},
 beast:{name:"雷兽残骸",art:"gear",color:"#9bbfb1",sound:1,picks:2,pool:{bolt:5,coil:4,fuse:2,silk:2}},
 bull:{name:"夔牛遗骸",art:"core",color:"#f1c284",sound:5,picks:1,pool:{ore:4,chip:1}}
};
function weightedItem(weights){
 let n=Math.random()*Object.values(weights).reduce((a,b)=>a+b,0);
 for(const [id,v] of Object.entries(weights)){n-=v;if(n<0)return id}
 return Object.keys(weights)[0]
}
function createContainer(kind,x,y,guaranteed=[],title=""){
 const cfg=chests[kind],rolls=[...guaranteed];
 for(let i=0;i<cfg.picks+Number(Math.random()<.3);i++)rolls.push(normalRoll(cfg.pool,run?.expedition));
 // Reveals are rolled once per deployment, including contents left behind on a return visit.
 return {type:"container",kind,x,y,title:title||cfg.name,slots:bundleRolls(rolls),seen:0,elapsed:0,opened:false,taken:false,locked:kind==="vault"}
}
function totals(bag,property){return Object.entries(items).reduce((sum,[id,item])=>sum+(bag[id]||0)*item[property],0)}
function emptyBag(){return Object.fromEntries(Object.keys(items).map(k=>[k,0]))}
function owned(bag){return Object.keys(items).filter(k=>bag[k]>0).sort((a,b)=>items[b].tier-items[a].tier)}
function itemDesc(id){const i=items[id];return grades[i.tier]+" · "+i.w+"×"+i.h+" 格 · 每叠 "+i.stack+" · "+i.value+" 铢｜"+i.use+"。"+itemLore(id)}
function beginSearch(node){
 if(run.search===node){endSearch();return}
 if(node.locked){
  if(!removeCarried("key")){notify("密库已锁 · 西药圃的监造信匣留有库钥");return}
  node.locked=false;notify("库钥已使用 · 密库开启")
 }
 endSearch();run.goal=null;run.p.moving=false;run.p.poseUntil=0;run.search=node;run.p.searchStarted=time;run.searchSince=performance.now();
 if(dist(run.p,node)>2)run.p.heading=Math.atan2((node.y-run.p.y)/.61,node.x-run.p.x);
 if(Math.abs(node.x-run.p.x)>3)run.p.face=node.x>run.p.x?1:-1;
 prepareContainer(node);
 if(!node.opened){node.opened=true;run.harvested++;run.noise=Math.min(20,run.noise+chests[node.kind].sound)}
 drawSearch();worldAudio.foley(node.openSound||chestSounds[node.kind]||"wood")
}
function endSearch(){
 if(run)run.search=null;dismissInventoryControls();$("#searchTray").hidden=true
}
function searchTick(dt){
 const n=run.search;if(!n)return;
 if(run.p.moving||run.goal||dist(run.p,n)>radius){endSearch();return}
 if(n.seen>=n.slots.length)return;
 n.elapsed+=dt;
 const before=n.seen;
 while(n.seen<n.slots.length){
  const tier=items[n.slots[n.seen].id].tier,delay=identifySeconds[tier];
  if(n.elapsed<delay)break;
  n.elapsed-=delay;n.seen++
 }
 if(n.seen!==before){beep(390+items[n.slots[n.seen-1].id].tier*115,.08);drawSearch()}
 else updateIdentification(n)
}
function takeSlot(index){
 const n=run?.search,slot=n?.slots[index];if(slot)inventoryAction("take","chest",slot.uid)
}
function bagPanel(){
 if(!run)return;
 if(run.search){drawSearch();return}
 if(panelName!=="pack")worldAudio.foley("cloth");
 openPanel("pack","雷泽勘探局 / 装具",'<div id="packView"></div>'+btn("close","继续行动"));drawBagPanel()
}

