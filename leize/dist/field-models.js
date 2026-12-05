"use strict";

// All anchors use the same map ground coordinates as pathfinding and the interaction triggers.
// The meshes have independent tops, undersides and side faces and can be viewed from any bearing.
const fieldMesh = (() => {
 const tau = Math.PI * 2;
 const metal = "#354456", patina = "#437778", brass = "#c49655", glow = "#69e6d7";
 const stone = "#707e88", pale = "#a3a6a0", slate = "#48576a", dark = "#293742";

 function noise(seed) {
  const value = Math.sin(seed * 127.1 + .174) * 43758.5453;
  return value - Math.floor(value);
 }
 function contains(poly,x,y) {
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const [a,b]=poly[i],[c,d]=poly[j];
   if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a) inside=!inside;
  }
  return inside;
 }
 function extents(poly) {
  const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
  const l=Math.min(...xs),r=Math.max(...xs),b=Math.min(...ys),f=Math.max(...ys);
  return {x:(l+r)/2,y:(b+f)/2,w:r-l,d:f-b};
 }
 function group(m,x,y,z,r,h,draw){if(m.group)m.group(x,y,z,r,h,draw);else draw()}
 function band(m,x,y,z,r,d,h,c){m.cyl(x,y,z,r,d,h,c,8,.98)}
 function ring(m,x,y,z,r,tube,color,vertical=false,normal=0,segments=16){
  const c=Math.cos(normal),s=Math.sin(normal),pt=a=>{
   const a1=Math.cos(a)*r,a2=Math.sin(a)*r;
   return vertical?[x+a1*c,y+a1*s*.71,z+a2]:[x+a1,y+a2*.71,z];
  };
  for(let i=0;i<segments;i++)m.beam(pt(tau*i/segments),pt(tau*(i+1)/segments),tube,color,5);
 }
 function rock(m,x,y,z,w,d,h,seed,colors){
  const n=7,base=[],hip=[],crown=[];
  for(let i=0;i<n;i++){
   const a=tau*i/n,r=.78+.28*noise(seed+i*3),v=.46+.22*noise(seed+i*7);
   base.push([x+w*r*Math.cos(a),y+d*r*Math.sin(a),z]);
   hip.push([x+w*(r+.12)*Math.cos(a),y+d*(r+.08)*Math.sin(a),z+h*(.32+.19*noise(i+seed))]);
   crown.push([x+w*v*Math.cos(a)+w*.09,y+d*v*Math.sin(a),z+h*(.82+.16*noise(seed-i*2))]);
  }
  const peak=[x+w*.1,y-d*.11,z+h];
  for(let i=0;i<n;i++){
   const j=(i+1)%n;
   m.quad(base[i],base[j],hip[j],hip[i],colors[(i+1)%colors.length]);
   m.quad(hip[i],hip[j],crown[j],crown[i],colors[i%colors.length]);
   m.tri(crown[i],crown[j],peak,colors[(i+2)%colors.length]);
  }
 }
 function crystal(m,x,y,z,r,h,color,tip){
  m.cyl(x,y,z,r*.7,r*.54,h*.18,color,5,1.43);
  m.cyl(x,y,z+h*.18,r,r*.77,h*.56,color,5,.86);
  m.cyl(x,y,z+h*.74,r*.86,r*.66,h*.26,tip,5,.03);
 }
 function pine(m,x,y,z,h,seed,foliage){
  const radius=h*(.22+.08*noise(seed));
  m.cyl(x,y,z,h*.052,h*.043,h*.68,"#574944",7,.55);
  for(let j=0;j<3;j++) {
   const size=radius*(1-j*.20),tip=z+h*(.63+j*.18);
   m.cyl(x+j*.8,y-j*.6,tip-h*.34,size,size*.72,h*.34,foliage[j],7,.025);
  }
 }
 function maple(m,x,y,z,h,seed,colors){
  const bark="#574750",b=[x+h*.025,y,z+h*.43],top=[x-h*.059,y+h*.025,z+h*.74];
  m.beam([x,y,z],b,h*.070,bark,7);m.beam(b,top,h*.052,bark,7);
  for(let i=0;i<6;i++){
   const a=i*tau/6+noise(seed)*2,spread=h*(.23+.16*noise(i+seed));
   const tip=[x+Math.cos(a)*spread,y+Math.sin(a)*spread*.72,z+h*(.61+.2*noise(seed+i*3))];
   const mid=[x+(tip[0]-x)*.67,y+(tip[1]-y)*.67,tip[2]-h*.16];
   m.beam(i%2?b:top,mid,h*.03,bark,5);m.beam(mid,tip,h*.022,bark,5);
   m.ball(...tip,h*.29,h*.22,h*.19,colors[i%colors.length],6);
  }
  m.ball(top[0],top[1],z+h*.85,h*.27,h*.21,h*.2,colors[1],7);
  // Small leafy offshoots finish the modeled crown in the fox grove.
  if(colors[0]==="#a85477"||colors[0]==="#965f82"||colors[0]==="#995683"){
   m.panel?.("branch",x+h*.23,y+h*.06,z+h*.58,h*.45,h*.31,.16+noise(seed)*.7);
   m.panel?.("branch",x-h*.23,y-h*.04,z+h*.61,h*.39,h*.27,1.72+noise(seed+1)*.6);
  }
 }
 function mossIsland(m,x,y,rx,ry,seed){
  rock(m,x,y,-88,rx,ry,103,seed,["#466363","#597a70","#53766b","#658371"]);
 }
 function grove(m,x,y,h,seed,colors){
  group(m,x,y,0,h*.45,h,()=>maple(m,x,y,0,h,seed,colors));
 }
 function rangescape(m,scene){
  const colors=scene==="forest"?["#60768c","#626b8b","#738698","#607b90"]:
   scene==="garden"?["#587c76","#6e8a80","#7b9481","#648784"]:
   ["#566b7d","#546479","#6a7c87","#647d85"];
  for(let i=0;i<28;i++){
   const a=i*tau/28+noise(i+4)*.095,r=1+noise(i+41)*.15;
   const x=800+Math.cos(a)*1580*r,y=490+Math.sin(a)*1110*r;
   rock(m,x,y,-186,150+noise(i+61)*195,132+noise(i+51)*140,180+noise(i+19)*370,i+71,colors);
  }
 }
 function inlay(m,x,y,z,r,c){
  for(let i=0;i<8;i++){
   const a=i*tau/8,dx=Math.cos(a),dy=Math.sin(a)*.71;
   m.beam([x+dx*r*.7,y+dy*r*.7,z],[x+dx*r,y+dy*r,z],1.8,c,4);
  }
 }
 function lantern(m,x,y,h,color){
  m.box(x,y,0,20,14,6,slate);m.box(x,y,6,8,6,h*.67,metal);
  m.cyl(x,y,h*.62,13,9,4,brass,6,1.24);
  m.cyl(x,y,h*.62+4,12,8,h*.27,color,6,.88);
  m.cyl(x,y,h*.91,16,11,h*.10,slate,6,.25);
 }
 // A pitched gable roof with projecting corner tiles and a raised, capped ridge.
 function gable(m,x,y,z,w,d,h,roof="#355c63"){
  const eaves=[[x-w/2,y-d/2,z+5],[x+w/2,y-d/2,z+5],[x+w/2,y+d/2,z+5],[x-w/2,y+d/2,z+5]];
  const a=[x-w*.38,y,z+h],b=[x+w*.38,y,z+h];
  m.quad(eaves[0],eaves[1],b,a,roof);m.quad(eaves[2],eaves[3],a,b,roof);
  m.tri(eaves[3],eaves[0],a,"#466667");m.tri(eaves[1],eaves[2],b,"#466667");
  m.quad(eaves[3],eaves[2],eaves[1],eaves[0],dark);
  m.beam(a,b,4.7,brass,6);
  for(let i=0;i<4;i++){
   const p=eaves[i],q=eaves[(i+1)%4];m.beam(p,q,3,patina,6);
   m.beam(p,[p[0]+Math.sign(p[0]-x)*9,p[1]+Math.sign(p[1]-y)*5,z+15],4.1,brass,6);
  }
  for(let j=-2;j<=2;j++)for(const side of [-1,1]){
   const dx=w*j*.13;
   m.beam([x+dx,y,z+h+1],[x+dx*1.08,y+side*d*.5,z+6],1.7,"#739492",4);
  }
 }
 function shrineGate(m,x,y,z,w,h){
  const d=w*.49;
  group(m,x,y,z,w*.62,h+45,()=>{
   for(const i of [-1,1])for(const j of [-1,1]){
    const px=x+i*w*.33,py=y+j*d*.27;
    m.box(px,py,z,21,15,8,stone);m.box(px,py,z+8,12,9,h-8,"#a95656");
    m.box(px,py,z+h-12,23,15,8,brass);
   }
   m.box(x,y,z+h-2,w*.85,d*.7,10,"#67484f");
   gable(m,x,y,z+h+7,w,d,25);
   for(const j of [-1,1]){m.box(x,y+j*d*.34,z+h-15,39,4,15,dark);m.box(x,y+j*d*.37,z+h-9,22,2,3,glow)}
   for(const s of [-1,1]){
    const px=x+s*w*.44,py=y+d*.37;
    m.beam([px,py,z+h-5],[px,py,z+h+7],1.2,brass,4);
    m.panel?.("lantern",px,py,z+h-27,15,23,.21+s*.3);
   }
   m.panel?.("bannerGold",x-w*.345,y+d*.33,z+h-49,14,40,.15);
  });
 }
 function drum(m,x,y,z,r,h){
  band(m,x,y,z,r*.75,r*.55,9,slate);
  m.cyl(x,y,z+9,r*.60,r*.44,h*.22,brass,10,1.25);
  m.cyl(x,y,z+9+h*.22,r*.87,r*.65,h*.56,"#97544d",12,.97);
  for(const t of [.24,.68,.78])band(m,x,y,z+h*t+6,r*.89,r*.67,5,brass);
  m.cyl(x,y,z+h*.79+6,r*.86,r*.65,h*.10,"#dbc7a2",12,.98);
  inlay(m,x,y,z+h*.89+7,r*.72,"#8a634c");
  for(let i=0;i<10;i++){
   const a=i*tau/10,b=(i+1)*tau/10;
   m.beam([x+Math.cos(a)*r*.86,y+Math.sin(a)*r*.65,z+h*.28+5],
    [x+Math.cos(b)*r*.86,y+Math.sin(b)*r*.65,z+h*.72+5],1.8,"#e7bf85",4);
  }
 }
 function relayMast(m,x,y,h){
  group(m,x,y,0,h*.24,h+20,()=>{
   m.cyl(x,y,-12,30,21,20,stone,8,.9);
   m.cyl(x,y,8,17,12,h*.58,"#65778b",8,.57);
   m.cyl(x,y,h*.48,24,17,12,brass,8,.74);
   for(let j=0;j<4;j++)m.cyl(x,y,h*.58+j*h*.065,16-j,11-j*.6,5,patina,8,.85);
   m.cyl(x,y,h*.59,7,5,h*.38,glow,6,.38);
   for(const sign of [-1,1]){
    m.beam([x+sign*6,y,h*.78],[x+sign*25,y,h*.90],4,brass);
    m.beam([x+sign*25,y,h*.90],[x+sign*28,y,h*1.04],2,glow);
   }
  });
 }
 function yardCrate(m,x,y,w,d){
  const h=47;
  group(m,x,y,0,w*.65,h,()=>{
   m.box(x,y,0,w,d,h,"#955d4d");m.box(x,y,h-8,w+1,d+1,6,"#b47a60");
   for(const v of [-.34,.34])m.box(x+w*v,y,0,4,d+1,h,metal);
   for(const s of [-1,1]){
    m.box(x,y+s*d*.5,5,w,1.6,4,brass);
    m.box(x,y+s*d*.5,h*.5,12,2,4,glow);
   }
  });
 }
 function court(m){
  rangescape(m,"court");
  shrineGate(m,756,102,0,235,134);shrineGate(m,1280,247,-7,140,96);
  for(const [x,y,h] of [[300,240,135],[540,230,154],[946,125,216],[1180,156,162],[-30,520,126],[1520,659,141],[1110,945,107]])relayMast(m,x,y,h);
  // The broken aqueduct is carried by separate thick piers. Its missing span opens toward the ford.
  for(const [x,y,len,yaw] of [[186,184,290,-.08],[1320,125,350,.10],[1390,812,250,-.13]]){
   group(m,x,y,0,len*.55,84,()=>{
    for(let k=-1;k<=1;k++) {
     const a=x+k*len*.37;
     m.box(a,y,-75,44,35,141,slate);m.box(a,y,59,53,42,12,stone);
    }
    m.box(x,y,69,len,43,12,stone,yaw);m.box(x,y,81,len*.96,23,3,patina,yaw);
   });
  }
  for(const [x,y] of [[125,730],[300,171],[540,118],[985,862],[1470,645],[1160,200],[80,391],[1392,356]]){
   mossIsland(m,x,y,66,39,x+y);
   rock(m,x,y,4,33,24,52+(x%35),x,[stone,slate,"#748e83","#7e878a"]);
   crystal(m,x+18,y-3,12,10,39,"#5b9d9e",glow);
  }
  for(const [x,y,h] of [[82,276,140],[404,143,147],[1110,96,126],[1375,314,148],[1270,734,112],[-50,700,155],[483,1012,138]])grove(m,x,y,h,x,["#5b877f","#79a393","#638d81"]);
 }
 function herb(m,x,y,z,h,color){
  for(let j=0;j<5;j++){
   const a=j*tau/5+1.1,dx=Math.cos(a)*h*.4,dy=Math.sin(a)*h*.32;
   const base=[x,y,z+1],tip=[x+dx,y+dy,z+h*(.7+.18*(j%2))],mid=[x+dx*.43,y+dy*.43,z+h*.49];
   const side=[-Math.sin(a)*h*.11,Math.cos(a)*h*.08];
   const l=[mid[0]+side[0],mid[1]+side[1],mid[2]],r=[mid[0]-side[0],mid[1]-side[1],mid[2]];
   m.tri(base,l,tip,color);m.tri(base,tip,r,"#49896d");
  }
  m.beam([x,y,z],[x,y,z+h],Math.max(.7,h*.025),"#7e975d",4);
  m.ball(x,y,z+h,h*.11,h*.08,h*.12,"#ffca91",5);
 }
 function glasshouse(m,x,y,w,d){
  group(m,x,y,0,w*.62,114,()=>{
   m.box(x,y,0,w,d,16,"#a68f7e");
   for(let i=0;i<6;i++){
    const px=x-w*.49+i*w*.196;
    for(const j of [-1,1]){
     const bottom=[px,y+j*d*.48,14],eave=[px,y+j*d*.48,65],peak=[px,y,103];
     m.beam(bottom,eave,3,patina);m.beam(eave,peak,3,patina);
     if(i<5&&i%2===0)m.quad(eave,[px+w*.196,y+j*d*.48,65],[px+w*.196,y,103],peak,"#7aa9a7");
    }
   }
   for(const j of [-1,1])for(const z of [32,65])m.beam([x-w*.49,y+j*d*.48,z],[x+w*.49,y+j*d*.48,z],2.6,"#b2af83");
   m.beam([x-w*.51,y,103],[x+w*.51,y,103],4,brass);
   for(let k=-2;k<=2;k++)herb(m,x+k*w*.15,y,16,45,"#a7c97b");
  });
 }
 function meadow(m,poly,seed){
  const {x,y,w,d}=extents(poly);
  const rim="#969777",loam="#806c55";
  const points=poly.map(([a,b])=>[a,b,5]);
  for(let i=0;i<poly.length;i++){
   const j=(i+1)%poly.length;m.quad([...poly[i],0],[...poly[j],0],points[j],points[i],rim);
  }
  for(const [a,b,c] of earTriangles(poly))m.tri(points[a],points[b],points[c],loam);
  for(let j=0;j<6;j++)for(let i=0;i<13;i++){
   const px=x+w*((i+.3+noise(seed+i)*.25)/13-.5),py=y+d*((j+.42)/6-.5);
   if(!contains(poly,px,py))continue;
   herb(m,px,py,5,16+noise(seed+i*8+j)*11,["#9bcf79","#7fbd89","#b5bd80"][j%3]);
  }
 }
 function garden(m){
  // Terraces continue past the playable path. Only the stream beds reach water level.
  const terraces=[
   [[-30,90],[240,50],[578,110],[611,276],[518,386],[473,484],[540,641],[556,742],[534,904],[-30,932]],
   [[444,68],[946,33],[1525,107],[1588,245],[1411,306],[1228,326],[1047,302],[804,334],[607,313],[511,329]],
   [[1184,740],[1098,680],[1125,626],[1290,565],[1441,451],[1608,341],[1685,383],[1663,906],[1283,902]],
   [[808,912],[814,716],[847,651],[956,594],[1033,578],[1077,608],[1004,658],[924,745],[930,895]]
  ];
  for(const poly of terraces){
   const top=poly.map(([x,y])=>[x,y,-2]);
   for(const [a,b,c] of earTriangles(poly)){
    m.tri(top[a],top[b],top[c],"#617558");
    const uv=i=>[Math.min(.98,Math.max(.01,poly[i][0]/1600)),Math.min(.98,Math.max(.45,poly[i][1]/900))];
    if(poly[a][1]>360&&poly[b][1]>360&&poly[c][1]>360)m.panels.push({name:"gardenPaint",surface:[a,b,c].map(i=>[poly[i][0],poly[i][1],-1,...uv(i)])})
   }
   for(let i=0;i<poly.length;i++){
    const j=(i+1)%poly.length;m.quad(top[i],top[j],[...poly[j],-50],[...poly[i],-50],"#657563")
   }
  }
  for(const [x,y,sz] of [[23,300,102],[155,213,97],[309,115,109],[481,119,112],[769,164,92],[866,143,104],[1047,168,84],[1430,151,112],[1550,227,113],[1628,523,93]]){
   m.panel("redMaple",x,y,-2,sz*1.05,sz*.96,x%3*.29);
   rock(m,x+25,y+15,-4,26,17,19,x,["#5b7263","#818a6b","#6c8071"])
  }
  for(const x of [506,844])lantern(m,x,793,42,"#ffd481");
  const paint=(quad,crop)=>{
   const [l,t,r,b]=crop;
   m.paintedQuad("gardenPaint",quad,[[l,b],[r,b],[r,t],[l,t]].map(([u,v])=>[u/880,v/495]))
  };
  // Western dispensing house. The tiers and counter are set into the bank above the trail.
  m.box(367,231,-46,330,94,47,slate);m.box(367,231,0,321,90,104,"#5a4540");
  paint([[207,276.5,0],[527,276.5,0],[527,276.5,101],[207,276.5,101]],[120,100,302,168]);
  paint([[184,289,103],[552,289,103],[514,225,139],[223,225,139]],[99,57,311,103]);
  paint([[223,225,139],[514,225,139],[526,183,113],[212,183,113]],[100,22,303,59]);
  for(const x of [212,344,519]){m.box(x,278,0,8,9,106,"#78533e");lantern(m,x+9,277,61,"#ffc687")}
  mossIsland(m,607,225,106,65,27);
  m.beam([607,230,1],[619,228,90],14,"#594846",8);
  for(const [dx,dy,angle] of [[-38,3,-.12],[1,-11,.6],[41,1,.23]]){
   m.beam([619,228,74],[619+dx,228+dy,116],6,"#63494a",7);
   m.panel("redMaple",616+dx,230+dy,57,133,111,angle)
  }
  glasshouse(m,1262,259,270,69);
  paint([[1145,253,20],[1380,253,20],[1380,253,83],[1145,253,83]],[641,105,786,153]);
  for(const x of [1160,1264,1360]){m.box(x,279,14,54,15,12,"#654b42");herb(m,x,280,27,16,"#a9c676")}
  // A main cart crossing and a narrower inspection footbridge run between matching banks.
  for(const [ax,ay,bx,by,width] of [[1006,543,1120,598,32],[1313,402,1404,418,25]]){
   const len=Math.hypot(bx-ax,(by-ay)/.61),nx=-(by-ay)/.61/len,ny=(bx-ax)/len*.61;
   const edge=(t,side,h)=>[ax+(bx-ax)*t+nx*side*width,ay+(by-ay)*t+ny*side*width,h];
   const count=Math.ceil(len/10);
   for(let i=0;i<count;i++){
    const t=i/count,u=(i+.95)/count,col=i%3===0?"#a88360":"#957557";
    m.quad(edge(t,-1,2),edge(t,1,2),edge(u,1,2),edge(u,-1,2),col)
   }
   for(const side of [-1,1]){
    m.beam(edge(0,side,22),edge(1,side,22),1.8,"#826447",6);
    for(const t of [0,.5,1])m.beam(edge(t,side,-13),edge(t,side,26),2.6,"#715747",6)
   }
  }
  for(const [x,y,r] of [[316,570,66],[1154,789,88],[1493,666,79],[931,774,61]]){
   mossIsland(m,x,y,r,r*.66,x);rock(m,x,y,-1,r*.68,r*.5,23,y,["#658277","#78876d","#9a9a78"]);
   for(let i=0;i<8;i++){const a=i*2.4;herb(m,x+Math.sin(a)*r*.45,y+Math.cos(a)*r*.28,11,18+i%3*6,i%2?"#92a976":"#83986d")}
  }
 }
 function medicineBeds(m,poly){
  const top=poly.map(p=>[...p,9]);
  for(const [a,b,c] of earTriangles(poly))m.tri(top[a],top[b],top[c],"#665f49");
  for(let i=0;i<poly.length;i++){const j=(i+1)%poly.length;m.quad([...poly[i],0],[...poly[j],0],top[j],top[i],"#8c8a71")}
  for(const [x,y,col] of [[658,408,"#a982ac"],[815,377,"#bca6d1"],[894,379,"#ebbc64"],[709,425,"#acc57a"]]){
   for(let i=0;i<23;i++){
    const a=i*2.39,r=6*Math.sqrt(i),xx=x+r*Math.cos(a),yy=y+r*.66*Math.sin(a);
    if(!contains(poly,xx,yy))continue;
    const h=14+9*noise(i+x);herb(m,xx,yy,9,h,"#88a275");
    for(let j=0;j<3;j++)m.ball(xx+Math.cos(j*2)*2,yy+Math.sin(j*2)*1.4,9+h-j*2.7,2,1.5,2,col,5)
   }
  }
  rock(m,839,386,9,30,16,49,71,["#728479","#818e82","#979c89"])
 }
 function chimney(m,x,y,base,h,r){
  group(m,x,y,base,r*1.3,h,()=>{
   m.cyl(x,y,base,r*1.2,r*.9,h*.16,slate,8,.9);
   m.cyl(x,y,base+h*.14,r*.91,r*.68,h*.81,"#876b65",10,.65);
   for(const k of [.28,.52,.72,.91])band(m,x,y,base+h*k,r*(1-k*.32),r*.72*(1-k*.32),5,metal);
   band(m,x,y,base+h*.94,r*.78,r*.58,h*.05,patina);band(m,x,y,base+h*.99,r*.66,r*.48,2,"#e79c66");
  });
 }
 function furnace(m,x,y,z,r,h){
  group(m,x,y,z,1.3*r,h+29,()=>{
   m.cyl(x,y,z,r*.94,r*.66,h*.14,metal,10,1.04);
   m.cyl(x,y,z+h*.14,r,r*.70,h*.56,"#935f50",10,.86);
   m.cyl(x,y,z+h*.70,r*.86,r*.60,h*.22,slate,10,.46);
   for(const k of [.22,.52,.71])band(m,x,y,z+h*k,r*(1.06-k*.16),r*.71*(1.06-k*.16),5,brass);
   for(let i=0;i<6;i++){
    const a=i*tau/6,px=x+Math.cos(a)*r*.9,py=y+Math.sin(a)*r*.65;
    m.beam([px,py,z+h*.28],[px,py,z+h*.48],3.7,"#ffb477",5);
   }
   band(m,x,y,z+h*.92,r*.5,r*.35,7,metal);crystal(m,x,y,z+h*.92,r*.28,h*.21,"#de8a55","#ffcb74");
  });
 }
 function foundryBlock(m,poly,i){
  const {x,y,w,d}=extents(poly),large=w>280;
  const h=large?26:19;
  for(let j=0;j<poly.length;j++){
   const a=poly[j],b=poly[(j+1)%poly.length];
   m.quad([...a,0],[...b,0],[...b,h],[...a,h],"#5d6270");
  }
  for(const [a,b,c] of earTriangles(poly))m.tri([...poly[a],h],[...poly[b],h],[...poly[c],h],"#6f777e");
  if(large) {
   furnace(m,x-27,y,h,Math.min(w*.27,83),107);chimney(m,x+87,y-22,h,132,26);
   for(let k=-1;k<=1;k++){
    const py=y+k*19;
    m.beam([x-48,py,h+12],[x-w*.30,py,h+12],4.8,patina);
    m.beam([x-w*.30,py,h+12],[x-w*.34,py,h+28],4.8,brass);
   }
  }else{
   const r=Math.min(w*.27,d*.43);
   if(i%3===1)furnace(m,x,y,h,r,49);
   else if(i%3===2)chimney(m,x,y,h,56,r*.72);
   else{
    m.box(x,y,h,w*.70,d*.64,24,metal);
    for(let j=-1;j<=1;j++)m.box(x+j*w*.19,y,h+24,3,d*.56,5,brass);
   }
  }
 }
 function crane(m,x,y,w){
  group(m,x,y,0,w*.56,161,()=>{
   for(const s of [-1,1]){
    const px=x+s*w*.46;
    for(const j of [-1,1])m.beam([px+j*16,y+j*15,0],[px,y,132],5,metal);
    m.box(px,y,0,48,36,10,slate);
   }
   for(const z of [120,146])m.box(x,y,z,w,12,6,"#ad7956");
   for(let i=0;i<8;i++){
    const x1=x-w*.5+i*w/8,x2=x1+w/8;
    m.beam([x1,y,124],[x2,y,146],3,brass);m.beam([x1,y,146],[x2,y,124],2.4,metal);
   }
   const hook=x+w*.14;m.box(hook,y,138,30,21,15,patina);
   m.beam([hook,y,140],[hook,y,76],1.9,metal);
   m.beam([hook,y,75],[hook+9,y,68],3.2,brass);m.beam([hook+9,y,68],[hook+14,y,75],3.2,brass);
  });
 }
 function works(m){
  rangescape(m,"works");
  crane(m,791,119,418);crane(m,1514,680,235);
  for(const [x,y,h,r] of [[290,235,195,31],[470,108,218,37],[561,74,174,34],[1274,117,184,36],[1364,160,156,29],[1497,269,153,28],[225,816,132,27],[1263,910,167,36]])chimney(m,x,y,-32,h,r);
  for(const [x,y,w] of [[151,539,184],[1390,145,160],[1278,863,210]]){
   m.box(x,y,-44,w,95,110,slate);gable(m,x,y,66,w+19,105,26,"#505c6b");
   for(let i=-2;i<=2;i++)for(const s of [-1,1]){
    m.box(x+i*w*.16,y+s*48,24,13,2,18,"#eead6f");
   }
  }
 }
 function mirrors(m,x,y,z,r,axis){
  ring(m,x,y,z,r,5,brass,true,axis,18);ring(m,x,y,z,r*.86,2.8,"#93cfd1",true,axis+.22,14);
  for(let i=0;i<6;i++){
   const a=i*tau/6,dx=Math.cos(a)*r;
   const px=x+dx*Math.cos(axis),py=y+dx*Math.sin(axis)*.71,pz=z+Math.sin(a)*r;
   crystal(m,px,py,pz-7,4,15,"#b785af","#ffcae2");
  }
 }
 function forest(m){
  rangescape(m,"forest");
  const leafSets=[["#995683","#d4839c","#b86794"],["#677d9d","#8091b3","#637c9c"],["#795779","#b4779d","#976d9d"]];
  for(let i=0;i<26;i++){
   const a=i*tau/26,r=.98+noise(i+51)*.18,x=787+Math.cos(a)*888*r,y=490+Math.sin(a)*442*r;
   if(x>530&&x<1080&&y>700)continue;
   const h=121+noise(i+91)*134; mossIsland(m,x,y,63,42,i+17);
   if(i%3===1)pine(m,x,y,6,h,i,["#426d70","#568387","#78a198"]);
   else grove(m,x,y,h,i+5,leafSets[i%3]);
  }
  // An armillary observatory sits above the north terrace; the mirrors form a hollow cage.
  const x=822,y=115;
  mossIsland(m,x,y,141,84,91);
  group(m,x,y,0,119,224,()=>{
   band(m,x,y,6,74,49,13,slate);band(m,x,y,19,58,40,8,brass);
   for(const s of [-1,1]){
    m.beam([x+s*51,y,23],[x+s*76,y,132],9,patina);
    m.beam([x+s*76,y,132],[x+s*49,y,164],6,brass);
   }
   mirrors(m,x,y,140,65,.12);mirrors(m,x,y,140,48,1.57);
   crystal(m,x,y,91,14,94,"#76abbb","#c7ecdc");
  });
  for(const [x,y] of [[436,215],[1183,187],[1511,447],[458,682],[1209,674]]){
   group(m,x,y,0,38,91,()=>{
    rock(m,x,y,-11,27,18,59,x,[slate,stone,patina]);crystal(m,x+10,y,18,12,62,"#86b6ad","#b8fbde");
    m.panel?.("stoneHerb",x-12,y+9,0,28,22,.5);
   });
  }
 }
 // Small raised paving, threshold sleepers and ceremonial rings make individual approaches legible.
 function pathDress(m,layout,site){
  const route={
   forest:[[818,886],[812,794],[806,675],[800,561],[806,466],[818,353],[819,263]],
   court:[[410,852],[482,762],[571,691],[696,638],[785,532],[833,468],[904,387],[995,326]],
   works:[[783,866],[778,765],[773,651],[737,568],[731,468],[760,361],[792,254]]
  }[site];
  const accent={court:"#829691",garden:"#af9976",forest:"#a1999f",works:"#c59b72"}[site];
  const ok=(x,y)=>contains(layout.edge,x,y)&&!layout.blocks.some(p=>contains(p,x,y));
  for(let i=0;i<route.length-1;i++){
   const [ax,ay]=route[i],[bx,by]=route[i+1],dx=bx-ax,dy=(by-ay)/.61;
   const len=Math.hypot(dx,dy),steps=Math.max(2,Math.round(len/31)),nx=-dy/len,ny=dx/len;
   for(let j=0;j<steps;j++){
    const t=j/steps,px=ax+(bx-ax)*t,py=ay+(by-ay)*t;
    for(const side of [-1,1]){
     const shift=site==="garden"?10:25,xx=px+nx*side*shift,yy=py+ny*side*shift*.61;
     if(!ok(xx,yy)||!ok(xx+nx*9,yy+ny*7)||!ok(xx-nx*9,yy-ny*7))continue;
     const direction=Math.atan2(dy,dx),w=site==="works"?16:site==="garden"?14:21;
     m.box(xx,yy,.3,w,site==="works"?1.8:8,.7,accent,direction+(j%3===1?.065:0));
    }
   }
  }
  if(site==="court"||site==="forest"){
   const x=site==="court"?798:824,y=site==="court"?474:434,c=site==="court"?"#969e9d":"#91afa0";
   for(const r of [53,64,132])ring(m,x,y,1.3,r,r<100?1.3:1.9,c,false,0,24);
   inlay(m,x,y,1.6,115,site==="court"?brass:"#beb0a5");
   for(let i=0;i<12;i++){
    const a=i*tau/12,r=134,xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.71;
    m.cyl(xx,yy,.4,4.5,3,2.2,c,4);m.cyl(xx,yy,2.6,2.4,1.6,.6,brass,4);
   }
  }
 }
 // Intertidal ledges follow the surveyed shore. Only the upstream mineral terraces and
 // shallow mudbanks support reeds; the exposed slate on the other bends remains bare.
 function riparian(m,layout,scene){
  const edge=layout.edge,green=scene==="garden",wooded=scene==="forest";
  const highColor=green?"#849369":wooded?"#76857c":"#76847e";
  const lowColor=green?"#668c80":wooded?"#668786":"#648184";
  const mossColor=green?"#a5a277":wooded?"#929483":"#8e9184";
  const area=edge.reduce((sum,a,i)=>{const b=edge[(i+1)%edge.length];return sum+a[0]*b[1]-a[1]*b[0]},0);
  const winding=Math.sign(area)||1;
  function normal(a,b){
   const dx=b[0]-a[0],dy=(b[1]-a[1])/.61,len=Math.hypot(dx,dy)||1;
   return [winding*dy/len,-winding*dx/len];
  }
  function offset(p,n,r,z){return [p[0]+n[0]*r,p[1]+n[1]*r*.61,z]}
  const shore=edge.map((p,i)=>{
   const a=normal(edge[(i+edge.length-1)%edge.length],p),b=normal(p,edge[(i+1)%edge.length]);
   const nx=a[0]+b[0],ny=a[1]+b[1],l=Math.hypot(nx,ny)||1,n=[nx/l,ny/l];
   const span=14+noise(i+14)*21;
   return [offset(p,n,.2,-2),offset(p,n,span*.52,-12-noise(i+3)*4),
    offset(p,n,span,-24-noise(i+16)*5),offset(p,n,span*1.72,-45),offset(p,n,span*1.94,-51)];
  });
  for(let i=0;i<edge.length;i++){
   const j=(i+1)%edge.length;
   for(let k=0;k<4;k++){
    const a=shore[i][k],b=shore[j][k],c=shore[j][k+1],d=shore[i][k+1];
    const color=[highColor,mossColor,lowColor,"#678d8b"][k];
    if(winding>0)m.quad(a,d,c,b,color);else m.quad(a,b,c,d,color);
   }
  }
  // Fold each lanceolate blade on its midrib to read at grazing angles in orbit.
  function fan(x,y,z,h,seed,aquatic=false){
   const shades=green?["#719559","#a7af71"]:wooded?["#688776","#95a382"]:["#7e915f","#a5aa78"];
   const count=aquatic?7:5;
   for(let j=0;j<count;j++){
    const a=tau*j/count+noise(seed+j)*.7,dx=Math.cos(a),dy=Math.sin(a);
    const tall=h*(.58+.42*noise(seed+5*j)),lean=tall*(aquatic?.53:.8),width=h*(aquatic?.09:.12);
    const bx=x+dx*h*.05,by=y+dy*h*.03,mx=x+dx*lean*.41,my=y+dy*lean*.25;
    const root=[bx,by,z],tip=[x+dx*lean,y+dy*lean*.61,z+tall];
    const mid=[mx+dx*width*.4,my+dy*width*.24,z+tall*.57];
    const left=[mx-dy*width,my+dx*width*.61,z+tall*.51],right=[mx+dy*width,my-dx*width*.61,z+tall*.51];
    m.tri(root,left,mid,shades[0]);m.tri(mid,left,tip,shades[0]);
    m.tri(root,mid,right,shades[1]);m.tri(mid,tip,right,shades[1]);
   }
   if(aquatic){
    for(let j=0;j<2;j++){
     const dx=(noise(seed+31+j)*2-1)*h*.28,dy=(noise(seed+37+j)*2-1)*h*.18;
     const tip=[x+dx,y+dy,z+h*(1.12+.14*j)];
     m.beam([x,y,z],tip,Math.max(.6,h*.021),"#a79c6e",4);
     m.ball(...tip,1.9,1.3,h*.105,green?"#c69e73":"#ac9990",5);
    }
   }
  }
  const paleStone=green?["#858d76","#919d87"]:wooded?["#788a87","#92a49e"]:["#75868b","#92a1a2"];
  let carry=0,patch=0;
  for(let i=0;i<edge.length;i++){
   const a=edge[i],b=edge[(i+1)%edge.length],len=Math.hypot(b[0]-a[0],(b[1]-a[1])/.61);
   if(!len)continue;
   const n=normal(a,b);
   for(;carry<len;carry+=green?65:wooded?68:110){
    const v=carry/len,pt=[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v],k=patch++;
    const broad=(noise(k+7)>.56),reach=broad?58:32;
    const [px,py]=offset(pt,n,reach,0);
    if(contains(edge,px,py)||contains(edge,px+n[0]*13,py+n[1]*8))continue;
    const landX=pt[0]-n[0]*4,landY=pt[1]-n[1]*2.4;
    const z=broad?-38:-27;
    const r=(broad?26:13)*(1+.45*noise(k+4));
    m.ball(px,py,z-9,r,r*.62,13+noise(k+1)*6,lowColor,7);
    for(let l=0;l<(broad?4:2);l++){
     const size=3+noise(k*7+l)*9;
     m.ball(px+(noise(k+l+12)-.5)*r*1.5,py+(noise(k-l+4)-.5)*r*.9,z+size*.33,size,size*.7,size*.59,paleStone[l%2],6);
    }
    if(green||wooded||k%3===0){
     fan(px,py,z+3,19+noise(k+83)*20,k*9+2,true);
     if(broad)fan(px+n[1]*r*.53,py-n[0]*r*.32,z,13+noise(k)*11,k+11);
    }
    if(k%2===0&&contains(edge,landX,landY))fan(landX,landY,.5,7.5+noise(k+45)*6,k*3);
   }
   carry-=len;
  }
  if(!wooded&&!green)return;
  const bounds=extents(edge);
  for(let i=0;i<184;i++){
   const px=bounds.x+(noise(i*2+101)-.5)*bounds.w,py=bounds.y+(noise(i*3+175)-.5)*bounds.d;
   if(!contains(edge,px,py)||layout.blocks.some(p=>contains(p,px,py)))continue;
   if(wooded&&Math.hypot(px-824,(py-434)/.61)<153)continue;
   fan(px,py,.3,3.5+noise(i+42)*4,i*11+22);
   if(i%6===0){
    for(let j=0;j<3;j++){
     const xx=px+noise(i+5*j)*9,yy=py+noise(i+7*j)*5,r=1.5+noise(j+i)*1.8;
     m.cyl(xx,yy,0,r*.27,r*.2,r*1.5,"#c2b699",5);
     m.ball(xx,yy,r*1.52,r,r*.72,r*.47,wooded?"#b8899d":"#bf9778",6);
    }
   }
  }
  // Upland hummocks flank the arrival causeways and the first forks on each map.
  if(green)return;
  const groves=wooded?[[557,820,91],[1060,815,111],[555,708,71],[1107,708,86],[459,232,77],[1181,256,84]]:
   [[450,804,80],[891,833,95],[418,718,72],[897,647,68],[239,377,77],[1351,698,75]];
  for(const [x,y,h] of groves){
   if(contains(edge,x,y))continue;
   const ground=h*.57;mossIsland(m,x,y,ground,ground*.65,x);
   group(m,x,y,0,h*.4,h,()=>{
    if(wooded)maple(m,x,y,8,h,x,["#965f82","#bc8195","#b46e8d"]);
    else pine(m,x,y,9,h,x,["#547b70","#698b72","#8da47c"]);
   });
   if(wooded)m.panel?.("stoneHerb",x+ground*.36,y+ground*.32,7,29,23,-.28);
   for(let i=0;i<5;i++){
    const a=i*tau/5+.3,xx=x+Math.cos(a)*ground*.68,yy=y+Math.sin(a)*ground*.45;
    fan(xx,yy,5,17+noise(i+x)*9,x+i);
   }
  }
 }
 // Set dressing shares its pillar footprints with the collision survey.
 function sanctuarySet(m,id){
  const hot=id==="furnace",c=sanctuaryPlan[id],accent=hot?"#ffbc65":"#99eed7";
  const metal=hot?"#8b633d":"#60827a",old=m.material;m.material=35;
  for(const radius of [c.radius*.69,c.radius]){
   ring(m,c.x,c.y,1.1,radius,1.25,metal,false,0,48);
   inlay(m,c.x,c.y,1.3,radius,hot?"#b58351":"#82a89c")
  }
  for(const [x,y] of c.pillars){
   const h=hot?58:78;
   m.box(x,y,0,25,16,5,"#777e72");m.box(x,y,5,21,13,6,metal);
   m.box(x,y,11,15,10,h-8,hot?"#555956":"#536761");
   for(const z of [20,h-12,h-4]){
    m.box(x,y,z,19,13,3.6,metal);m.box(x,y,z+3.6,17,11,2.4,accent);
   }
   gable(m,x,y,h+3,32,20,8,hot?"#5d5b52":"#526b68");
  }
  if(hot){
   // The furnace rises behind the fighting ring, away from its open approach.
   const fy=c.y-123;
   m.cyl(c.x,fy,-47,54,38,50,"#535b52",12);
   m.cyl(c.x,fy,3,48,33,6,"#777868",12);
   furnace(m,c.x,fy,9,38,64);gable(m,c.x,fy,83,100,60,18,"#60584f");
  }else{
   const [left,right]=c.pillars,gy=left[1],gx=(left[0]+right[0])/2,span=right[0]-left[0];
   m.box(gx,gy,74,span+17,13,10,metal);gable(m,gx,gy,84,span+37,35,14,"#506e70");
   mirrors(m,gx,gy,47,25,0);m.box(gx,gy+6,78,span*.6,2,2,accent);
  }
  m.material=old
 }
 function build(scene,layout,m){
  const scenes={court,garden,works,forest};if(!Object.hasOwn(scenes,scene))return false;
  scenes[scene](m);if(scene!=="garden")pathDress(m,layout,scene);
  if(scene!=="works")riparian(m,layout,scene);
  for(const [i,poly] of (layout.blocks||[]).entries()){
   const {x,y,w,d}=extents(poly);
   if(poly.length===4&&Math.abs(w-42)<1&&Math.abs(d-23)<1)yardCrate(m,x,y,w,d);
   else if(scene==="works")foundryBlock(m,poly,i);
   else if(scene==="garden"){if(i===0)medicineBeds(m,poly)}
   else if(scene==="forest"){
    meadow(m,poly,45);grove(m,x,y,143,5,["#a85477","#d78397","#c26a84"]);
    rock(m,x-w*.21,y,6,25,18,47,83,["#597277","#647a79","#899180"]);
   }
  }
  return true;
 }
 return {build,sanctuarySet,gable,herb,crystal,ring,inlay,lantern,drum,furnace,mirrors,yardCrate};
})();

function buildFieldModels(scene,layout,m){return fieldMesh.build(scene,layout,m)}

const fixtureMeshIds=new Set(["gauge","table","archive","repairBench","dispatch","board","toDen","forge","lab","altar","store","depart","gate","lift","relay","passage","cityRoad","mirrorAltar","echoGate","scripture","foxHusk","pelt","supply","orebox","apothecary","plant","ledger","circuit","reliquary","vault","rival","beast","bull"]);

function buildSiteModel(m,id,x,y,kind,t=0,opened=false){
 const metal="#364555",rim="#b58e60",stone="#768780",mint="#80ead7",gold="#e9b16a";
 const wood="#765347",ink="#263843",jade="#4f8b89",ivory="#dbc7a5";
 const key=kind==="fixture"||kind==="station"||kind==="den"||kind==="container"||!kind?id:kind;
 const box=(dx,dy,z,w,d,h,c,a=0)=>m.box(x+dx,y+dy,z,w,d,h,c,a);
 const cyl=(dx,dy,z,rx,ry,h,c,s=8,r=1)=>m.cyl(x+dx,y+dy,z,rx,ry,h,c,s,r);
 const beam=(a,b,r,c)=>m.beam([x+a[0],y+a[1],a[2]],[x+b[0],y+b[1],b[2]],r,c,5);
 function screen(dx,dy,z,w=22,h=14,c=mint){
  box(dx,dy,z,w+4,5,h+4,metal);box(dx,dy+3,z+2,w,1,h,c);
  for(let i=0;i<3;i++)box(dx-w*.18,dy+3.7,z+4+i*h*.23,w*(.52-i*.07),.6,1,ink);
 }
 function rack(w,d,h){
  for(const i of [-1,1])for(const j of [-1,1])box(i*(w*.5-3),j*(d*.5-3),0,5,5,h,metal);
  box(0,0,h,w,d,4,wood);box(0,0,h*.34,w-3,d-3,3,wood);
 }
 function chest(w,d,h,color,accent){
  box(0,0,1,w,d,h, color);
  for(const s of [-1,1]){box(s*w*.34,0,0,3,d+2,h+1,rim);box(0,s*d*.51,3,w,2,3,metal)}
  if(opened) {
   box(0,0,h,w-3,d-3,1,ink);
   box(0,-d*.46,h,w+2,4,d*.65,color);
   box(0,-d*.44,h+d*.54,w+3,5,3,accent);box(0,1,h+.5,w*.39,d*.37,1.5,rim);
  }else{
   box(0,0,h,w+3,d+2,5,color);
   for(const s of [-1,1])box(s*w*.34,0,h+5,3,d+2,1.2,rim);
   box(0,d*.52,h-3,8,3,7,metal);box(0,d*.54,h-1,4,2,2,accent);
  }
 }
 function cabinet(relic){
  const w=34,base=relic?wood:jade;
  box(0,0,0,w,16,3,metal);box(0,0,3,w-2,15,25,base);
  for(let i=0;i<3;i++){
   const offset=opened&&i===1?4:0;
   box(0,8+offset,5+i*7,w-6,3+offset,6,relic?"#996850":"#79968a");
   box(0,10+offset,7+i*7,5,2,1.8,rim);
  }
  box(0,0,28,w+4,19,3,rim);
  if(relic)fieldMesh.crystal(m,x,y,31,4,11,"#b89077","#f5c98b");
  else for(const dx of [-8,5]){cyl(dx,0,31,4,3,6,ivory);cyl(dx,0,37,2.5,2,2,wood)}
 }
 function array(c,high=false){
  cyl(0,0,.4,33,24,3.7,metal,12);cyl(0,0,4.1,29,20,1.2,jade,12);
  fieldMesh.ring(m,x,y,5.5,24,1.3,c,false,0,12);fieldMesh.inlay(m,x,y,6,22,c);
  if(high){
   for(const s of [-1,1]){cyl(s*28,0,0,6,4,25,metal,6);fieldMesh.crystal(m,x+s*28,y,25,4,11,jade,c)}
  }
 }
 const type=fixtureMeshIds.has(id)?id:key;
 switch(type){
  case "gauge":
   box(0,0,0,16,13,5,stone);box(0,0,5,7,5,64,ivory);
   for(let i=0;i<10;i++)box(i%2,2.8,10+i*5, i%2?3:6,1,1.4,i%3===0?"#bf664e":metal);
   screen(-7,0,34,12,8);break;
  case "table":
   rack(46,30,22);cyl(0,0,26,17,12,2,jade);
   for(const [dx,dy,h] of [[-7,1,9],[1,-3,17],[8,2,11]])fieldMesh.crystal(m,x+dx,y+dy,28,4,h,jade,mint);
   break;
  case "archive":case "store":
   box(0,0,0,40,19,42,metal);box(0,0,40,43,22,4,rim);
   for(let i=0;i<3;i++)for(const side of [-1,1]){
    box(side*9,10,4+i*11,15,2,9,jade);box(side*9,11.4,8+i*11,5,1.6,2,ivory);
   }
   break;
  case "repairBench":
   rack(50,23,24);box(-7,0,28,18,10,6,metal);box(-9,0,34,7,12,3,rim);
   beam([3,6,30],[18,1,30],1.5,ivory);cyl(15,-3,28,4,3,6,rim);break;
  case "board":case "dispatch":case "relay":
   box(0,0,0,29,19,4,metal);box(0,0,4,22,14,28,jade);
   box(0,0,30,29,17,6,metal);screen(0,-3,35,22,type==="board"?23:13,type==="relay"?gold:mint);
   for(const dx of [-8,-3,3,8])box(dx,4,36,3,3,1.5,dx<0?ivory:gold);break;
  case "toDen":case "depart":case "gate":case "echoGate":
   array(type==="echoGate"?"#dcaddb":mint,true);break;
  case "mirrorAltar":
   array("#edbada");fieldMesh.mirrors(m,x,y-5,34,20,.1);
   fieldMesh.crystal(m,x,y-5,19,4,24,jade,mint);break;
  case "altar":
   array(gold);cyl(0,0,6,14,10,4,"#b99b72",12,.88);
   for(const dx of [-17,17]){cyl(dx,-8,6,3,2,8,wood);cyl(dx,-8,14,2,1.5,3,gold)}
   break;
  case "forge":fieldMesh.furnace(m,x,y,0,24,45);break;
  case "lab":
   for(const [dx,dy] of [[-11,5],[11,5],[0,-8]])cyl(dx,dy,0,4,3,13,metal);
   m.ball(x,y,23,19,14,16,jade,10);cyl(0,0,34,13,9,4,rim);cyl(0,0,38,14,10,6,metal,8,.2);
   cyl(0,0,43,3,2,6,gold);for(const s of [-1,1])fieldMesh.ring(m,x+s*17,y,29,5,1.7,rim,true,1.57,8);break;
  case "lift":
   box(0,0,0,59,43,3,"#606c78");for(let i=-2;i<=2;i++)box(i*9,0,3,4,39,1.5,"#9c9a85");
   for(const s of [-1,1]){box(s*25,-17,0,5,5,42,metal);box(s*25,-17,39,7,7,4,gold)}
   beam([-25,-17,37],[25,-17,37],2.5,metal);break;
  case "cityRoad":case "passage":
   for(const s of [-1,1])fieldMesh.lantern(m,x+s*25,y-3,25,s<0?mint:gold);
   for(const dy of [-6,1,8])box(0,dy,1,22-Math.abs(dy)*.5,2,1.2,ivory);break;
  case "vault":chest(42,25,29,metal,gold);screen(-8,12,11,10,7,gold);break;
  case "orebox":chest(30,20,15,"#758477",ivory);break;
  case "ledger":case "scripture":
   chest(27,16,12,type==="scripture"?"#8a6886":jade,type==="scripture"?"#e7b6de":mint);break;
  case "circuit":
   chest(29,19,22,"#527587",mint);
   for(const dx of [-7,0,7])box(dx,10,6,2,2,7,ivory);break;
  case "reliquary":case "apothecary":cabinet(type==="reliquary");break;
  case "plant":
   cyl(0,0,0,13,9,11,"#9e7753",9,1.15);cyl(0,0,10,15,10,2,rim,9);
   for(const dx of [-6,0,6])fieldMesh.herb(m,x+dx,y,11,opened?9:18,"#95c784");
   fieldMesh.ring(m,x,y,14,9,1.4,wood,true,0,10);break;
  case "rival":case "supply":case "pelt":{
   const c=type==="pelt"?"#9b7188":type==="supply"?"#7f9277":"#9b7267";
   m.ball(x,y,9,15,10,10,c,7);box(0,3,11,18,9,5,opened?wood:c);
   for(const s of [-1,1])box(s*8,2,4,2.3,13,11,rim);
   box(0,8,9,4,2,4,gold);break;
  }
  case "bull":case "beast":case "foxHusk":{
   const c=type==="foxHusk"?"#cb95c2":"#92a7a1";
   m.ball(x,y,6,20,10,7,metal,7);
   for(let i=-1;i<=1;i++)beam([i*7,-8,4],[i*6,3,12+Math.abs(i)*3],2.5,ivory);
   fieldMesh.crystal(m,x+6,y,5,type==="beast"?5:9,type==="beast"?14:25,c,type==="foxHusk"?"#f4c9df":gold);break;
  }
  default:return false;
 }
 return true;
}
