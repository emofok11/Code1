"use strict";
const foundations={
 claim:{name:"雷隐洞府",cost:{coins:20,ore:1},use:"立下界桩后，洞府归阵会认得你的气息。"},
 store:{name:"洞府库房",cost:{coins:6,floatwood:2},use:"立柜挂牌，可以出售藏品、购入雷灵晶。"},
 altar:{name:"静修蒲团",cost:{coins:10,herb:2},use:"静养道伤、转修道统，为金丹渡劫准备供物。"},
 lab:{name:"百草丹炉",needs:"altar",cost:{coins:12,herb:3,moss:1},use:"架好冷凝管，可以把撤离带回的药材炼成回春丹。"},
 forge:{name:"地火锻炉",needs:"store",cost:{coins:16,ore:2,coil:1},use:"接入地火，可强化雷铳、修复剑匣和制作行箱。"},
 depart:{name:"出山阵",needs:"forge",cost:{coins:22,coil:1,ore:1},use:"在洞府内直接启程前往雷泽前庭。"}
};
function readEstate(raw){
 if(raw.estate){
  const owned=raw.estate.owned===true,built=Array.isArray(raw.estate.built)?raw.estate.built:[];
  return {owned,built:owned?Object.keys(foundations).filter(id=>id!=="claim"&&built.includes(id)):[]};
 }
 const built=[];
 if(raw.weapon>0)built.push("store","forge");
 if(raw.rank>0||raw.trial)built.push("altar");
 return {owned:built.length>0,built};
}
function stationBuilt(id){return id==="toCity"||saved.estate.built.includes(id)}
function stationTitle(s){return stationBuilt(s.id)?s.title:s.title+" · 待建"}
function estateEligible(id){
 const spec=foundations[id];
 return licensed()&&(!spec.needs||stationBuilt(spec.needs))&&Object.entries(spec.cost).every(([k,n])=>saved[k]>=n);
}
function foundationPanel(id){
 const spec=foundations[id],claim=id==="claim",near=atCounter("toDen");
 const needs=Object.entries(spec.cost).map(([k,n])=>'<span class="'+(saved[k]>=n?"enough":"missing")+'">'+(k==="coins"?"灵铢":items[k].name)+' <b>'+saved[k]+' / '+n+'</b></span>').join("");
 const prereq=claim?(licensed()?"筑基通行灯已验":"须完成青岚山门课业，取得筑基通行灯"):spec.needs?"前置设施 · "+foundations[spec.needs].name+(stationBuilt(spec.needs)?"（已建）":"（待建）"):"已立洞府界桩";
 const sequence=claim?"<p>入府后可先建库房或蒲团。库房通向锻炉和出山阵，蒲团通向丹炉；南侧山门可随时回城。</p>":"";
 const control=claim&&!near&&licensed()?btn("estateGuide","前往南渠广场归阵"):btn("construct:"+id,claim?"立桩开辟":"交付材料并建造",!estateEligible(id)||(claim&&!near));
 openPanel("foundation","云川营造司 / "+(claim?"洞籍":"工位"),'<h2>'+spec.name+'</h2><p>'+spec.use+'</p><p>'+prereq+'</p><div class="estate-cost">'+needs+'</div>'+sequence+'<p>桐木网浮取自寒溪浅滩，药材取自东堤药圃，灵晶与线圈可从雷泽或机造坊带回。绛九在九尾商街收购余货。</p><div class="modalactions">'+control+btn("close","稍后再来")+'</div>');
}
function estateAction(a){
 if(a==="estateGuide"&&panelName==="foundation"&&!run&&licensed()){
  closePanel();if(mode!=="city")enterCity("street");guideTo("toDen");return true;
 }
 if(!a.startsWith("construct:"))return false;
 const id=a.slice(10);
 if(panelName!=="foundation"||!Object.hasOwn(foundations,id)||run)return true;
 if(id==="claim"?saved.estate.owned||!atCounter("toDen"):mode!=="den"||!saved.estate.owned||stationBuilt(id)||nearestStation()?.id!==id)return true;
 if(!estateEligible(id)){foundationPanel(id);return true}
 for(const [k,n] of Object.entries(foundations[id].cost))saved[k]-=n;
 if(id==="claim")saved.estate.owned=true;else saved.estate.built.push(id);
 save();if(id==="claim")enterDen("street");else openStation(stations.find(s=>s.id===id),"工位已建成，现在可以使用。");
 return true;
}
