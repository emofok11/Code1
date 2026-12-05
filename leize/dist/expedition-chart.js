"use strict";
// Both chart sizes use the same surveyed floor and actual interaction positions.
const expeditionSheets=new WeakMap(),chartPigments=picture("expedition-ink.webp");
chartPigments.addEventListener("load",()=>{
 if(!run?.expedition||run.expedition==="eclipse")return;
 const map=panelName==="railMap"&&panel.querySelector(".expedition-map canvas");
 if(map)paintExpeditionChart(map.getContext("2d"),map.width,map.height,run,true)
});
function expeditionSheet(r){
 const layout=roomLayout[r.room];let sheet=expeditionSheets.get(layout);loadPicture(chartPigments,"low");const illustrated=pictureReady(chartPigments);if(sheet&&sheet.illustrated===illustrated)return sheet;
 const hot=r.expedition==="furnace",entry=hot?point(774,779):forestSpots.entry;
 const beast=r.mobs.find(isGreatBeast),plan=sanctuaryPlan[r.expedition];
 const pins=[{...entry,name:"下车处",type:"entry"},{x:beast?.homeX??plan.x,y:beast?.homeY??plan.y,name:hot?"炉心祭场":"镜主栖地",type:"lair"},
 ...r.rooms[r.room].sites.filter(s=>["relay","gate","lift"].includes(s.type)).map(s=>({...s,name:s.type==="gate"?"青玉撤离台":s.type==="lift"?"撤离货梯":"货梯配电台"}))];
 const survey=r.nodes.filter(n=>!n.concealed&&!n.dropped).map(n=>({x:n.x,y:n.y}));
 const canvas=document.createElement("canvas");canvas.width=960;canvas.height=540;const g=canvas.getContext("2d");
 g.scale(.6,.6);const paper=g.createLinearGradient(0,0,1600,900);paper.addColorStop(0,"#ebe4cb");paper.addColorStop(.52,hot?"#bdb49e":"#abc5b4");paper.addColorStop(1,"#e7dfc4");g.fillStyle=paper;g.fillRect(0,0,1600,900);
 let seed=hot?3047:6247;function roll(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function vignette(index,x,y,w,h=w){
  if(!illustrated)return;
  const cw=chartPigments.naturalWidth/4,ch=chartPigments.naturalHeight/2;
  g.drawImage(chartPigments,index%4*cw,Math.floor(index/4)*ch,cw,ch,x-w/2,y-h,w,h)
 }
 // Paint the off-limits ridges and the shoreline behind the surveyed footprint.
 for(let i=0;i<32;i++){
  const x=(i%16)*110+roll()*50,y=(i<16?235:870)+roll()*60;
  if(!inPoly(x,y,layout.edge)){g.globalAlpha=.52+roll()*.19;vignette(1,x,y,120+roll()*100,65+roll()*61)}
 }
 g.globalAlpha=1;
 const polygon=poly=>{g.beginPath();poly.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
 function grove(x,y,h){
  g.fillStyle=hot?"#696a5d66":"#586d566e";g.beginPath();g.moveTo(x-h*.6,y+3);g.lineTo(x+1,y-h);g.lineTo(x+h*.59,y);g.closePath();g.fill();
  g.strokeStyle=hot?"#474e4355":"#465e4b85";g.lineWidth=1.4;g.beginPath();g.moveTo(x+1,y-h);g.lineTo(x-1,y);g.lineTo(x-h*.28,y-3);g.stroke()
 }
 polygon(layout.edge);g.fillStyle=hot?"#a99e89":"#adbb92";g.shadowColor="#4e6450";g.shadowBlur=10;g.fill();g.shadowBlur=0;g.strokeStyle="#6a735e";g.lineWidth=4;g.stroke();
 g.save();g.clip();
 for(let i=0;i<490;i++){const x=roll()*1600,y=roll()*900,h=5+roll()*19;if(hot){g.fillStyle=i%3?"#ded3af41":"#5d605345";g.fillRect(x,y,h,2)}else if(illustrated){g.globalAlpha=.40+roll()*.22;vignette(0,x,y,h*2.2,h*1.55);g.globalAlpha=1}else grove(x,y,h)}
 for(const block of layout.blocks){polygon(block);g.fillStyle=hot?"#777b6c":"#728b70";g.fill();g.strokeStyle=hot?"#535b53":"#536952";g.lineWidth=4;g.stroke();g.save();g.clip();const bb=boundsOf(block);for(let x=bb[0]-bb[3]+bb[1];x<bb[2];x+=14){g.beginPath();g.moveTo(x,bb[1]);g.lineTo(x+bb[3]-bb[1],bb[3]);g.lineWidth=2;g.stroke()}g.restore()}
 const links=[[entry,pins[1]],[pins[1],pins[2]],[entry,pins[pins.length-1]]];
 if(pins.length>3)links.push([pins[2],pins[3]]);
 for(const node of survey){const near=pins.reduce((a,b)=>dist(a,node)<dist(b,node)?a:b);links.push([near,node])}
 g.lineCap="round";g.lineJoin="round";
 for(const [a,b] of links){const path=routeTo(a,b,layout);if(!path.length)continue;g.beginPath();g.moveTo(a.x,a.y);for(const v of path)g.lineTo(v.x,v.y);g.strokeStyle="#787b627d";g.lineWidth=14;g.stroke();g.strokeStyle="#e2cf9f";g.lineWidth=9;g.stroke()}
 g.restore();
 for(const n of survey){g.fillStyle=hot?"#967451":"#7d8967";g.fillRect(n.x-5,n.y-5,10,10)}
 for(const p of pins){
  const size=p.type==="lair"?120:80;
  vignette(({entry:4,lair:hot?3:2,relay:5,lift:6,gate:7})[p.type],p.x,p.y-6,size,size*.83)
 }
 const wash=g.createRadialGradient(800,470,270,800,460,865);wash.addColorStop(0,"#f4f1e000");wash.addColorStop(1,"#f2ebd7d7");g.fillStyle=wash;g.fillRect(0,0,1600,900);
 for(let i=0;i<7000;i++){g.fillStyle=i%2?"#86795415":"#fff9dc2a";g.fillRect(roll()*1600,roll()*900,2+roll()*3,1)}
 sheet={canvas,pins,illustrated};expeditionSheets.set(layout,sheet);return sheet
}
function paintExpeditionChart(g,w,h,r,legend){
 const {canvas,pins}=expeditionSheet(r);g.clearRect(0,0,w,h);g.drawImage(canvas,0,0,w,h);
 const mark=(p,color,shape,name)=>{const x=p.x*w/1600,y=p.y*h/900,size=legend?7:3.8;
  g.save();g.translate(x,y);g.beginPath();if(shape==="diamond"){g.moveTo(0,-size);g.lineTo(size,0);g.lineTo(0,size);g.lineTo(-size,0);g.closePath()}else g.arc(0,0,size,0,Math.PI*2);
  g.fillStyle=color;g.fill();g.strokeStyle="#fff1ca";g.lineWidth=legend?2:1;g.stroke();
  if(legend&&name){g.font="bold 14px serif";g.textAlign=x>w*.72?"right":"left";const dx=x>w*.72?-11:11;g.lineWidth=3.5;g.strokeText(name,dx,-5);g.fillStyle="#293c34";g.fillText(name,dx,-5)}g.restore()
 };
 for(const p of pins){const lair=p.type==="lair",exit=p.type==="gate"||p.type==="lift",off=p.type==="lift"&&!r.power||lair&&(r.foxDown||r.bossDown);
  mark(p,off?"#807d71":lair?"#a34d46":exit?"#286c60":"#9a773f",p.type==="entry"?"circle":"diamond",p.name+(p.type==="lift"?(r.power?" · 已通电":" · 无电"):lair&&off?" · 已清":""))}
 mark(r.p,"#172c32","circle",pins.some(p=>dist(p,r.p)<70)?"":"你");g.fillStyle="#fff4c9";g.beginPath();g.arc(r.p.x*w/1600,r.p.y*h/900,legend?2.5:1.4,0,Math.PI*2);g.fill()
}
function expeditionMap(){
 if(run.expedition==="eclipse")return eclipseMap(run);
 const r=run,j=journeys[r.expedition],hot=r.expedition==="furnace",remaining=Math.max(0,Math.floor(r.time));
 const clock=Math.floor(remaining/60)+":"+String(remaining%60).padStart(2,"0");
 openPanel("railMap","封境勘地录",'<section class="expedition-map"><div class="chart-heading"><div><h2>'+j.name+'</h2></div><div class="chart-clock">距封锁 <b>'+clock+'</b></div></div><figure><canvas width="900" height="506" aria-label="'+j.name+'路线、首领栖地及撤离点"></canvas><i>北 ↑</i></figure><div class="chart-key"><span>● 你的位置</span><span>◆ 首领栖地</span><span>◇ 撤离点</span></div><p>'+(hot?(r.power?"货梯已通电，沿东侧道路前往东南货梯。":"东北配电台控制东南货梯。接通电源后可撤离。"):"南侧阶道连接镜主栖地，东岸青玉台可撤离。")+'</p></section>');
 const g=panel.querySelector("figure canvas");paintExpeditionChart(g.getContext("2d"),g.width,g.height,r,true)
}
