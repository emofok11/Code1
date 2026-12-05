"use strict";

const railMapStops={furnaceRail:"furnace",mirrorRail:"shrine",eclipseRail:"eclipse"};
for(const [id,rail] of Object.entries(railMapStops)){
 const j=journeys[rail];
 atlasRegions.world[id]=[...(rail==="eclipse"?[63,12]:rail==="furnace"?[44,27]:[84,35]),j.name,"封境 · 专列",j.boss+"盘踞于此。请从云川站厅持"+items[j.ticket].name+"验票登车。","专列","board"];
}
let atlasPage="world",atlasPick="",atlasZoom=1;
let mapResize=null;
function atlasLocation(){
 if(run?.expedition)return run.expedition==="eclipse"?"eclipseRail":run.expedition==="furnace"?"furnaceRail":"mirrorRail";
 if(run)return ({northRidge:"north",southShoal:"sea",reedbank:"reedbank",forest:"grove"})[run.room]||"marsh";
 if(mode==="city"&&["hill","village","cottage"].includes(city.area))return city.area;
 return "capital";
}
function localPin(id){return Object.hasOwn(atlasRegions.valley,id)}
function mapPresent(){const place=atlasLocation();return atlasPage==="world"&&localPin(place)?"valley":place}
function atlasAccess(id){
 if(id==="eclipseRail"&&(!licensed()||saved.rank<1))return "金丹后开放";
 if(["deep","summit","under"].includes(id))return "未勘探";
 if(id==="shrine"&&!saved.origin.phase)return "练气后听铃";
 if(["capital","pass","marsh","grove","north","furnaceRail","mirrorRail"].includes(id)&&!licensed())return "筑基后开放";
 if(id==="sea"&&stage("snowSound")!=="done")return "待北原复航";
 return "";
}
function atlasDetail(){
 const d=atlasRegions[atlasPage][atlasPick],lock=atlasAccess(atlasPick),rail=journeys[railMapStops[atlasPick]];
 const access=lock||d[5],here=atlasPick===mapPresent();
 let route="";
 if(atlasPage==="world"&&atlasPick==="valley")route=btn("atlasControl:valley","展开河谷详图");
 else if(here&&atlasPick==="capital"&&mode==="city")route=btn("guide:valleyPass","寻路至返乡车驿");
 else if(!lock&&mode==="city"&&locationIndex[d[6]]&&!(here&&atlasPick==="capital"))route=btn("guide:"+d[6],rail?"寻路至专列站台":"寻路至"+locationIndex[d[6]].spot.title);
 if(run)route+=btn("map","查看战区路线");
 const sceneArt=atlasPage==="valley"?({village:cityArt.village,hill:cityArt.hill,bazaar:cityArt.hill,pass:cityArt.hill,cottage:cityArt.cottage,reedbank:roomArt.reedbank,shrine:roomArt.reedbank})[atlasPick]:null;
 return (sceneArt?'<img class="valley-study" alt="'+d[2]+'原画" src="'+artSource(sceneArt.dataset.asset)+'">':"")+stamp(d[3])+'<h3>'+d[2]+'</h3><div class="map-state">'+(here?'◆ 当前位置　':'')+access+'</div><p>'+d[4]+'</p>'+(rail?.rank?'<p>星枢合符 ×'+questItems(rail.ticket)+' · 由禁炉或镜宫首领掉落</p>':rail?'<p>专票 '+questItems(rail.ticket)+' 张　·　票价 '+rail.cost+' 灵铢</p>':'')+route;
}
function atlasFolio(id="world"){
 const pos=atlasLocation();
 atlasPage=id==="valley"||localPin(id)?"valley":"world";
 const present=mapPresent();
 atlasPick=atlasRegions[atlasPage][id]?id:atlasRegions[atlasPage][present]?present:atlasPage==="valley"?"village":"valley";
 atlasZoom=1;
 const data=atlasRegions[atlasPage];
 const pins=Object.entries(data).map(([k,[x,y,label]])=>'<button class="map-stop '+(atlasAccess(k)?"sealed ":"")+(k===present?"present ":"")+(railMapStops[k]?"rail":"")+'" style="left:'+x+'%;top:'+y+'%" data-act="atlasPin:'+k+'" aria-pressed="'+(k===atlasPick)+'"><i aria-hidden="true"></i><span>'+label.replace("／寒溪浅滩","")+'</span></button>').join("");
 openPanel("atlas","山海舆图",folioTitle("山海舆图",atlasPage==="world"?"九州与界域":"寒溪河谷")+'<div class="atlas-toolbar"><div class="folio-tabs">'+pickTab("atlasControl:world","九州全图",atlasPage==="world")+pickTab("atlasControl:valley","寒溪河谷",atlasPage==="valley")+'</div><div>'+btn("atlasControl:out","−")+ '<output id="mapScale">100%</output>'+btn("atlasControl:in","＋")+btn("atlasControl:locate","定位")+'</div></div><div class="map-spread"><div class="atlas-window" tabindex="0" aria-label="地图，可拖动或用方向键平移，滚轮缩放"><div class="map-sheet '+atlasPage+'">'+pins+'</div></div><aside id="mapDetail" class="folio-detail">'+atlasDetail()+'</aside></div><div class="map-legend"><span>◆ 当前位置</span><span>◇ 地点</span><span>▣ 专列封境</span><span>灰色 · 尚未开放</span><small>拖动平移 · 滚轮缩放</small></div>');
 const win=panel.querySelector(".atlas-window");let drag=null;
 fitMapSheet(win);
 centerMapPin(win,atlasPick);
 mapResize?.disconnect();
 let viewport=win.getBoundingClientRect();
 mapResize=new ResizeObserver(()=>{
  if(!win.isConnected||!win.clientWidth){mapResize.disconnect();return}
  const next=win.getBoundingClientRect();
  if(next.width!==viewport.width||next.height!==viewport.height){viewport=next;fitMapSheet(win);centerMapPin(win,atlasPick)}
 });
 mapResize.observe(win);
 win.addEventListener("wheel",e=>{e.preventDefault();const box=win.getBoundingClientRect();mapScale(atlasZoom+Math.sign(-e.deltaY)*.25,e.clientX-box.left,e.clientY-box.top)},{passive:false});
 win.addEventListener("pointerdown",e=>{if(e.button!==0||e.target.closest("button"))return;drag=[e.clientX,e.clientY,win.scrollLeft,win.scrollTop];win.setPointerCapture(e.pointerId)});
 win.addEventListener("pointermove",e=>{if(drag)win.scrollTo(drag[2]+drag[0]-e.clientX,drag[3]+drag[1]-e.clientY)});
 win.addEventListener("lostpointercapture",()=>drag=null);
 win.addEventListener("keydown",e=>{const delta={a:[-65,0],d:[65,0],w:[0,-65],s:[0,65],arrowleft:[-65,0],arrowright:[65,0],arrowup:[0,-65],arrowdown:[0,65]}[e.key.toLowerCase()];if(delta){e.preventDefault();e.stopPropagation();win.scrollBy(...delta)}});
}
function fitMapSheet(win){
 const ratio=atlasPage==="world"?1.5:1914/822;
 const width=Math.max(win.clientWidth,win.clientHeight*ratio)*atlasZoom;
 win.firstElementChild.style.width=width+"px";win.firstElementChild.style.height=(width/ratio)+"px";
}
function centerMapPin(win,id){
 const pin=win.querySelector('[data-act="atlasPin:'+id+'"]');
 if(pin)win.scrollTo(pin.offsetLeft-win.clientWidth/2,pin.offsetTop-win.clientHeight/2);
}
function mapScale(value,x,y){
 const win=panel.querySelector(".atlas-window"),sheet=win.firstElementChild;
 x??=win.clientWidth/2;y??=win.clientHeight/2;
 const sx=(win.scrollLeft+x)/sheet.offsetWidth,sy=(win.scrollTop+y)/sheet.offsetHeight;
 atlasZoom=Math.max(1,Math.min(3,value));fitMapSheet(win);
 win.scrollTo(sx*sheet.offsetWidth-x,sy*sheet.offsetHeight-y);panel.querySelector("#mapScale").textContent=Math.round(atlasZoom*100)+"%";
}
function atlasControl(op,id){
 if(op==="atlasPin"&&atlasRegions[atlasPage][id]){
  atlasPick=id;for(const p of panel.querySelectorAll(".map-stop"))p.setAttribute("aria-pressed",p.dataset.act==="atlasPin:"+id);
  panel.querySelector("#mapDetail").innerHTML=atlasDetail();return;
 }
 if(id==="in"||id==="out")mapScale(atlasZoom+(id==="in"?.25:-.25));
 if(id==="world"||id==="valley")atlasFolio(id);
 if(id==="locate"){
  const loc=atlasLocation();
  if(atlasPage==="valley"&&!localPin(loc))atlasFolio("world");
  const current=mapPresent();atlasControl("atlasPin",current);
  centerMapPin(panel.querySelector(".atlas-window"),current);
 }
}

