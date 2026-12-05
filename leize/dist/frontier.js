"use strict";
const journeys={
 eclipse:{name:"蚀月浮京",base:"eclipse",ticket:"astralPass",rank:1,cost:null,drop:"eclipseCodex",boss:"蚀月司天君",rate:.32},
 furnace:{name:"天鼓禁炉",base:"works",ticket:"furnacePass",cost:60,drop:"thunderCodex",boss:"夔牛·炉心种",rate:.22},
 shrine:{name:"九尾镜宫",base:"forest",ticket:"shrinePass",cost:80,drop:"mirrorCodex",boss:"九尾·镜主",rate:.18}
};
const lore={
 ore:"矿晶的断面还在逐拍放电。矿工会把它们同向缚在一只绝缘托盘里。",bone:"一段雷骨上留有天然导轨，铣去骨髓会破坏它的共鸣。",core:"封丹罐内仍能听见沉闷的鼓声，封口绝不能相互碰撞。",
 herb:"雾芽只在晨间吐露。药师把十二束扎成能单手提起的一捆。",moss:"蓬松的青苔吸饱水仍有弹性，是巡渠人贴身的急救药。",silk:"蚕丝外层不导电，内芯却能沿经络传讯。",vial:"玉塞内壁凝着蓝色露珠，揭开须在一个呼吸内饮尽。",
 lotus:"莲瓣背面映着冷月的细纹，干燥后药性就会散失。",tonic:"一服药散封在独立的蜡纸囊里。",bolt:"铆钉上依稀可见旧厂号，整把收拢才值运费。",coil:"青铜绕组仍保有磁记忆，换向时会发出低吟。",
 plate:"工匠沿旧炉壁切下的护板，边缘的凹槽正好可以嵌叠。",fuse:"陶芯里封着一段一次性的细金丝。",chip:"浅色硅片上刻着白泽的验算阵纹。",key:"钥匙齿列与监造库的机械锁一一对应。",seal:"被雨水泡开的半张符契，朱墨仍能转印。",
 jade:"玉中有一条被瞬间冻结的螭影。",lens:"虹膜离体后也会随昼夜收束，需单独固定在暗匣里。",pearl:"珠面总比掌心温度低三分。",note:"药师用遇水显色的墨藏起了采集路线。",charm:"青铜避雷片的接地纹路会沿腕骨展开。",
 surveyPack:"巡渠班使用的折叠背架，扣环可当场展开。",vaultPack:"监造用的硬壳行箱，里面每条槽线都能锁住一件易碎品。",folio:"一页从传功终端拓下的脉图，缺损处需要亲历险境所得的感悟补全。",
 nerve:"九尾遗体中仅存的完整幻神经晶，晶面会映出慢半拍的手影。",hide:"讹兽换下的薄膜仍记得附近的颜色。",furnacePass:"票面嵌着一次性热熔铜签，只与禁炉车门的导槽相合。",shrinePass:"两面看去狐狸的尾数不同，站台验印后即失效。",
 thunderCodex:"禁炉主将遗下的完整手书，末页记着使雷鼓倒鸣的破阵式。",mirrorCodex:"九尾镜主用反字刻成的整卷秘经，须凭修士的神识反向解读。"
};
function itemLore(id){return lore[id]||items[id].use}
function canBoard(j){return licensed()&&saved.rank>=(j.rank||0)&&questItems(j.ticket)>0}
function stationTickets(msg=""){
 const rail=railService();
 return '<h3>封境专列</h3><p id="railStatus">'+railMessage(rail)+'</p><p>在此购票，车门开启后验票登车。普通野外从南关或东堤步行可达。</p>'+Object.entries(journeys).map(([id,j])=>'<article class="rail-run"><div><b>'+j.name+'</b><small>'+(id==="eclipse"?"金丹 · 破三印可入天阙。禁炉和镜宫首领各有 45% 机会掉落合符。":j.boss+' · 极品整本掉率 '+Math.round(j.rate*100)+'%')+'</small></div><p>'+items[j.ticket].name+' ×'+questItems(j.ticket)+'　灵铢 '+saved.coins+'</p>'+(j.cost==null?"":btn("ticket:"+id,"购票 · "+j.cost+" 铢",saved.coins<j.cost))+btn("special:"+id,"验票登车",!canBoard(j)||!rail.boarding)+'</article>').join("")+(msg?'<p>'+msg+'</p>':'')
}
function railMessage(rail){return "一号站台 · "+rail.status+(rail.boarding?"":"（"+rail.wait+" 秒后可登车）")}
function refreshRailBoard(){
 const status=document.getElementById("railStatus");if(!status)return;
 const rail=railService(),text=railMessage(rail);if(status.textContent===text)return;
 status.textContent=text;
 for(const button of panel.querySelectorAll('[data-act^="special:"]')){
  const j=journeys[button.dataset.act.split(":")[1]];button.disabled=!canBoard(j)||!rail.boarding
 }
}
const sanctuaryPlan={
 furnace:{x:795,y:307,radius:92,pillars:[[696,315],[894,315]]},
 shrine:{x:824,y:434,radius:100,pillars:[[782,376],[866,376]]}
};
function prepareExpedition(r,id){
 if(id==="eclipse"){makeEclipseRoom(r);return}
 const j=journeys[id],room=r.rooms[j.base];r.expedition=id;r.rooms={[id]:room,court:r.rooms.court};
 const base=roomLayout[j.base],plan=sanctuaryPlan[id];
 const footprints=plan.pillars.map(([x,y])=>[[x-13,y-8],[x+13,y-8],[x+13,y+8],[x-13,y+8]]);
 if(id==="furnace")footprints.push([[plan.x-35,plan.y-145],[plan.x+35,plan.y-145],[plan.x+35,plan.y-100],[plan.x-35,plan.y-100]]);
 roomLayout[id]={...base,blocks:[...base.blocks,...footprints]};roomNames[id]=j.name;roomArt[id]=roomArt[j.base];scenery[id]=scenery[j.base];
 room.sites=room.sites.filter(a=>!["passage","mirrorAltar","echoGate","cityRoad"].includes(a.type));
 if(id==="furnace"){room.mobs.push(mob("bull",795,307));room.nodes.push(createContainer("circuit",704,450,["folio","chip"],"禁炉封存匣"))}
 if(id==="shrine")room.nodes.push(createContainer("scripture",forestSpots.cache.x+65,forestSpots.cache.y+10,["folio","jade"],"镜主藏书匣"));
 for(const m of room.mobs)if(isGreatBeast(m)){m.hp=m.max=Math.round(m.max*1.28);m.elite=true}
}
function rareBossDrop(r,node){
 const j=journeys[r.expedition];if(!j)return;if(["furnace","shrine"].includes(r.expedition)&&Math.random()<.45)node.slots.push(newPiece("astralPass"));if(saved.rank>0&&Math.random()<.12)node.slots.push(newPiece("rootPearl"));if(Math.random()>=j.rate)return;
 node.slots.push(newPiece(j.drop));node.title+=" · 宝光";notify("妖魄散去，遗骸里涌出一缕金色书光")
}
function buyOrBoard(op,id){
 const j=journeys[id];if(!j||mode!=="city"||panelName!=="fixture"||!atCounter("board"))return;
 if(op==="ticket"&&j.cost!=null&&saved.coins>=j.cost){saved.coins-=j.cost;saved[j.ticket]++;save();fixture("board","已领"+items[j.ticket].name);return}
 if(op==="special"&&canBoard(j)){if(railService().boarding)start(id);else refreshRailBoard()}
}
function nextCityDoor(area,dest){
 const seen=new Set([area]),queue=[{id:area,first:null}];
 for(let i=0;i<queue.length;i++){
  const step=queue[i];for(const door of roomsCity[step.id].spots.filter(s=>s.kind==="door"&&roomsCity[s.dest])){
   if(seen.has(door.dest))continue;const first=step.first||door;if(door.dest===dest)return first;
   seen.add(door.dest);queue.push({id:door.dest,first})
  }
 }return null
}
function autoThreshold(){
 const p=city.p,room=roomsCity[city.area],near=room.spots.find(s=>s.id!=="tideBoat"&&s.id!=="ridgeTrail"&&!valleyLinks[s.id]&&!postStops[s.id]&&["door","field"].includes(s.kind)&&dist(p,s)<Math.min(23,s.reach??23)&&clearLine(p,s));
 if(!near){city.threshold="";return}if(city.threshold===near.id||!p.moving||city.goal)return;
 city.threshold=near.id;interactCity(near)
}
function roadStart(s){if(Object.hasOwn(journeys,s.dest)||!Object.hasOwn(roomLayout,s.dest)){notify("封境只认专列验票印");return}if(s.dest==="southShoal"&&stage("snowSound")!=="done"){notify("向白泠交回三站风标记录后，陆栖才能复航。");return}if(surveyFields[s.dest]&&!licensed()){notify("须先取得筑基通行灯。");return}const origin=city.area;chooseApproach(s.dest);start();if(run)run.returnArea=origin}
function roadKills(r,m){
 if(!r.expedition&&stage("hunt1")==="active"&&["hound","stalker"].includes(m.kind))r.hunt=(r.hunt||0)+1
}
function settleHunt(r){
 if(!r.hunt||stage("hunt1")!=="active")return;
 let count=r.hunt;for(const flag of ["track-one","track-two"])if(count&&!saved.story.log.hunt1.flags[flag]){recordFact(flag,false);count--}
}
function normalRoll(weights,dungeon){
 if(dungeon)return weightedItem(weights);
 const scaled=Object.fromEntries(Object.entries(weights).map(([id,w])=>[id,w*(items[id].tier>=4?.15:items[id].tier===3?.42:1)]));
 return weightedItem(scaled)
}

