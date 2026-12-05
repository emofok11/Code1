"use strict";
const denLayout={};
const denCityGate={id:"toCity",title:"山门 · 返回云川城",x:810,y:755,tip:"通往南渠广场北侧的洞府归阵"};
const stations=[
 {id:"forge",title:"地火锻炉",x:412,y:423,tip:"强化雷铳 · 修复剑匣"},
 {id:"lab",title:"百草丹炉",x:1241,y:416,tip:"药材炼丹 · 配制补给"},
 {id:"altar",title:"静修蒲团",x:845,y:282,tip:"道统 · 静养 · 渡劫供物"},
 {id:"store",title:"洞府库房",x:438,y:603,tip:"查看仓储 · 交易灵铢"},
 {id:"depart",title:"出山阵",x:1322,y:643,tip:"前往雷泽前庭"},
 denCityGate
];
let den=null;
function enterDen(from=""){
 if(!saved.estate.owned){foundationPanel("claim");return}
 const fromCity=from==="street";
 closePanel();endSearch();den={p:{x:denCityGate.x,y:fromCity?denCityGate.y-55:480,heading:fromCity?-Math.PI/2:1.40,face:1,walk:0,moving:false},goal:null,station:""};
 setMode("den");save();$("#denPrompt").textContent="沿南侧石径出山门，可返回云川城。";
 document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("selected",b.dataset.act==="forge"))
}
function nearestStation(){return stations.filter(s=>dist(s,den.p)<83).sort((a,b)=>dist(a,den.p)-dist(b,den.p))[0]}
function denTick(dt){
 let {dx,dy}=impulse();if(dx||dy)den.goal=null;
 const p=den.p,g=den.goal;p.moving=false;
 if(g){
  const reach=g.node===denCityGate?23:g.node?55:7;
  if(dist(p,g)<reach){if(!nextWaypoint(den)){den.goal=null;if(g.node){openStation(g.node);return}}}
  else{dx=g.x-p.x;dy=(g.y-p.y)*205/170}
 }
 let len=Math.hypot(dx,dy);if(len){const ox=p.x,oy=p.y;move(p,dx/len*205*dt,dy/len*170*dt);p.moving=dist(p,{x:ox,y:oy})>.02;if(p.moving){if(Math.abs(dx)>.1)p.face=dx>0?1:-1;p.walk+=dt*13}}
 if(p.moving&&dist(p,denCityGate)<23){openStation(denCityGate);return}
 const s=nearestStation();$("#denPrompt").textContent=s?"F · "+stationTitle(s)+"　"+(stationBuilt(s.id)?s.tip:"查看建造所需材料"):"南侧山门通往云川城 · 东侧出山阵通往雷泽";
 $("#denUse").disabled=!s
}
function drawDen(){
 const p=den.p;for(const s of stations){let color=s===denCityGate||s.id==="depart"?"#a8ebd1":"#efcb92";ring(s,color,s===denCityGate?34:21);label(s.x,s.y-20,stationTitle(s),color)}
 if(!spatial3D)drawHero(p,64);if(den.goal)ellipse(den.goal.x,den.goal.y,9,4,"#d4ffcc")
}
function selectFacility(s){
 if(!s)return;if(dist(den.p,s)<83)openStation(s);else setDestination(den,den.p,s,s)
}
function openStation(s,msg=""){
 if(mode!=="den"||!s||dist(den.p,s)>=83)return;den.goal=null;den.station=s.id;
 if(s===denCityGate){enterCity("street","den");return}
 if(!stationBuilt(s.id)){foundationPanel(s.id);return}
 let html='<h2>'+s.title+'</h2><p>'+s.tip+'</p>';
 const recipe=(art,name,info,act,enabled)=>row(art,name,info,btn(act,"制作",!enabled));
 if(s.id==="forge"){
  html+=upgradeRow(3,"forgePack");
  html+=recipe("gun","雷骨嵌铳　"+saved.weapon+" / 3","雷灵晶 ×2、夔牛雷骨 ×1；每阶提升雷铳威力。","upgrade",saved.weapon<3&&saved.ore>=2&&saved.bone>0);
  html+=recipe("sword","重接剑匣灵纹","破损 "+saved.wear+"/3。耗 1 雷灵晶，或绝缘蚕丝、玄铜线圈各 1。","repair",saved.wear&&(saved.ore||saved.silk&&saved.coil))
 }else if(s.id==="lab"){
  html+=recipe("leaf","草木回春丹 ×2","雾芽草 ×2。下局可从药库额外携带三枚。","herbal",saved.herb>=2);
  html+=recipe("leaf","月髓回春丹 ×4","月髓莲 ×1。药库现有 "+saved.meds+" 枚。","lotusPill",saved.lotus>=1);
  html+=recipe("pill","灵晶回春丹 ×2","雷灵晶 ×1。","alchemy",saved.ore>=1)
 }else if(s.id==="altar"){
  html+='<div class="sects">'+sects.map((t,i)=>'<button class="sect '+(saved.sect===i?"active":"")+'" data-act="sect'+i+'">'+t[0]+'</button>').join("")+'</div><p>'+sects[saved.sect][2]+'</p>';
  html+=row("player","静养道伤 · "+saved.injury+"/3","行功调息可修复全部道伤。",btn("rest","静养",!saved.injury));
  html+=recipe("core",saved.rank?"金丹已成":saved.trial?"渡劫供物已备":"金丹供物","雷灵晶 ×3、雷鸣妖丹 ×1，历练六级并曾静默通电、搭货梯撤回后，带至前庭渡劫台。","prepare",canTemperGold()&&!saved.rank&&!saved.trial&&saved.ore>=3&&saved.core>0)
 }else if(s.id==="store"){
  html+='<div class="stock">灵铢 <b>'+saved.coins+'</b>　藏品 '+owned(saved).length+' 种</div>';
  html+=row("crystal","补购雷灵晶","每枚 24 铢，可供修复、炼丹或渡劫。",btn("buyOre","购入",saved.coins<24));
  html+=owned(saved).map(id=>row(items[id].art,items[id].name+" × "+saved[id],itemDesc(id),btn("sell-"+id,"售一份"))).join("")||'<p>库房空置。撤离后按 B 将战利品寄存，或取回下次要携带的物资。</p>'
 }else{html+='<p>此次从南门进入前庭。西侧小径通向药圃，东侧门通向机造坊。</p><div class="modalactions"><button class="primary" data-act="start">进入禁区</button>'+btn("map","查看路线")+'</div>'}
 if(["altar","forge","lab"].includes(s.id))html+=btn("cult:open","打开修行阵盘 · 功法 / 命器 / 画符");
 if(msg)html+='<p class="dialognote" role="status">'+msg+'</p>';
 openPanel("station","SANCTUM / "+s.title,html)
}
function workAt(a){
 const s=stations.find(t=>t.id===den?.station);if(!s||!stationBuilt(s.id)||panelName!=="station"||dist(den.p,s)>=83)return;
 let msg="";
 if(s.id==="forge"){
  if(a==="forgePack:3"&&obtainPack(3))msg="监造行箱已登记，下次出战配发三十格。";
  if(a==="upgrade"&&saved.weapon<3&&saved.ore>=2&&saved.bone){saved.ore-=2;saved.bone--;saved.weapon++;msg="雷骨嵌入枪管，雷铳强化完成。"}
  if(a==="repair"&&saved.wear){if(saved.silk&&saved.coil){saved.silk--;saved.coil--}else if(saved.ore)saved.ore--;else return;saved.wear=0;msg="剑匣灵纹已修复。"}
 }else if(s.id==="lab"){
  const recipes={herbal:["herb",2,2],lotusPill:["lotus",1,4],alchemy:["ore",1,2]};
  if(recipes[a]){const [k,n,v]=recipes[a];if(saved[k]<n)return;saved[k]-=n;saved.meds+=v;msg="回春丹 ×"+v+" 已入库。"}
 }else if(s.id==="store"){
  const id=a.startsWith("sell-")?a.slice(5):"";
  if(items[id]&&saved[id]){saved[id]--;saved.coins+=items[id].value;msg="已售出"+names[id]+"，得 "+items[id].value+" 灵铢。"}
  if(a==="buyOre"&&saved.coins>=24){saved.coins-=24;saved.ore++;msg="雷灵晶 ×1 已入库。"}
 }else if(s.id==="altar"){
  if(/^sect[0-2]$/.test(a)){saved.sect=Number(a.slice(4));msg="已转修"+sects[saved.sect][0]+"。"}
  if(a==="rest"&&saved.injury){saved.injury=0;msg="调息完毕，道伤已复。"}
  if(a==="prepare"&&canTemperGold()&&!saved.rank&&!saved.trial&&saved.core&&saved.ore>=3){saved.core--;saved.ore-=3;saved.trial=true;msg="供物已备齐。下一局前往前庭渡劫台。"}
 }
 if(msg){save();updateHome();beep(580,.14);pose(den.p,s.id==="altar"?"heal":"cast",1);openStation(s,msg)}
}

