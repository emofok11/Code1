"use strict";

const folios=[
 ["atlas","舆图","compass","N"],["bag","行装","bag","B"],["skills","武学","blade","U"],
 ["journal","任务","book","L"],["training","经脉","sigil","J"]
];
const folioId={safeBag:"bag",pack:"bag",training:"training",cultivation:"training",journal:"journal",atlas:"atlas",skills:"skills"};
const inkIcon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
function folioLinks(active){
 return folios.map(([id,name,icon,key])=>'<button data-act="folio:'+id+'" aria-label="'+name+'（'+key+'）" aria-pressed="'+(id===active)+'" title="'+name+' · '+key+'"><i>'+inkIcon(icon)+'</i><span>'+name+'</span><kbd>'+key+'</kbd></button>').join("");
}
document.getElementById("folioDock").innerHTML=folioLinks("");
function updateFolioHeader(id){
 const tab=folioId[id]||"";
 modal.classList.toggle("folio-modal",!!tab);
 $("#folioTabs").innerHTML=tab?folioLinks(tab):"";
 $("#travelMenu").open=false;
}
function openFolio(id){
 if(id==="atlas")openAtlas("world");
 if(id==="bag"){if(run?.search)endSearch();openKit()}
 if(id==="skills")skillSheet();
 if(id==="journal")journal();
 if(id==="training")trainingPanel();
}
function folioKey(e,key){
 if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.("input,select,textarea,[contenteditable=true]"))return false;
 if(modal.open&&!folioId[panelName])return false;
 if(key==="escape"&&modal.open){e.preventDefault();if(!e.repeat)closePanel();return true}
 const tab=folios.find(f=>f[3].toLowerCase()===key);
 if(!tab)return false;
 e.preventDefault();
 if(!e.repeat){if(modal.open&&folioId[panelName]===tab[0])closePanel();else openFolio(tab[0])}
 return true;
}
const stamp=(text)=>'<small class="folio-stamp">'+text+'</small>';
const folioTitle=(heading,caption)=>'<div class="folio-title"><h2>'+heading+'</h2>'+(caption?'<span>'+caption+'</span>':'')+'</div>';
const rulehead=text=>'<h3 class="folio-rule">'+text+'</h3>';
const artName=id=>items[id]?.name||id;
const pickTab=(action,label,current)=>'<button class="folio-tab" aria-pressed="'+current+'" data-act="'+action+'">'+label+'</button>';

const clueWords=["第七道湿痕","西滩的旧筐","桐木网浮","两块桐浮","芦花渡","旧鱼篓","听潮吐纳诀","问脉石","石心","铜缆","旧祠","铜铃","第七拍","二十一时十七分","21:18","复位栏","静默送电","轮值簿","潮尺","北哨","旧阀","监造密库","藏契匣","摆渡灯","东岭关","山门灯","底单","镜树坛","回流泵"];
const cluePattern=new RegExp(clueWords.join("|"),"g");
function clueInk(text){return text.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replace(cluePattern,w=>'<mark>'+w+'</mark>')}
let storyShot=null;
function storyCameraPose(){
 if(!storyShot)return null;
 const now=performance.now(),s=storyShot;
 let t=Math.min(1,(now-s.start)/430);
 t=t*t*(3-2*t);
 if(s.end!=null){const e=Math.min(1,(now-s.end)/320);if(e>=1){storyShot=null;return null}t=s.exitBlend*(1-e*e*(3-2*e))}
 return {...s,t};
}
function storyBeat(id){
 const states=Object.keys(contracts).filter(k=>contracts[k].giver===id&&(obtainable(k)||stage(k)==="active")).map(k=>k+(ready(k)?"+":stage(k)==="active"?"=":"!"));
 for(const [k,q] of Object.entries(contracts))if(stage(k)==="active"&&q.goals.some(g=>g.where===id&&!met(k,g)))states.push(k+"?");
 return states.join(",")||"greet";
}
function beginStoryCamera(who){
 if(people[who]){
  const signature=storyBeat(who);
  if(saved.story.heard[who]!==signature){saved.story.heard[who]=signature;save()}
 }
 if(storyShot?.who===who&&storyShot.scene===city.area&&storyShot.end==null)return;
 const p=city.p,n=locationIndex[who].spot;
 // Bias towards the street-facing side; keep the two silhouettes apart in depth.
 const preset={station:-1.32,bureau:.10,market:-.22,tea:.12,hill:-.13,village:-.12};
 let yaw=preset[city.area]??-.06;
 if(Math.abs((p.x-n.x)*Math.cos(yaw)-(p.y-n.y)/.61*Math.sin(yaw))<22)yaw+=.48;
 storyShot={who,scene:city.area,x:(p.x+n.x)/2,y:(p.y+n.y)/2,yaw,start:performance.now()};
 city.talkLatch=who;p.moving=false;city.goal=null;
}
function releaseStoryCamera(){
 if(!storyShot||storyShot.end!=null)return;
 storyShot.exitBlend=storyCameraPose()?.t||0;storyShot.end=performance.now();
}
function nearbyStory(){
 if(modal.open||!city)return false;
 if(city.talkLatch){
  const prior=locationIndex[city.talkLatch]?.spot;
  if(!prior||dist(city.p,prior)>=96)city.talkLatch="";
 }
 const deliberate=city.hint||city.goal?.endNode?.id;
 const npc=roomsCity[city.area].spots.filter(s=>s.kind==="npc"&&people[s.id]&&s.id!==city.talkLatch&&(!deliberate||deliberate===s.id)&&dist(city.p,s)<=57&&atCounter(s.id)).sort((a,b)=>dist(a,city.p)-dist(b,city.p))[0];
 if(!npc||saved.story.heard[npc.id]===storyBeat(npc.id))return false;
 interactCity(npc);return true;
}

function characterColumns(cargo,field){
 const p=saved.practice,o=saved.origin,armor=kitArmor[saved.kit.armor],charm=field?run.charm:saved.kit.charm;
 const base=(o.reedArt?4:0)+(o.root==="metal"?3:0);
 const stats=[["气血",(field?Math.ceil(run.p.hp):hpMax)+" / "+hpMax],["灵力",qiMax()?(field?Math.floor(run.p.qi):qiMax())+" / "+qiMax():"未引气"],["架势",(field?Math.ceil(run.duel.brace):65)+" / 65"],["三式斩",[17,21,30].map(v=>v+base).join(" · ")],["受击减伤",armor.def+(charm?3:0)],["经脉承载",loadCost()+" / "+realm().load]];
 const details=stats.map(([title,val])=>'<div><dt>'+title+'</dt><dd>'+val+'</dd></div>').join("");
 const worn=field?'<dl class="stat-list">'+[["兵器",licensed()?arms[p.arm].name:"补网短刀"],["护具",armor.name],["主功",o.phase?manuals[p.main].name:"尚未引气"],["背包",currentPack().name]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join("")+'</dl>':loadoutHtml();
 return '<div class="character-spread"><section class="person-stats">'+rulehead("人物属性")+'<div class="person-identity">'+portraitArt("hero")+'<strong>'+identityName()+'</strong><small>'+realm().name+' · 历练 '+discipleLevel()+' 级</small></div><dl class="stat-list">'+details+'</dl><p>'+ (roots[o.root]?.name||"灵根未测")+'　·　历练 '+o.xp%30+' / 30</p></section><section>'+rulehead("穿戴装备")+worn+'</section><section class="folio-cargo">'+rulehead("随身行囊")+cargo+'</section></div>';
}
function characterKit(root,msg){
 const store=storeStage(),k=saved.kit;
 const bank=canAccessStock()?'<section class="bank-strip"><div><b>'+store.name+'</b><small>'+warehouseSpace()+' / '+store.cap+' 格</small></div>'+btn("bankAll","背包一键寄存",!k.carry.length)+'<div class="kit-stock">'+stockItemsHtml()+'</div></section>':mode==="city"?'<div class="bank-strip"><b>雾溪村 · 家中木箱</b>'+btn("guide:cottageChest","回家存取")+'</div>':"";
 root.innerHTML=folioTitle("人物行装",mode==="city"?roomsCity[city.area].name:"安全区")+characterColumns(bagHtml(),false)+bank+'<p class="kit-msg" role="status">'+(msg||"拖动摆放，R 旋转。右键或长按物品可查看操作。")+'</p><details class="folio-notes"><summary>背包来源与营造</summary><div class="kit-catalog">'+packTypes.map((b,i)=>'<article>'+kitArt(i)+'<b>'+b.name+'</b><small>'+b.cells+' 格 · '+b.source+'</small></article>').join("")+'</div>'+btn("forgeCase","铸监造匣 · 20 铢、线圈 ×1",k.caseForged||!stationBuilt("forge")||saved.coins<20||!saved.coil)+btn("forgeArmor","制巡渠鳞甲 · 铁板 ×2、雷骨 ×1",k.plate||!stationBuilt("forge")||saved.plate<2||!saved.bone)+'</details>';
 mountInventoryArt(root);
}

let martialTab="moves",martialPick="";
function martialFolio(tab="moves",pick="",message=""){
 const p=saved.practice,skills=playerSkills(),rank=realm();
 const known=id=>p.known.includes(id)&&saved.origin.phase>0;
 const moves=skills.filter(s=>!["main","sub"].includes(s.id));
 const reed={id:"reedArt",name:"芦刀势",glyph:"芦",status:saved.origin.reedArt?"常驻刀势":"浅滩抄本",info:"以芦叶起势收刀，三式斩每击额外造成 4 点伤害。"};
 let cards;
 if(tab==="moves")cards=moves.map(s=>({...s,status:s.role}));
 else if(tab==="manuals")cards=Object.entries(manuals).filter(([id])=>known(id)).map(([id,m])=>({...m,id,info:m.desc,status:p.main===id?"主功 · Z":p.sub===id?"副功 · X":"已习得"}));
 else cards=[...(saved.origin.reedArt?[]:[reed]),...Object.entries(manuals).filter(([id])=>!known(id)).map(([id,m])=>({...m,id,info:m.desc,status:m.book?"封境秘卷":id==="breath"?"山门传授":"残页研习"}))];
 if(tab==="manuals"&&saved.origin.reedArt)cards.push(reed);
 const sel=cards.find(v=>v.id===pick)||cards[0];martialTab=tab;martialPick=sel?.id||"";
 const slots=(rank.slots?[["主功",p.main,"Z"],...(rank.slots>1?[["副功",p.sub,"X"]]:[])]:[]).map(([lab,id,key])=>'<div class="equipped-slot"><small>'+lab+' <kbd>'+key+'</kbd></small><b>'+(manuals[id]?.name||"空功位")+'</b></div>').join("");
 const tabs=[["moves","身法与攻防"],["manuals","已习功法"],["books","待研秘笈"]].map(([id,n])=>pickTab("martial:"+id,n,tab===id)).join("");
 const tile=v=>'<button class="art-card" data-act="martial:'+tab+':'+v.id+'" aria-pressed="'+(v===sel)+'"><i>'+skillIcon(v)+'</i><span><small>'+v.status+'</small><b>'+v.name+'</b>'+(v.key?'<em>'+v.key+'　·　'+skillCost(v)+'</em>':'')+'</span></button>';
 let detail="";
 if(sel){
  const m=manuals[sel.id];let actions="",source="";
  if(sel.id==="reedArt"){source=saved.origin.reedArt?"刀势已融入三式斩，随身生效。":"寒溪浅滩的鱼篓与溪兽有机会留下抄本。寄存后研读。";if(!saved.origin.reedArt&&!run)actions=btn("folioReed","研读芦刀抄本 · 库存 "+saved.reedBook,!saved.reedBook)}
  else if(m){
   if(known(sel.id)){if(licensed()&&!run)actions=sealButton("main:"+sel.id,p.main===sel.id?"主功已装配":"装为主功",p.main===sel.id)+(rank.slots>1&&p.main!==sel.id?sealButton(p.sub===sel.id?"remove":"sub:"+sel.id,p.sub===sel.id?"卸下副功":"装为副功"):"")}
   else if(sel.id==="breath")source="在青岚山门完成「借一盏山门灯」后，由迟砚传授。";
   else{
    const n=lessonCost(sel.id),cost=m.book?artName(m.book)+" ×1":"功法残页 ×"+n;
    source=(m.book?"持专票挑战"+(sel.id==="stormbook"?"天鼓禁炉":"九尾镜宫")+"，首领有机会留下整卷。":"带回残页并安全撤离可积累研习所需的感悟。")+"研习需"+cost+"、感悟 ×1。";
    if(!licensed())source+="筑基后可研习。";else if(!run)actions=sealButton("learn:"+sel.id,"研习此卷",p.insight<1||(m.book?!saved[m.book]:saved.folio<n));
   }
  }
  const state=tab==="moves"&&run?skillReadiness(sel,run):null;
  detail='<aside class="folio-detail">'+stamp(sel.status)+'<h3>'+sel.name+'</h3><p>'+sel.info+'</p><dl class="stat-list">'+(sel.key?'<div><dt>招式键位</dt><dd>'+sel.key+'</dd></div>':'')+(sel.qi!=null?'<div><dt>灵力消耗</dt><dd>'+sel.qi+'</dd></div>':'')+(sel.cd?'<div><dt>冷却</dt><dd>'+sel.cd+' 秒</dd></div>':'')+(m?'<div><dt>经脉承载</dt><dd>'+m.cost+' 脉</dd></div>':'')+'</dl>'+(m?.bond?'<p class="muted">'+m.combo+(resonance(sel.id)&&licensed()?" · 已共鸣":"")+'</p>':'')+(state?'<p>'+state.text+'</p>':'')+(source?'<p>'+source+'</p>':'')+actions+'</aside>';
 }
 openPanel("skills","武学",folioTitle("武学","感悟 "+p.insight+"　/　残页 "+saved.folio)+'<div class="folio-tabs">'+tabs+'</div><section class="equipped-strip"><div class="equipped-slot"><small>随身兵器</small><b>'+(licensed()?arms[p.arm].name:"补网短刀")+'</b></div>'+slots+'<small>承载 '+loadCost()+' / '+rank.load+'</small></section><div class="martial-spread"><div class="art-grid">'+(cards.map(tile).join("")||(tab==="books"?'<p>卷中所载功法均已习得。</p>':'<p>拜入青岚山门后，迟砚会传授第一部吐纳诀。</p>'))+'</div>'+detail+'</div>'+(message?'<p role="status">'+message+'</p>':''));
}


function breakthroughChecks(){
 const o=saved.origin;
 if(!o.phase)return [["渡口见证",stage("fang")==="done"],["听潮院测根",!!o.root],["拜入青岚",stage("rootcall")==="done"]];
 if(!licensed())return [["历练 "+discipleLevel()+" / 4 级",discipleLevel()>=4],["渡口热汤",stage("broth")==="done"],["古祠听铃",o.bell],["交还渡铃拓印",stage("bridgeOath")==="done"]];
 if(saved.rank===0)return [["历练 "+discipleLevel()+" / 6 级",discipleLevel()>=6],["静默货梯试印",o.quiet],["蒲团备供",!!(run?.trial||saved.trial)]];
 if(saved.rank===1)return [["历练 "+discipleLevel()+" / 9 级",discipleLevel()>=9],["镜树试印",o.mirror],["封装婴引",!!(saved.practice.ascension||run?.advanced)]];
 return [["镜树守阵",true],["元婴已成",true]];
}
function meridianFolio(selected="root"){
 const o=saved.origin,p=saved.practice,r=realm(),cityGuide=id=>mode==="city"?btn("guide:"+id,"循路前往"+locationIndex[id].spot.title):"";
 const gear=id=>licensed()&&!run?btn("meridianCraft:"+id,"查看"+({arms:"兵装",relics:"命器",seals:"符台",meridian:"突破条件"})[id]):"";
 const advance=!o.phase?"去青岚山门见迟砚，在问脉石前听见自己的第一息。":!licensed()?"完成「无人敲响的渡铃」，带渡铃拓印与雾芽草回山。":saved.rank===0?"历练六级，随静默送电的货梯撤回。备齐雷灵晶与雷鸣妖丹，到洞府蒲团备供，再赴前庭渡劫。":saved.rank===1?"历练九级，在同次行动中照镜、击败九尾并撤离。封装婴引后去青丘镜树坛守阵。":"镜树心魔试炼已过。两处功位可同时运行，符匣可纳五枚。";
 const nodes=[
  ["root","根","灵根",roots[o.root]?.name||"尚未测定",o.root?roots[o.root].effect+"。金丹后携无相髓珠到问脉石，可选择改感另一种灵根。":"获迟砚准许后，将手放在听潮院东侧的问脉石上。",cityGuide(o.root||stage("rootcall")==="active"?"rootStone":"hillmaster")],
  ["realm","境","境界",r.name,advance,gear("meridian")],
  ["main","主","主功",o.phase?manuals[p.main].name:"尚未引气",o.phase?manuals[p.main].desc+" 占用 "+manuals[p.main].cost+" 脉。":"拜入山门后，主功随身法一同运转。",btn("martial:manuals","查看已习功法")],
  ["sub","辅","副功",r.slots<2?"金丹开放":manuals[p.sub]?.name||"空功位",r.slots<2?"修至金丹开第二功位，两部功法共用经脉承载。":(manuals[p.sub]?.desc||"可装入一部与主功不同的已习功法。"),btn("martial:manuals","查看已习功法")],
  ["relic","器","命器",licensed()?artifacts[p.artifact].name:"筑基开放",licensed()?artifacts[p.artifact].desc+" 占用 "+artifacts[p.artifact].cost+" 脉。":"持山门灯入城后，可选定命器，并与同源功法共鸣。",gear("relics")],
  ["arm","兵","兵装",licensed()?arms[p.arm].name:"补网短刀",licensed()?arms[p.arm].desc:"渔户的随身刀。可借芦刀势改善三式斩的伤害。",gear("arms")]
 ];
 const node=nodes.find(v=>v[0]===selected)||nodes[0],idx=licensed()?2+saved.rank:o.phase?1:0;
 const witness=node[0]==="realm"?'<ul class="witness">'+breakthroughChecks().map(([name,complete])=>'<li><b>'+(complete?"✓":"◇")+'</b>'+name+'</li>').join("")+'</ul>':"";
 const buttons=nodes.map((v,i)=>'<button class="pulse-pin pulse-'+i+'" data-act="pulseNode:'+v[0]+'" aria-pressed="'+(v===node)+'"><i>'+v[1]+'</i><span>'+v[2]+'</span></button>').join("");
 openPanel("training","经脉",folioTitle("经脉内景",identityName()+" · 历练 "+discipleLevel()+" 级")+'<div class="pulse-layout"><div class="pulse-chart"><div class="pulse-orbit"></div><img src="'+artSource("meditation.webp")+'" alt="主角结印静坐"><div class="pulse-caption"><b>'+r.name+'</b><small>经脉承载　'+loadCost()+' / '+r.load+'</small></div>'+buttons+'</div><aside class="folio-detail">'+stamp(node[2])+'<h3>'+node[3]+'</h3><p>'+node[4]+'</p>'+witness+node[5]+rulehead("修行境次")+'<ol class="realm-timeline">'+["凡人","练气","筑基","金丹","元婴"].map((v,i)=>'<li class="'+(i===idx?"current":i<idx?"past":"")+'">'+v+'</li>').join("")+'</ol><p>'+(node[0]==="realm"?"":advance)+'</p>'+(licensed()&&!run?gear("seals"):"")+'</aside></div>');
}

let ledgerGroup="open",ledgerId="";
function questFolio(group="open",id="",line=""){
 const groups={open:"当前",done:"已完成",future:"待解锁"};
 const entries=Object.entries(contracts).filter(([k,q])=>stage(k)||(licensed()?(!saved.origin.legacy||!["origins","riverwork","pilgrim"].includes(q.line)):["origins","riverwork","pilgrim"].includes(q.line)));
 const classify=k=>stage(k)==="done"?"done":stage(k)==="active"||obtainable(k)?"open":"future";
 const sorted=entries.filter(([k])=>classify(k)===group).sort(([a],[b])=>Number(b===saved.story.tracked)-Number(a===saved.story.tracked)||Number(stage(b)==="active")-Number(stage(a)==="active"));
 const selected=sorted.find(([k])=>k===id)||sorted.find(([,q])=>q.line===line)||sorted[0];ledgerGroup=group;ledgerId=selected?.[0]||"";
 const status=k=>stage(k)==="done"?"已完成":ready(k)?"可交付":stage(k)==="active"?"进行中":obtainable(k)?"可接取":"待解锁";
 const filters=Object.entries(groups).map(([k,v])=>pickTab("ledgerGroup:"+k,v+" "+entries.filter(([id])=>classify(id)===k).length,k===group)).join("");
 let detail='<div class="empty-ledger">此页尚无任务记录</div>';
 if(selected){
  const [k,q]=selected,npc=people[q.giver],last=stage(k)==="done",current=stage(k)==="active",first=q.goals.findIndex(g=>!met(k,g));
  const req=[q.after,...(q.requires||[])].filter(Boolean);
  const steps=q.goals.map((g,i)=>{
   const done=last||(current&&met(k,g)),v=locationIndex[g.where],text=g.item?"交付"+artName(g.item)+"　"+(last?g.count:Math.min(saved[g.item]||0,g.count))+"/"+g.count:g.label;
   const loc=v?roomsCity[v.area].name+" · "+v.spot.title:({raidGarden:"东堤药街出城，前往百草药圃",raidTrace:"雷泽机坊 · 配电台",raidWorks:"雷泽机坊",raidLift:"雷泽机坊 · 货梯"})[g.where]||"随任务线索前往调查";
   return '<details class="quest-step" '+(i===first&&!last?"open":"")+'><summary><i>'+(done?"✓":"◇")+'</i>'+text+'</summary><p>'+loc+'</p></details>';
  }).join("");
  const buttons=group==="open"?(current?btn("ledgerTrack:"+k,k===saved.story.tracked?"正在追踪":"设为追踪",k===saved.story.tracked):"")+(mode==="city"?btn("ledgerGuide:"+k,current&&carriedGoal(nextGoal(k))?"打开行囊寄存":"前往"+(ready(k)?"交付人":current?"当前目标":"委托人")):""):"";
  detail='<article class="quest-leaf">'+stamp(status(k))+'<small>'+storyLines[q.line]+'</small><h3>'+q.title+'</h3><div class="quest-sign">'+npc.name+'　·　'+npc.role+(q.level?"　/　历练 "+q.level+" 级":"")+'</div><p>'+clueInk(last?q.outro:q.intro)+'</p>'+rulehead("行事记录")+steps+(req.length?'<p class="quest-deps">前置　'+req.map(v=>(stage(v)==="done"?"✓ ":"◇ ")+contracts[v].title).join("　")+'</p>':'')+'<p class="quest-reward">报酬　'+rewardText(q)+'</p><div class="ledger-actions">'+buttons+'</div></article>';
 }
 openPanel("journal","任务手册",folioTitle("任务手册","委托与见闻")+'<div class="journal-spread"><aside class="quest-index"><div class="folio-tabs">'+filters+'</div>'+sorted.map(([k,q])=>'<button class="ledger-entry" data-act="ledgerSelect:'+k+'" aria-pressed="'+(k===ledgerId)+'"><small>'+storyLines[q.line].split(" · ")[0]+'　·　'+status(k)+'</small><b>'+q.title+'</b>'+(saved.story.tracked===k?'<i aria-label="追踪中">◆</i>':'')+'</button>').join("")+'</aside>'+detail+'</div>');
}
function folioAction(a){
 const [op,id,arg]=a.split(":");
 if(op==="folio"&&folios.some(f=>f[0]===id)){openFolio(id);return true}
 if(op==="atlasControl"||op==="atlasPin"){if(panelName==="atlas")atlasControl(op,id);return true}
 if(op==="martial"&&["moves","books","manuals"].includes(id)&&(panelName==="skills"||panelName==="training")){martialFolio(id,arg);return true}
 if(op==="folioReed"&&panelName==="skills"&&!run){if(saved.reedBook&&!saved.origin.reedArt){saved.reedBook--;saved.origin.reedArt=true;save();martialFolio("manuals","reedArt","已习得芦刀势。")}return true}
 if(op==="pulseNode"&&panelName==="training"){meridianFolio(id);return true}
 if(op==="meridianCraft"&&panelName==="training"&&licensed()&&!run&&["meridian","relics","arms","seals"].includes(id)){cultivationPanel(id);return true}
 if(panelName==="journal"){
  if(op==="ledgerGroup"&&["open","done","future"].includes(id)){questFolio(id);return true}
  if(op==="ledgerSelect"&&contracts[id]){questFolio(ledgerGroup,id);return true}
  if(op==="ledgerTrack"&&stage(id)==="active"){saved.story.tracked=id;save();questFolio("open",id);if(mode==="city")refreshCityHud(true);return true}
  if(op==="ledgerGuide"&&contracts[id]&&mode==="city"){followQuest(id);return true}
 }
 return false;
}
