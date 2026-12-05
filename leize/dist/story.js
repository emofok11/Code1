"use strict";
const storyLines={tide:"主线 · 逆潮第七拍",clinic:"支线 · 雨巷药灯",rail:"支线 · 末班检修",letters:"支线 · 一封退信",hunt:"悬赏 · 南关护路"};
const fact=(id,label,where)=>({id,label,where});
const goods=(item,count,where)=>({item,count,where});
const contracts={
 hunt1:{line:"hunt",title:"南门外的牙印",giver:"engineer",intro:"检修工在撤回的药车上发现两种爪痕。走南关或东堤出城，击退两只巡矿雷兽或狌影，把观测记录安全带回。",goals:[fact("track-one","击退首只野外袭路兽并撤回","southWild"),fact("track-two","再击退一只野外袭路兽并撤回","southWild")],reward:{coins:36,furnacePass:1},outro:"确认是兽群换了觅食路线。我给你签一张禁炉专列票，去查炉心鼓声。"},
 hunt2:{line:"hunt",after:"hunt1",title:"风里第二道尾影",giver:"hydro",intro:"东堤有一段回声晚了一拍。带一张讹兽蜕膜来，我能给镜宫专列补出一道验印。",goals:[goods("hide",1,"eastWild")],reward:{shrinePass:1,coins:30},outro:"膜面的反字对得上，沿这个相位便能进入九尾镜宫。"},
 tide1:{line:"tide",title:"雨停后的潮尺",giver:"officer",intro:"昨夜无雨，南渠的浮标却抬了三寸。七声钟响，最后一声在列车断电以后。监测台只留平均数，我要两份能对时的原始记录。",goals:[fact("gauge","抄录南渠潮尺的第七道湿痕","gauge"),fact("talk-engineer","向罗栓核对末班断电时间","engineer")],reward:{coins:36},outro:"末班车二十一时十七分断电，湿痕却落在十八分。把这一分钟圈起来。我们追的是余电。"},
 tide2:{line:"tide",after:"tide1",title:"断电以后的一分钟",giver:"officer",intro:"雷泽机坊曾替云川的回流泵供电。去配电台恢复记录仪，抄出停机曲线，再把磁片带回来。只凭一次峰值，我不能签停运令。",goals:[fact("trace","从已通电的机坊配电台抄录曲线，并成功撤离","raidTrace")],reward:{coins:64,ore:2},outro:"曲线回绕了七拍。最后一拍被送回城内，而不是泄入荒渠。这是旧检修旁路留下的指纹。"},
 tide3:{line:"tide",after:"tide2",title:"一张没有撤销的借电单",giver:"officer",intro:"旁路的铅封是九尾商街代管的。去问掌柜谁借过电，再让水文员辨认峰形。两份证词齐了，来局里用沙盘复核。",goals:[fact("talk-merchant","核对九尾商街的借电底单","merchant"),fact("talk-hydro","请白泠辨认回水峰形","hydro"),fact("audit","在管理局沙盘完成事故归因","table")],reward:{coins:82,vial:1},outro:"暴雨那年，救护车借道冷链支路。临时旁路留了下来；今年加开的夜班车，第一次让它形成闭环。可以公开这张底单了。"},
 tide4:{line:"tide",after:"tide3",title:"给云川留一盏灯",giver:"engineer",intro:"永久换阀还要七日。眼下有两张可签的临时调令：错峰送电，让末班慢行；或者夜停客运，把电留给药柜。局里和街坊都等着一个明确的时刻表。",goals:[fact("order","在站厅调度台签发临时调令","dispatch")],reward:{coins:120,chip:1},outro:"调令已送到各班组。下次潮尺越线之前，我们会先听见值班员的回铃。"},
 clinic1:{line:"clinic",title:"断冷的药箱",giver:"doctor",intro:"夜里冰柜停过一次，冻坏的药不能卖给人。我的方子还在，给我两束雾芽草和一份止血青苔，今天的急诊就能开门。",goals:[goods("herb",2,"raidGarden"),goods("moss",1,"raidGarden")],reward:{coins:24,meds:2},outro:"药叶捻开还有清香。给街坊的在左边，给你留的两枚在右边。"},
 clinic2:{line:"clinic",after:"clinic1",title:"月灯不熄",giver:"doctor",intro:"下一次断冷，我想用月髓莲配常温药。药圃的水印药笺记着药师私藏的位置。带一朵莲和一只凝露玉瓶来，我给每趟巡山留一枚备用丹。",goals:[goods("lotus",1,"raidGarden"),goods("vial",1,"raidGarden")],reward:{coins:48},perk:"此后每次出战额外获得一枚回春丹",outro:"常温方配成了。以后你从南门还是暗道出发，药房都会把那枚丹放进你的行囊。"},
 rail1:{line:"rail",title:"会叫的继电器",giver:"engineer",intro:"货梯接触片一跳，警铃就跟着响。用一圈玄铜线把触片重新绕好，再垫一缕绝缘蚕丝。拆下来的旧件我会登记。",goals:[goods("coil",1,"raidWorks"),goods("silk",1,"raidGarden")],reward:{coins:34,fuse:1},outro:"新线圈已经装进站内的同型号试验机。给你一枚熔断芯，去雷泽做带载试车。"},
 rail2:{line:"rail",after:"rail1",title:"最后一班货梯",giver:"engineer",intro:"空载合格还不够。带一块玄铁重板，在机坊用熔断芯静默送电，亲自随货梯撤回。我需要这趟载重记录才能调短开门时间。",goals:[fact("liftTest","携带玄铁重板，经静默供电的货梯成功撤离","raidLift")],reward:{coins:70},perk:"货梯撤离读条缩短一秒",outro:"负载曲线平稳，门锁余量够。你的通行牌以后走快开程序。"},
 letter1:{line:"letters",title:"退回的平安信",giver:"courier",intro:"信上写着「南泵房，守潮的人」。泵房拆了三年，邮局让我退件。能不能先去问问白泠？她父亲是旧班组的记录员。",goals:[fact("talk-hydro","在南渠向白泠打听守潮人","hydro")],reward:{coins:18},outro:"原来守潮人是整个夜班的称呼。信封上连名字都没有，是因为写信的人欠他们每个人一句话。"},
 letter2:{line:"letters",after:"letter1",title:"补盖的末班邮戳",giver:"courier",intro:"白泠说，轮值簿寄存在局里。去沙盘旁抄下老班组的轮值编号，再请罗师傅补盖末班邮戳。这封信就能正式交给他们。",goals:[fact("roster","在管理局沙盘查出旧轮值编号","table"),fact("postmark","在站厅向罗栓补盖邮戳","engineer")],reward:{coins:32,seal:1},outro:"七个名字，七次签收。最后一格留给下一任值班员。谢谢你没把它当成一张废纸。"}
};
function readStory(raw){
 const state={log:{},tracked:"",order:"",heard:{}};if(!raw||typeof raw!=="object")return state;
 if(raw.heard&&typeof raw.heard==="object")for(const id of Object.keys(people)){if(typeof raw.heard[id]==="string")state.heard[id]=raw.heard[id].slice(0,400)}
 for(const [id,q] of Object.entries(contracts)){
  const old=raw.log?.[id];if(!old||!["active","done"].includes(old.state))continue;
  state.log[id]={state:old.state,flags:Object.fromEntries(q.goals.filter(g=>g.id&&old.flags?.[g.id]===true).map(g=>[g.id,true]))}
 }
 if(state.log[raw.tracked]?.state==="active")state.tracked=raw.tracked;
 if(["stagger","medical"].includes(raw.order))state.order=raw.order;return state
}
function stage(id){return saved.story.log[id]?.state||""}
function obtainable(id){const q=contracts[id];return !stage(id)&&(["origins","riverwork","pilgrim"].includes(q.line)?!saved.origin.legacy:licensed())&&(!q.after||stage(q.after)==="done")&&(q.requires||[]).every(k=>stage(k)==="done")&&discipleLevel()>=(q.level||1)}
function questItems(id){
 return (saved[id]||0)+(saved.kit?.carry||[]).reduce((sum,p)=>sum+(p.id===id?p.qty:0),0);
}
function handOverItem(id,quantity){
 let remaining=quantity;
 for(const piece of [...saved.kit.carry]){
  if(piece.id!==id)continue;
  const count=Math.min(remaining,piece.qty);
  unlinkPiece("bag",piece,count);
  remaining-=count;
  if(!remaining)return;
 }
 saved[id]-=remaining;
}
function met(id,g){return g.item?questItems(g.item)>=g.count:!!saved.story.log[id]?.flags[g.id]}
function ready(id){return stage(id)==="active"&&contracts[id].goals.every(g=>met(id,g))}
function recordFact(flag,persist=true){
 let changed=false;
 for(const [id,q] of Object.entries(contracts)){
  if(stage(id)==="active"&&q.goals.some(g=>g.id===flag)&&!saved.story.log[id].flags[flag]){saved.story.log[id].flags[flag]=true;changed=true}
 }
 if(changed){if(persist)save();if(mode==="city")refreshCityHud(true)}
 return changed
}
function goalText(id,g){return g.item?"交付"+names[g.item]+"　"+Math.min(questItems(g.item),g.count)+"/"+g.count:g.label}
function rewardText(q){
 const labels={coins:"灵铢",meds:"回春丹",...names};
 return Object.entries(q.reward).map(([k,v])=>labels[k]+" ×"+v).join("、")+"、历练 +"+(q.xp||18)+(q.perk?"；"+q.perk:"")
}
function targetFor(id){
 const q=contracts[id];if(!q)return "officer";
 const next=q.goals.find(g=>!met(id,g));
 return !stage(id)||ready(id)?q.giver:next?.where==="villagePool"&&(!saved.angling?.rod||!saved.angling.bait)?"boatman":next?.where||q.giver
}
function activeQuest(){
 const selected=saved.story.tracked;if(stage(selected)==="active")return selected;
 return Object.keys(contracts).find(k=>stage(k)==="active")||(Object.keys(contracts).find(k=>contracts[k].line==="tide"&&obtainable(k))||Object.keys(contracts).find(obtainable))||""
}
function acceptQuest(id){
 const q=contracts[id];if(!q||!atCounter(q.giver)||!obtainable(id))return;
 saved.story.log[id]={state:"active",flags:{}};if(id==="bridgeOath"&&saved.origin.bell)saved.story.log[id].flags.bellprint=true;saved.story.tracked=id;save();beep(660,.12);showQuestResponse(id,"accepted");signalQuestUpdate("已接取 · "+q.title)
}
function deliverQuest(id){
 const q=contracts[id];if(run||!q||!atCounter(q.giver)||!ready(id))return;
 for(const g of q.goals){if(g.item)handOverItem(g.item,g.count)}
 for(const [k,n] of Object.entries(q.reward))saved[k]+=n;
 awardTraining(id,q);saved.story.log[id].state="done";document.body.dataset.phase=saved.origin.phase;refreshCityHud(true);if(saved.story.tracked===id)saved.story.tracked="";
 save();beep(840,.22);showQuestResponse(id,"delivered");signalQuestUpdate("已完成 · "+q.title)
}
function journal(line){const id=activeQuest();questFolio("open",id&&(!line||contracts[id].line===line)?id:"",line)}
function storyExtract(success,r){
 if(!success)return;
 if(r.trace)recordFact("trace",false);
 if(r.channelExit==="lift"&&r.silentPower&&r.bag.plate>0)recordFact("liftTest",false)
}


let pendingQuestUpdate="",questUpdateTimer,previousCityProgress="",previousFieldProgress="";
function signalQuestUpdate(text){
 pendingQuestUpdate=text;
 if(!modal.open)displayQuestUpdate();
}
function displayQuestUpdate(){
 if(!pendingQuestUpdate||modal.open)return;
 const tracker=document.querySelector(run?".mission":".city-log");
 const status=tracker.querySelector(".quest-update");
 document.querySelectorAll(".quest-changed").forEach(el=>el.classList.remove("quest-changed"));
 status.textContent=pendingQuestUpdate;pendingQuestUpdate="";
 clearTimeout(questUpdateTimer);
 void tracker.offsetWidth;tracker.classList.add("quest-changed");
 questUpdateTimer=setTimeout(()=>{tracker.classList.remove("quest-changed");status.textContent=""},6500);
}
function observeCityProgress(id,hint){
 const signature=id+"|"+hint;
 if(previousCityProgress&&previousCityProgress!==signature&&id&&stage(id)==="active"&&previousCityProgress.startsWith(id+"|"))signalQuestUpdate(hint);
 previousCityProgress=signature;
}
function observeFieldProgress(r,text){
 if(r.room==="reedbank"&&previousFieldProgress&&text!==previousFieldProgress)signalQuestUpdate(text);
 previousFieldProgress=r.room==="reedbank"?text:"";
}
