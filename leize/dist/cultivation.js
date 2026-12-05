"use strict";
const realms=[
 {name:"筑基",load:5,slots:1,seals:2},{name:"金丹",load:8,slots:2,seals:3},{name:"元婴",load:11,slots:2,seals:5}
];
const manuals={
 starbook:{name:"蚀月引星诀",glyph:"蚀",cost:4,qi:32,cd:10,kind:"极品 · 星轨",book:"eclipseCodex",desc:"击断周身敌人的蓄势，正在施法的目标额外受创。",bond:"astrolabe",combo:"浑天星仪共鸣可扩大星轨并回复架势。"},
 breath:{name:"听潮吐纳诀",glyph:"息",cost:1,qi:6,cd:9,kind:"山门 · 调息",desc:"平复呼吸，恢复十二点气血与十点架势。",bond:"",combo:"青岚弟子入门功法"},
 stormbook:{name:"太古鸣雷真解",glyph:"劫",cost:4,qi:29,cd:9,kind:"极品 · 破阵",book:"thunderCodex",desc:"三叠雷纹贯通邻近异兽，蓄力大妖额外受创。",bond:"sword",combo:"剑匣共鸣：雷域扩大并回复架势"},
 moonbook:{name:"九尾折光天书",glyph:"影",cost:4,qi:27,cd:10,kind:"极品 · 幻步",book:"mirrorCodex",desc:"移形留饵、照出虚相，下一次近战命中追加折光伤害。",bond:"mirror",combo:"幻机共鸣：追击可触发两次折光"},
 thunder:{name:"夔牛雷经",glyph:"雷",cost:2,qi:19,cd:5,kind:"破势",desc:"引雷击穿身边目标；对积水和浮空目标追加雷击。",bond:"sword",combo:"剑匣共鸣：雷经破势，雷铳三击引爆雷印"},
 scan:{name:"白泽识域",glyph:"瞳",cost:1,qi:12,cd:7,kind:"侦查",desc:"显影八秒，辨明九尾真身、假信标并在雷达上定位兽群。",bond:"mirror",combo:"幻机共鸣：显影时获得短暂匿踪"},
 shell:{name:"玄龟金身诀",glyph:"甲",cost:3,qi:22,cd:8,kind:"守势",desc:"结成短时护罩，并回复架势。适合在撤离前使用。",bond:"shell",combo:"甲核共鸣：护罩持续时间加倍"},
 crescent:{name:"穷奇裂锋谱",glyph:"爪",cost:3,qi:16,cd:4,kind:"追击",desc:"向面前突身撕斩，追击浮空目标可再次挑起。",bond:"sword",combo:"剑匣共鸣：延长浮空窗口"},
 phantom:{name:"青丘幻形录",glyph:"幻",cost:2,qi:18,cd:8,kind:"诱敌",desc:"留下诱饵引走追猎者，自身暂时隐去。",bond:"mirror",combo:"幻机共鸣：诱饵与匿踪延长"},
 pulse:{name:"回潮震脉篇",glyph:"潮",cost:3,qi:23,cd:6,kind:"控场",desc:"鸣响环形脉冲，震退并压制近身异兽。",bond:"shell",combo:"甲核共鸣：命中可修复架势"}
};
const artifacts={
 astrolabe:{name:"浑天星仪",glyph:"枢",cost:3,mat:"jade",desc:"显影五秒，星盘震击近处敌人并短暂护身。"},
 sword:{name:"雷鼓磁轨剑匣",glyph:"刃",cost:2,desc:"御出连环飞剑，优先追击浮空目标。",mat:"bone"},
 mirror:{name:"九尾幻机",glyph:"镜",cost:2,desc:"放出假身吸引追猎，并显示镜像相位。",mat:"nerve"},
 shell:{name:"玄龟重甲核",glyph:"盾",cost:3,desc:"展开护罩，恢复格挡架势。",mat:"plate"}
};
const arms={
 edge:{name:"匣中短刃",glyph:"刃",cost:0,mat:"",desc:"灵匣配发的近身兵器，三式斩与挑空收势利落。"},
 claw:{name:"穷奇爪刃",glyph:"爪",cost:1,mat:"bone",desc:"背刺或追打浮空目标加伤八点。以裂锋谱衔接浮空，返还六点灵力。"},
 whip:{name:"巴蛇脊鞭",glyph:"鞭",cost:1,mat:"hide",desc:"三式斩的攻击距离更远，命中轻型目标可拉近。识域显影中的目标会被缠住片刻。"}
};
const seals={
 spark:{name:"山海雷符",glyph:"敕",mat:"ore",desc:"近域落雷，打断正在蓄势的异兽。"},
 mist:{name:"山海雾符",glyph:"隐",mat:"herb",desc:"消隐三秒并抹除枪声余响，可在撤离前使用。"},
 calm:{name:"镇兽符",glyph:"镇",mat:"seal",desc:"镇压附近异兽、解除狐影，并打断大妖蓄势。"}
};
function readPractice(raw){
 const v=raw&&typeof raw==="object"?raw:{};
 const count=(n,max=9999)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,max):0;
 const list=Array.isArray(v.known)?v.known:[];
 const known=[...new Set(["thunder","scan",...list.filter(k=>Object.hasOwn(manuals,k))])];
 const forged=["edge",...(Array.isArray(v.forged)?v.forged.filter(k=>k==="claw"||k==="whip"):[])];
 return {known,attunedStars:v.attunedStars===true,forged:[...new Set(forged)],arm:forged.includes(v.arm)?v.arm:"edge",main:known.includes(v.main)?v.main:"thunder",sub:known.includes(v.sub)&&v.sub!==v.main?v.sub:"",
  artifact:Object.hasOwn(artifacts,v.artifact)&&(v.artifact!=="astrolabe"||v.attunedStars===true)?v.artifact:"sword", levels:Object.fromEntries(Object.keys(artifacts).map(k=>[k,count(v.levels?.[k],2)])),
  seal:Object.hasOwn(seals,v.seal)?v.seal:"spark",stock:Object.fromEntries(Object.keys(seals).map(k=>[k,v.stock?count(v.stock[k]):k==="spark"?2:1])),
  insight:count(v.insight),ascension:v.ascension===true}
}
function realm(){if(!licensed())return saved.origin.phase?{name:"练气",load:2,slots:1,seals:0}:{name:"凡人",load:0,slots:0,seals:0};return realms[saved.rank]||realms[0]}
function loadCost(p=saved.practice){if(!licensed())return saved.origin.phase?1:0;return arms[p.arm].cost+artifacts[p.artifact].cost+manuals[p.main].cost+(manuals[p.sub]?.cost||0)}
function restoreLoadout(){const p=saved.practice;if(realm().slots<2||loadCost(p)>realm().load||p.sub===p.main)p.sub="";if(loadCost(p)>realm().load)p.main="scan"}
function resonance(id){return manuals[id]?.bond===saved.practice.artifact&&saved.wear<3}
function lessonCost(id){return ["phantom","pulse"].includes(id)?2:1}
function startPractice(r,entry){
 const p=saved.practice;r.sealType=p.seal;r.sealCount=Math.min(realm().seals,p.stock[p.seal]);p.stock[p.seal]-=r.sealCount;
 r.advanced=entry==="forest"&&!r.expedition&&p.ascension;if(r.advanced)p.ascension=false;
 r.duel={combo:0,chain:0,lock:0,block:false,parry:0,brace:65,blockCD:0,manual:[0,0],relic:0,seal:0,scan:0,lure:null,omens:[],wards:0,pressure:0};
}
function raidInsight(r){return 1+Number(r.harvested>0)+Number(r.kills>0)+Number(!!(r.bossDown||r.foxDown))}
function settlePractice(success,r){
 const p=saved.practice;if(success){p.stock[r.sealType]+=r.sealCount;p.insight+=raidInsight(r);if(r.advanced)p.ascension=true}
}
let scrollTab="meridian",scrollMessage="";
function sigil(g){return '<span class="insignia" aria-hidden="true">'+g+'</span>'}
function sealButton(op,label,disabled=false){return '<button class="edict" data-act="cult:'+op+'" '+(disabled?'disabled':'')+'>'+label+'</button>'}
function leafCard(g,title,tag,desc,actions,chosen=false){return '<article class="leaf-card '+(chosen?"inscribed":"")+'">'+sigil(g)+'<div><small>'+tag+'</small><h3>'+title+'</h3><p>'+desc+'</p></div><div class="leaf-actions">'+actions+'</div></article>'}
function progressCard(){
 const p=saved.practice,rank=saved.rank;
 const goal=rank===0?'在洞府静修蒲团用雷灵晶×3、雷鸣妖丹×1备供，再进雷泽前庭渡劫。':rank===1?'收齐幻神经晶×1、功法残页×2、雷鸣妖丹×1，在此封装婴引，再去青丘北面的镜树坛守阵。':'元婴已成，可同时运转两部秘籍，符匣扩至五枚。';
 return '<p>历练 '+discipleLevel()+' 级 · '+roots[saved.origin.root].name+'　'+btn('training','查看修行录')+'</p><p>'+(['六级试印 · 机坊静默通电后随货梯撤回','九级试印 · 同局照镜、击败九尾并成功撤离','心魔试炼已过'][rank])+'</p><div class="realm-steps">'+realms.map((r,i)=>'<div class="'+(rank===i?'now':i<rank?'passed':'')+'"><b>'+r.name+'</b><small>'+r.load+' 脉 · '+r.slots+' 功位</small></div>').join("")+'</div><p>'+goal+'</p>'+
 (rank===1?sealButton("ascend",p.ascension?"婴引已封装":"封装镜树婴引",!canTemperSoul()||p.ascension||saved.nerve<1||saved.folio<2||saved.core<1):"")+
 '<div class="meridian-layout"><div class="meridian-ring"><small>经脉承载</small><b>'+loadCost()+'<i> / '+realm().load+'</i></b><span>'+realm().name+'</span></div><div>'+[artifacts[p.artifact],arms[p.arm],manuals[p.main],manuals[p.sub]].filter(Boolean).map(x=>'<div class="node-link">'+sigil(x.glyph)+'<b>'+x.name+'</b><span>'+x.cost+' 脉</span></div>').join("")+'</div></div><p>装备的法宝与秘籍共享经脉。超过四脉的部分在禁区增加灵压，异兽更容易察觉。主功按 Z，副功按 X。</p>'
}
function cultivationPanel(tab=scrollTab,msg=""){
 if(run)return;scrollTab=tab;scrollMessage=msg;
 const p=saved.practice,tabs={meridian:"经络",manuals:"藏经",relics:"命器",arms:"兵装",seals:"符台"};
 let body="";
 if(tab==="meridian")body=progressCard();
 if(tab==="manuals")body='<div class="leaf-cards">'+Object.entries(manuals).map(([id,m])=>{
  const known=p.known.includes(id),cost=lessonCost(id),main=p.main===id,sub=p.sub===id;
  let acts=known?sealButton("main:"+id,main?"主功 · Z":"设为主功",main)+(realm().slots>1&&!main?sealButton(sub?"remove":"sub:"+id,sub?"卸下副功":"设为副功"):""):m.book?sealButton("learn:"+id,"参悟整卷 · "+(id==="starbook"?"蚀月浮京":id==="stormbook"?"天鼓禁炉":"九尾镜宫"),!questItems(m.book)||!p.insight):sealButton("learn:"+id,"研习 · 残页×"+cost+" 感悟×1",saved.folio<cost||!p.insight);
  return leafCard(m.glyph,m.name,(main?"主功 Z":sub?"副功 X":known?"已习得":"待研习")+" · "+m.kind,m.desc+'<br><span class="manual-values">灵力 '+m.qi+"　冷却 "+m.cd+" 秒　占用 "+m.cost+" 脉</span>"+(m.bond?"<br>"+m.combo:""),acts,main||sub)
 }).join("")+'</div>';
 if(tab==="relics")body='<p>局内按 C 御器。命器随神魂归来；破损达三层时共鸣暂闭，可用雷灵晶修复。</p><div class="leaf-cards">'+Object.entries(artifacts).map(([id,a])=>leafCard(a.glyph,a.name,a.cost+" 脉 · 铭刻 "+p.levels[id]+"/2",a.desc+" 每层铭刻增强御器。",sealButton("bind:"+id,p.artifact===id?"已契合":id==="astrolabe"&&!p.attunedStars?"契合 · 需浑天星仪":"契合",p.artifact===id||id==="astrolabe"&&!p.attunedStars&&!questItems("starDial"))+sealButton("temper:"+id,"铭刻 · "+items[a.mat].name+"×"+(p.levels[id]+1),id==="astrolabe"&&!p.attunedStars||p.levels[id]>=2||saved[a.mat]<p.levels[id]+1),p.artifact===id)).join("")+'</div>'+sealButton("repair","修复命器 · 雷灵晶×1（破损 "+saved.wear+"/3）",!saved.wear||!saved.ore);
 if(tab==="arms")body='<div class="leaf-cards">'+Object.entries(arms).map(([id,w])=>{
  const owned=p.forged.includes(id);return leafCard(w.glyph,w.name,"近战兵装 · "+w.cost+" 脉",w.desc,owned?sealButton("arm:"+id,p.arm===id?"已佩持":"佩持",p.arm===id):sealButton("forgeArm:"+id,"锻制 · "+items[w.mat].name+"×1、线圈×1",!saved[w.mat]||!saved.coil),p.arm===id)
 }).join("")+'</div>';
 if(tab==="seals")body='<p>符匣按选中的符种自动装填，上限 '+realm().seals+' 枚。按 R 祭出；撤离收回余符，阵亡遗失。</p><div class="leaf-cards">'+Object.entries(seals).map(([id,s])=>leafCard(s.glyph,s.name,"库存 "+p.stock[id]+" 枚",s.desc,sealButton("seal:"+id,p.seal===id?"已入符匣":"选入符匣",p.seal===id)+sealButton("scribe:"+id,"画符×2 · "+items[s.mat].name+"×1",!saved[s.mat])+(id==="mist"?sealButton("membrane","蜕膜制符×4",!saved.hide):""),p.seal===id)).join("")+'</div>';
 openPanel("cultivation","云川修籍司 / 行装照验",'<div class="scroll-head"><div><small>云川行箓</small><h2>修行阵盘</h2></div><div>感悟 <b>'+p.insight+'</b>　残页 <b>'+saved.folio+'</b></div></div><div class="scroll-tabs">'+Object.entries(tabs).map(([k,v])=>'<button data-act="cult:tab:'+k+'" aria-pressed="'+(tab===k)+'">'+v+'</button>').join("")+'</div>'+(msg?'<p class="scroll-feedback" role="status">'+msg+'</p>':'')+body)
}
function cultAction(a){
 if(!a.startsWith("cult:")||run)return false;
 const [,op,id]=a.split(":"),p=saved.practice;if(op==="open"){trainingPanel();return true}
 const inSkills=panelName==="skills"&&["learn","main","sub","remove"].includes(op)&&licensed();
 if(panelName!=="cultivation"&&!inSkills)return true;if(op==="tab"){if(id==="meridian")trainingPanel();else if(id==="manuals")martialFolio("manuals");else cultivationPanel(id);return true}
 let msg="";
 if(op==="learn"&&manuals[id]&&!p.known.includes(id)&&p.insight>0&&(manuals[id].book?questItems(manuals[id].book)>0:saved.folio>=lessonCost(id))){if(manuals[id].book)handOverItem(manuals[id].book,1);else saved.folio-=lessonCost(id);p.insight--;p.known.push(id);msg="经义已录入，可装配此功法。"}
 if(op==="forgeArm"&&arms[id]?.mat&&!p.forged.includes(id)&&saved[arms[id].mat]&&saved.coil){saved[arms[id].mat]--;saved.coil--;p.forged.push(id);msg="兵装已锻成，可佩持。"}
 if(["main","sub","bind","remove","arm"].includes(op)){
  const next={...p};if(op==="arm"&&p.forged.includes(id))next.arm=id;if(op==="bind"&&artifacts[id]){if(id==="astrolabe"&&!p.attunedStars&&!questItems("starDial"))return true;next.artifact=id}
  if(op==="main"&&p.known.includes(id)){next.main=id;if(next.sub===id)next.sub=""}
  if(op==="sub"&&realm().slots>1&&p.known.includes(id)&&p.main!==id)next.sub=id;
  if(op==="remove")next.sub="";
  if(loadCost(next)>realm().load)msg="经脉承载不足，先卸下副功或改用低耗命器。";
  else{if(next.artifact==="astrolabe"&&!p.attunedStars){handOverItem("starDial",1);next.attunedStars=true}Object.assign(p,next);msg="灵脉已接续。"}
 }
 if(op==="temper"&&artifacts[id]&&(id!=="astrolabe"||p.attunedStars)){const k=artifacts[id].mat,n=p.levels[id]+1;if(n<=2&&saved[k]>=n){saved[k]-=n;p.levels[id]++;msg="器纹已刻入。"}}
 if(op==="repair"&&saved.wear&&saved.ore){saved.ore--;saved.wear=0;msg="命器灵纹已修复。"}
 if(op==="membrane"&&saved.hide){saved.hide--;p.stock.mist+=4;msg="蜕膜灵纹已拓印成四张雾符。"}
 if(op==="seal"&&seals[id])p.seal=id;
 if(op==="scribe"&&seals[id]&&saved[seals[id].mat]>0){saved[seals[id].mat]--;p.stock[id]+=2;msg=seals[id].name+"×2 入库。"}
 if(op==="ascend"&&canTemperSoul()&&saved.rank===1&&!p.ascension&&saved.nerve&&saved.folio>=2&&saved.core){saved.nerve--;saved.folio-=2;saved.core--;p.ascension=true;msg="婴引已封装，仅在前往青丘时携带。"}
 save();if(inSkills)martialFolio(martialTab,id||martialPick,msg);else cultivationPanel(scrollTab,msg);return true
}

