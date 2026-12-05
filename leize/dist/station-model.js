"use strict";

// X runs along the train. The long north edge is the lip of the platform.
const stationBenches=[545,922,1240],stationColumns=[255,460,665,870,1075,1280,1485];
const railStops={street:{x:1320,y:607},station:{x:810,y:312}};
const railBoreDistance=1000;
function railService(seconds=performance.now()/1000){
 const t=(seconds+13)%46,approach=t<10,depart=t>=30&&t<40;
 const offset=approach?1600*(1-t/10)**2:depart?1600*((t-30)/10)**2:t>=40?1600:0;
 const doors=Math.max(0,Math.min(1,t-10,29-t)),boarding=t>=11&&t<28;
 const status=boarding?"停靠中 · 车门已开":t>=10&&t<11?"正在开门":t>=28&&t<30?"正在关门":approach?"列车进站":"列车已离站";
 return {offset,doors,boarding,status,wait:Math.ceil(t<11?11-t:57-t)}
}
// The fixed-camera renderer uses the same timetable. Mask the track between
// the original painted columns so passengers and the ticket office stay in front.
function paintRailTraffic(g,area,seconds){
 const rail=railService(),station=area==="station",cityImage=displayPicture(cityArt[area]);
 if(!cityImage?.naturalWidth)return;
 g.save();g.scale(W/900,H/506);
 if(station){
  g.beginPath();
  for(const [l,r] of [[146,190],[224,686],[724,826]])g.rect(l,90,r-l,105);
  g.clip();
  const bg=g.createLinearGradient(0,90,0,196);
  bg.addColorStop(0,"#242b43");bg.addColorStop(.80,"#41495e");bg.addColorStop(1,"#172337");
  g.fillStyle=bg;g.fillRect(140,90,694,106);
  const sw=cityImage.naturalWidth/900,sh=cityImage.naturalHeight/506;
  function detail(l,t,w,h,x,y,dw,dh){g.drawImage(cityImage,l*sw,t*sh,w*sw,h*sh,x,y,dw,dh)}
  // Repeat the recessed blue masonry from the bore, alternately mirrored.
  for(let bay=0;bay<12;bay++){
   g.save();g.translate(132+bay*64+(bay%2?64:0),0);g.scale(bay%2?-1:1,1);
   g.globalAlpha=.82;detail(871,88,28,74,0,90,64,90);g.restore()
  }
  for(let x=151;x<838;x+=44){
   g.fillStyle="#1922369c";g.fillRect(x,96,2,76);g.fillStyle="#c8ae746a";g.fillRect(x+9,113,8,1.4);
   g.fillStyle="#606879";g.fillRect(x,187,6,9)
  }
  for(const y of [179,190]){g.fillStyle="#a2a3a1";g.fillRect(144,y,694,1.7)}
  for(let car=0;car<3;car++){
   const x=455+car*180+rail.offset*.56;if(x-92>828)continue;
   g.fillStyle="#29354d";g.fillRect(x-89,97,178,97);
   detail(264,96,132,95,x-89,98,75,92);detail(511,96,156,95,x+14,98,75,92);
   detail(419,119,66,75,x-14,118,28,72);
   for(const dir of [-1,1]){
    const leaf=x+dir*(7+13*rail.doors);
    detail(789,121,18,64,leaf-7,119,14,70)
   }
   detail(409,98,76,22,x-15,98,30,21)
   if(car===0&&displayPicture(worldImages.plaza).naturalWidth){
    const img=displayPicture(worldImages.plaza);
    g.save();g.beginPath();g.moveTo(x-89,99);g.lineTo(x-100,123);g.lineTo(x-106,169);
    g.lineTo(x-105,190);g.lineTo(x-89,192);g.closePath();g.clip();
    g.fillStyle="#29374c";g.fillRect(x-107,98,20,95);
    g.drawImage(img,img.width*(.5+.25*.02),img.height*.38,img.width*.25*.215,img.height*.46,x-106,105,20,84);g.restore()
   }
  }
  // Restore platform furniture painted in front of the window band.
  for(const [l,t,w,h] of [[261,188,81,8],[572,188,88,8]])detail(l,t,w,h,l,t,w,h);
  for(const [x,y] of [[240,193],[672,193]]){
   g.save();g.beginPath();const leaves=[[-5,3],[-6,-7],[-15,-22],[-8,-17],[-13,-30],[-5,-24],[-5,-36],[0,-28],[5,-38],[5,-24],[13,-31],[9,-20],[17,-23],[8,-11],[5,3]];
   leaves.forEach(([dx,dy],i)=>i?g.lineTo(x+dx,y+dy):g.moveTo(x+dx,y+dy));g.closePath();g.clip();
   detail(x-18,y-39,36,43,x-18,y-39,36,43);g.restore()
  }
 }else{
  const sw=cityImage.naturalWidth/900,sh=cityImage.naturalHeight/506;
  // Two independently moving control points bend the face and the tail fan.
  for(let y=86;y<194;y+=2){
   const weight=Math.sin(Math.PI*(y-86)/108)**2;
   const src=[642,697,764,811],dst=[642,697+weight*4*Math.sin(seconds*1.05),764+weight*7*Math.sin(seconds*1.5-y*.034),811];
   for(let i=0;i<3;i++)g.drawImage(cityImage,src[i]*sw,y*sh,(src[i+1]-src[i])*sw,2*sh,dst[i],y,dst[i+1]-dst[i],2)
  }
  g.beginPath();for(const [i,[x,y]] of [[742,368],[785,353],[900,319],[900,383],[762,428],[742,423]].entries())i?g.lineTo(x,y):g.moveTo(x,y);
  g.closePath();g.clip();
  g.fillStyle="#364456";g.fillRect(740,317,162,113);
  for(let x=730;x<920;x+=10){
   const y=422-(x-753)*.32;g.strokeStyle="#816d6a";g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x+8,y+3);g.stroke()
  }
  for(const d of [0,8]){g.strokeStyle="#a8acaf";g.lineWidth=1.6;g.beginPath();g.moveTo(735,423+d);g.lineTo(912,367+d);g.stroke()}
  const img=displayPicture(worldImages.plaza);
  if(img.naturalWidth){const d=rail.offset*.30;
   g.drawImage(img,img.naturalWidth*.5,0,img.naturalWidth*.25,img.naturalHeight,749+d,337-d*.32,164,86)}
 }
 g.restore()
}
function buildBranchTrain(m,stop,section=()=>{}){
 const {x,y}=stop,navy="#263b58",azure="#365777",bronze="#d09a52",lamp="#ffdfa2";
 const prior=m.material,fy=y+37,box=(...args)=>m.box(...args);
 // Each carriage is drawn once. The shader moves both its metalwork and painted skin.
 function paint(x1,x2,z1,z2,u1,v1,u2,v2){
  m.paintedQuad("railLivery",[[x1,fy+2,z1],[x2,fy+2,z1],[x2,fy+2,z2],[x1,fy+2,z2]],[[u1,v2],[u2,v2],[u2,v1],[u1,v1]])
 }
 for(let car=0;car<3;car++){
  section("train");m.material=31;
  const cx=x+car*245;
  box(cx,y,-14,234,57,14,navy);box(cx,y,0,235,72,5,"#858795");
  for(const ax of [-76,76])for(const side of [-1,1]){
   box(cx+ax,y+side*18,-19,24,6,9,"#242b3d")
  }
  box(cx,y-33,5,233,5,65,azure);box(cx,y,69,237,74,7,navy);box(cx,y,76,231,65,5,"#657891");
  box(cx,y,81,107,30,3,"#4e5e73");
  for(const end of [-1,1])box(cx+end*116,y,5,4,68,65,azure);
  if(car<2)for(let j=0;j<4;j++)box(cx+119+j*1.9,y,6,1.4,57+(j%2)*2,62,navy);
  for(const side of [-1,1]){
   const sx=cx+side*69;
   box(sx,fy,5,93,3,64,azure);
   paint(sx-46,sx+46,8,61,side<0?.275:.60,.235,side<0?.439:.725,.373);
   for(const z of [7,63])box(sx,fy+2,z,94,1.8,1.4,bronze);
   box(sx,y-36,31,89,2,29,"#9fa5a1");
   for(let i=-1;i<=1;i++)box(sx+30*i,y-37.5,34,25,1.3,23,"#a8c8ce");
   m.paintedQuad("railLivery",[[sx+46,y-38.4,7],[sx-46,y-38.4,7],[sx-46,y-38.4,62],[sx+46,y-38.4,62]],[[.275,.373],[.439,.373],[.439,.235],[.275,.235]]);
   const dx=cx+side*10.8;
   m.material=side<0?32:33;
   box(dx,fy-.5,5,21.5,3,62,azure);box(dx,fy+1.2,32,16,1.3,26,"#e6b776");
   box(dx,fy+2,36,12,.8,20,"#7f9fa7");box(dx,fy+1.5,13,21,1,3,bronze);
   m.material=31
  }
  box(cx,y-28,10,43,3,51,"#b09373");box(cx,y-25,22,37,1,32,"#e0ad72");
  box(cx,fy-9,4,45,23,2,"#c4a376");box(cx,fy,67,46,4,3,lamp);
  for(const sign of [-1,1]){
   const jamb=cx+sign*22;
   box(jamb,fy+.2,5,2.3,6,60,bronze);
   m.beam([cx+sign*18,y+17,7],[cx+sign*18,y+17,65],1.05,"#d5ba8c",6);
   box(cx+sign*17,y-12,15,14,13,5,"#9b6056");
   box(cx+sign*17,y-18,19,14,3,14,"#985e59")
  }
  box(cx,y,64,37,5,1.8,lamp);
  if(car===0||car===2){
   const dir=car===0?-1:1,end=cx+117*dir;
   // Sloped cab glazing and a projecting pilot give the terminus train two driving ends.
   const nose=(d,side,h)=>[end+dir*d,y+side*31,h];
   for(const side of [-1,1])m.quad(nose(0,side,5),nose(23,side,12),nose(22,side,31),nose(0,side,69),azure);
   m.quad(nose(23,-1,12),nose(23,1,12),nose(22,1,31),nose(22,-1,31),navy);
   m.quad(nose(22,-1,31),nose(22,1,31),nose(0,1,69),nose(0,-1,69),"#73a3b6");
   const skin=(pts,uv)=>m.paintedQuad("railCab",pts,uv.map(([u,v])=>[.5+.25*u/350,v/350]));
   skin([nose(22.8,-.92,32),nose(22.8,.92,32),nose(2.2,.92,66),nose(2.2,-.92,66)],[[17,201],[71,213],[80,135],[30,153]]);
   skin([nose(24,-.92,13),nose(24,.92,13),nose(23.4,.92,30),nose(23.4,-.92,30)],[[11,269],[75,282],[73,224],[11,210]]);
   for(const side of [-1,1])m.beam(nose(23,side,30),nose(.7,side,70),2.4,"#b8c9cf",5);
   m.beam(nose(17,-.68,40),nose(10,-.08,52),.9,navy,4);
   box(end+dir*24.5,y,11,2.4,62,2.8,"#b9bbc4");
   for(const s of [-1,1])box(end+dir*24,y+s*22,20,2.2,11,3.3,lamp)
  }
 }
 section(null);m.material=prior
}
function surveyStation(room){
 const rect=(x,y,w,d)=>[[x-w/2,y-d/2],[x+w/2,y-d/2],[x+w/2,y+d/2],[x-w/2,y+d/2]];
 room.edge=[[120,366],[1480,366],[1480,526],[530,526],[530,560],[444,560],[444,526],[120,526]];
 room.blocks=[...stationBenches.map(x=>rect(x,497,67,16)),...stationColumns.slice(0,-1).map(x=>rect(x,510,17,17)),rect(180,491,66,25)];
}

// Dolly in before the lens crosses the carriage side, concourse wall or
// overhead beams. Beyond the useful field of view the roof cuts away instead.
function stationCameraArm(p,height,angle,tilt,requested){
 const forwardX=Math.sin(angle)*Math.cos(tilt),forwardY=.61*Math.cos(angle)*Math.cos(tilt);
 let available=requested;
 function limit(origin,direction,low,high){
  if(Math.abs(direction)>.0001)available=Math.min(available,((direction>0?high:low)-origin)/direction)
 }
 limit(p.x,forwardX,83,1495);limit(p.y,forwardY,361,558);limit(height,Math.sin(tilt),12,126);
 return Math.max(requested*.53,available)
}

// Intersect the camera arm and its surrounding sightlines with each model's
// bounds. Y has the same physical scale as X and height in this calculation.
function stationCutaway(sections,shot,hidden,trainOffset=0){
 const {x,y,z,s,c,sp,cp,w,h,f}=shot,arm=shot.dist/surveyScale;
 const eye=[x+arm*s*cp,y/.61+arm*c*cp,z+arm*sp];
 const halfW=Math.min(101,arm*w/f*.22),halfH=Math.min(77,arm*h/f*.19);
 const rays=[];
 function addRay(across,up){
  rays.push([x+c*across-s*sp*up-eye[0],y/.61-s*across-c*sp*up-eye[1],(z+28)*.5+cp*up-eye[2]])
 }
 addRay(0,0);addRay(0,halfH);addRay(0,-halfH);
 for(const side of [-halfW,halfW])for(const rise of [0,halfH,-halfH])addRay(side,rise);
 function crosses(ray,lo,hi,pad){
  let from=0,to=.985;
  for(let axis=0;axis<3;axis++){
   const a=lo[axis]-pad-eye[axis],b=hi[axis]+pad-eye[axis],v=ray[axis];
   if(Math.abs(v)<.0001){if(a>0||b<0)return false;continue}
   const u=a/v,t=b/v;from=Math.max(from,Math.min(u,t));to=Math.min(to,Math.max(u,t));
   if(from>to)return false
  }
  return true
 }
 for(const [i,{kind,lo,hi}] of sections.entries()){
  // Extra clearance on the way out prevents flicker along a roof seam.
  const pad=hidden.has(i)?13:9;
  let possible=true;
  if(kind==="roof")possible=eye[2]>=lo[2]-pad;
  if(kind==="train")possible=eye[1]<=hi[1]+pad;
  if(kind==="wall"){
   const axis=hi[0]-lo[0]<hi[1]-lo[1]?0:1,player=axis===0?x:y/.61;
   possible=player<lo[axis]?eye[axis]>=lo[axis]-pad:eye[axis]<=hi[axis]+pad
  }
  const count=kind==="fixture"?1:kind==="column"?3:rays.length;
  let blocked=false;
  const low=kind==="train"?[lo[0]+trainOffset,lo[1],lo[2]]:lo,high=kind==="train"?[hi[0]+trainOffset,hi[1],hi[2]]:hi;
  for(let j=0;possible&&!blocked&&j<count;j++)blocked=crosses(rays[j],low,high,pad);
  if(blocked)hidden.add(i);else hidden.delete(i)
 }
}

function stationSigns(){
 const sheet=document.createElement("canvas");sheet.width=768;sheet.height=256;
 const g=sheet.getContext("2d");
 for(const [row,title,sub] of [[0,"01   龙 脉 线","LEIZE BRANCH   /   雷泽支线   →"],[1,"验 票 口   →","BOARDING   /   山海支线"],[2,"←   出 口","SOUTH QUAY   /   南渠广场"],[3,"龙脉调度","SIGNAL OFFICE   /   夜班值守"]]){
  const y=row*64;g.fillStyle="#152c41";g.fillRect(0,y,768,64);g.fillStyle="#e6ae55";g.fillRect(0,y,9,64);
  g.fillStyle="#fff1c9";g.font='bold 36px "Microsoft YaHei",sans-serif';g.fillText(title,23,y+43);
  g.fillStyle="#a2d8dd";g.font='20px "Microsoft YaHei",sans-serif';g.fillText(sub,350,y+42);
  g.fillStyle="#987850";g.fillRect(0,y+62,768,2)
 }return sheet
}

function buildDragonStation(m){
 const steel="#353c58",frame="#4a5270",shadow="#202c45",gold="#edb35e",ivory="#bccadd",glow="#ffe9ac",blue="#85cbd9";
 const box=(x,y,z,w,d,h,col)=>m.box(x,y,z,w,d,h,col);
 const beam=(a,b,r,col)=>m.beam(a,b,r,col,5);
 // Keep the paint and solid geometry of each architectural piece together.
 // The camera can cut away a roof bay without punching holes in the people below.
 const sections=m.stationSections=[];
 let sectionKind=null,first=0,firstPanel=0;
 function section(next){
  const end=m.length/10;
  if(sectionKind&&end>first){
   const id=sections.length,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
   function include(x,y,z){
    lo[0]=Math.min(lo[0],x);hi[0]=Math.max(hi[0],x);
    lo[1]=Math.min(lo[1],y/.61);hi[1]=Math.max(hi[1],y/.61);
    lo[2]=Math.min(lo[2],z);hi[2]=Math.max(hi[2],z)
   }
   for(let i=first*10;i<end*10;i+=10)include(m.data[i],m.data[i+1],m.data[i+2]);
   for(let i=firstPanel;i<m.panels.length;i++){
    const panel=m.panels[i];panel.section=id;for(const p of panel.surface)include(p[0],p[1],p[2])
   }
   sections.push({kind:sectionKind,first,end,lo,hi})
  }
  sectionKind=next;first=end;firstPanel=m.panels.length
 }
 function patch(name,points,uv){m.paintedQuad(name,points,uv)}
 function finish(name,points,x0,y0,x1,y1){
  patch(name,points,[[x0,y1],[x1,y1],[x1,y0],[x0,y0]])
 }
 function enamel(x,y,z,w,h,row){
  box(x+2.2,y,z,3,w*.61,h,shadow);
  finish("stationSigns",[[x,y-w*.305,z],[x,y+w*.305,z],[x,y+w*.305,z+h],[x,y-w*.305,z+h]],.002,(row*64+1)/256,.998,(row*64+63)/256)
 }
 // Rails and exposed slab run below the passengers' feet.
 m.foundation=false;m.material=25;
 box(807,310,-34,2180,111,5,shadow);
 for(const y of [292,328])box(807,y,-22,2180,2.4,5,"#8490a4");
 for(let x=-210;x<1910;x+=26)box(x,310,-28,6,53,6,"#574a51");
 for(const y of [361,369])box(800,y,-2,1950,4,2.7,y===369?gold:ivory);
 for(let x=-160;x<1790;x+=17)box(x,374,.3,9,2.4,1.1,"#e7b459");

 // Keep the gold boarding line and brass inlay on the same plane as the rendered platform.
 for(let start=120,bay=0;start<1480;start+=160,bay++){
  const end=Math.min(1480,start+160);
  for(let j=0;j<3;j++){const a=377+49*j,b=a+49;
   const u=bay%2?.156:.613;
   finish("stationPaint",[[start,a,.32],[end,a,.32],[end,b,.32],[start,b,.32]],u,.49,u+.115,.666)
  }
 }
 for(const mid of [488,810,1055,1300]){
  finish("stationPaint",[[mid-25,430,.51],[mid+25,430,.51],[mid+25,463,.51],[mid-25,463,.51]],.417,.521,.582,.656)
 }
 buildBranchTrain(m,railStops.station,section);
 // Timber-lined soffit and deep steel portals frame the view along the track.
 for(let start=-290;start<1920;start+=205){
  section("roof");const span=Math.min(205,1920-start),x=start+span/2;
  box(x,418,151,span,360,7,steel);
  // In each bay the hand-painted ceiling follows the lower face. Its two edge returns share the column trim.
  for(const [a,b] of [[241,321],[321,411],[411,514],[514,595]]){
   finish("stationPaint",[[start,a,150.7],[start+span,a,150.7],[start+span,b,150.7],[start,b,150.7]],.31,.009,.45,.066)
  }
  for(const yy of [237.7,598.3])finish("stationPaint",[[start,yy,151],[start+span,yy,151],[start+span,yy,158],[start,yy,158]],.34,.077,.49,.087);
  for(const yy of [322,357,411,461,516])box(x,yy,142,span,4,9,frame);
  for(let xx=start+20;xx<start+span;xx+=41)box(xx,420,147,2.4,228,3,"#827164")
 }
 for(let x=-155;x<1990;x+=205){
  for(const y of [258,510]){
   section("column");
   box(x,y,0,17,17,9,frame);box(x,y,9,13,13,121,steel);
   box(x,y,32,14,14,3,"#90745f");box(x,y,124,20,18,9,frame);box(x,y,133,30,19,7,steel);
   const xf=x-6.85;
   for(const yy of [y-6.85,y+6.85])finish("stationPaint",[[x-6,yy,10],[x+6,yy,10],[x+6,yy,123],[x-6,yy,123]],.222,.164,.243,.379);
   finish("stationPaint",[[x+6.85,y+6,10],[x+6.85,y-6,10],[x+6.85,y-6,123],[x+6.85,y+6,123]],.222,.164,.243,.379);
   finish("stationPaint",[[xf,y-6,10],[xf,y+6,10],[xf,y+6,123],[xf,y-6,123]],.222,.164,.243,.379);
   finish("stationPaint",[[x-8.9,y-7.8,1],[x-8.9,y+7.8,1],[x-8.9,y+7.8,9],[x-8.9,y-7.8,9]],.210,.397,.252,.431);
   finish("stationPaint",[[x-10.4,y-8.8,124],[x-10.4,y+8.8,124],[x-10.4,y+8.8,133],[x-10.4,y-8.8,133]],.205,.094,.255,.135);
   for(const z of [13,114,130])box(x,y,z,14,14,1.5,"#b69265");
   if(y===510){
    const lx=x-7,ly=y-13;
    box(lx,ly,85,8,6,16,shadow);
    finish("stationPaint",[[lx-4.4,ly-2.8,86],[lx-4.4,ly+2.8,86],[lx-4.4,ly+2.8,100],[lx-4.4,ly-2.8,100]],.144,.080,.166,.146);
    beam([lx,ly,101],[x,y,107],1.1,gold);
   }
   for(const dir of [-1,1])beam([x,y,117],[x+dir*27,y,142],3.4,frame)
  }
  section("roof");box(x,406,138,12,234,9,frame);
  for(const yy of [359,482]){
   box(x+63,yy,139,61,7,4,shadow);box(x+63,yy,137.7,56,5.4,1.5,glow)
  }
 }
 // Gilt tubes follow the brushwork in the original station painting. The
 // shallow relief hangs below the rafters, with clear air between its coils.
 {
  section("fixture");
  const x=680,y=444,w=170,z=113;
  const pts=[[x,y-w*.5,z],[x+10,y+w*.5,z+4],[x+37,y+w*.5,z+37],[x+27,y-w*.5,z+33]];
  finish("stationDragon",pts,480/1672,7/941,1200/1672,119/941);
  for(const f of [.20,.57,.85]){
   const xx=x+19+f*10,yy=y+w*(f-.5);
   beam([xx,yy,136+f*3],[xx,yy,151],.72,"#9b8263")
  }
 }
 // The upper concourse is visible through the balustrade. Recessed panels,
 // ceramic aprons and the clerestory continue around both sides of the track.
 for(const side of [-1,1]){
  const y=side===1?576:249,face=y-side*3;
  for(let start=-320;start<1940;start+=204){
   section("wall");const width=Math.min(204,1940-start),mid=start+width/2;
   box(mid,y,-30,width,6,183,"#48516b");
   box(mid,y-side*2,10,width,5,24,"#37455d");
   box(mid,y-side*3,35,width,3,2,"#a58768");
   const apron=face-side*2.6;
   for(const [lo,hi,t,b] of [[11,33,.42,.452],[119,147,.071,.108]])finish("stationPaint",[[start,apron,lo],[start+width,apron,lo],[start+width,apron,hi],[start,apron,hi]],.304,t,.437,b);
   for(let x=start+51;x+44<start+width;x+=102){
    box(x,face,52,87,3,65,"#253d59");
    box(x,face-side*2,55,81,2,57,"#497488");
    box(x,face-side*3,85,81,1,2,"#a4bec0");
    box(x,face-side*3,55,2,1,57,steel);
    if(side===1){
     box(x+30,face-4,40,26,2,37,gold);
     finish("stationPaint",[[x+18,face-5.3,42],[x+42,face-5.3,42],[x+42,face-5.3,75],[x+18,face-5.3,75]],.627,.236,.716,.353)
    }
   }
  }
 }
 section(null);box(810,559,-12,2230,56,12,"#687083");
 section("roof");box(810,557,122,2230,4,5,"#aebcc7");
 section("wall");const bore=railStops.station.x+railBoreDistance;
 for(const y of [261,361])box(bore+55,y,-29,130,8,145,steel);
 box(bore+55,311,108,130,110,10,frame);box(bore+113,311,-27,7,100,138,shadow);
 // The translucent end screen gives the platform a cool, distant terminus.
 section("wall");box(1810,469,-8,9,207,159,"#81d8e4");
 for(let y=378;y<550;y+=31){
  finish("stationGlass",[[1804.9,y,3],[1804.9,y+29,3],[1804.9,y+29,138],[1804.9,y,138]],.965,.09,.993,.397)
 }
 for(let y=378;y<=550;y+=31)box(1803,y,0,5,3,140,"#4b748c");
 for(const z of [30,67,105,136])box(1803,469,z,5,180,2,"#93cfda");
 for(const x of stationBenches){
  section("fixture");
  for(const end of [-1,1]){box(x+end*25,497,0,4,13,16,frame);box(x+end*31,497,15,2,14,6,steel)}
  for(const y of [492,497,502])box(x,y,16,67,3.4,2.3,"#b47d5c");
  for(const z of [22,27,32])box(x,504,z,67,2.7,3,"#b98560");
  for(const end of [-1,1])box(x+end*25,504,17,2.7,3,18,steel);
  finish("stationPaint",[[x-32,502.4,22],[x+32,502.4,22],[x+32,502.4,34],[x-32,502.4,34]],.29,.379,.37,.405);
  finish("stationPaint",[[x+32,505.6,22],[x-32,505.6,22],[x-32,505.6,34],[x+32,505.6,34]],.29,.379,.37,.405)
 }
 // Barriers leave one opening into the concourse next to the exit plaque.
 for(const [lo,hi] of [[116,444],[530,1485]]){
  section("fixture");
  box((lo+hi)/2,530,0,hi-lo,6,6,frame);
  for(const z of [19,34])box((lo+hi)/2,530,z,hi-lo,3.2,2.5,z===34?gold:steel);
  for(let x=lo;x<hi;x+=31)box(x,530,5,2.7,3.3,30,steel)
 }
 for(const x of [445,531]){section("fixture");box(x,541,0,6,28,36,frame)}
 section("fixture");enamel(814,380,69,54,11,1);
 for(const y of [371,388])beam([815,y,80],[815,y,141],.9,steel);
 section("fixture");enamel(460,512,65,65,15,2);
 for(const y of [498,525])beam([461,y,80],[461,y,138],1.2,steel);
 section(null);
 for(let i=0;i<5;i++){
  box(488,552+i*5.4,-(i+1)*3.2,76,5.5,3.2,"#8992a3");
  box(488,550+i*5.4,-i*3.2+.2,76,1.3,.5,ivory)
 }
 section("fixture");enamel(873,485,96,99,19,0);
 for(const y of [466,505])beam([874,y,115],[874,y,143],1.2,steel);
 section("fixture");
 box(180,491,0,66,25,31,steel);box(180,491,31,68,26,3,gold);
 box(181,488,34,36,5,17,frame);box(181,485,37,31,1,11,blue);enamel(150,490,58,57,13,3);
 // A steel end fence matches each end of the walkable strip.
 for(const x of [116,1484]){section("fixture");for(const y of [368,448,526])box(x,y,0,4,4,36,frame);
  for(const z of [17,34])box(x,447,z,3,159,2.5,steel)}
 section(null)
}
