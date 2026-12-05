"use strict";

// City model coordinates use the same survey grid as the walking and interaction system.
// Doors remain at their surveyed positions; the structure behind each threshold has depth.
function buildPostCart(m,x,y){
 const old=m.material,timber="#826246",bronze="#ad9165",canvas="#54847e";
 m.material=43;m.box(x,y,12,54,25,5,timber);
 for(const side of [-1,1]){
  const yy=y+side*14;
  for(const ax of [-17,17]){
   const wheel=(i,r)=>[x+ax+r*Math.cos(i*Math.PI/6),yy,9+r*Math.sin(i*Math.PI/6)];
   for(let i=0;i<12;i++){
    m.beam(wheel(i,8.5),wheel(i+1,8.5),1.45,bronze,5);
    if(i%2===0)m.beam(wheel(i,0),wheel(i,8),.8,timber,4)
   }
   m.beam([x+ax,y+side*10,16],[x+ax,y+side*10,40],1.4,timber,5)
  }
  m.box(x,y+side*10,17,50,2,7,timber);
  m.beam([x-45,y+side*8,10],[x-19,y+side*8,14],1.65,timber,5);
  m.quad([x-29,yy,38],[x+29,yy,38],[x+29,y,47],[x-29,y,47],canvas);
  m.beam([x-29,yy,38],[x+29,yy,38],1.6,bronze,5)
 }
 m.box(x+19,y,16,5,20,10,timber);m.material=old
}
function buildCityModels(scene,layout,m){
 const areas=["northRidge","southShoal","street","southWard","eastWard","market","bureau","tea","station","den"];
 if(!areas.includes(scene))return false;
 const ink="#253448",slate="#354d64",tile="#365e70",jade="#71e4cc",cyan="#91f7ed",lilac="#d58eef",rose="#ff83ae",ochre="#dba46b",gold="#ffcf81",vermilion="#ac4f4c",plum="#744767",cream="#efcfad",bronze="#ae8261",wood="#694c50",stone="#75838b",pearl="#f6dfb8";
 const tau=Math.PI*2,box=(...a)=>m.box(...a),beam=(...a)=>m.beam(...a),cyl=(...a)=>m.cyl(...a),ball=(...a)=>m.ball(...a);
 const grouped=(x,y,z,r,h,fn)=>m.group(x,y,z,r,h,fn);
 function spiral(x,y,z,rx,ry,rz,color,n=30,section=2){let last;for(let i=0;i<=n;i++){const a=i*tau/n,p=[x+rx*Math.cos(a),y+ry*Math.sin(a),z+rz*Math.sin(a)];if(last)beam(last,p,section,color,5);last=p}}
 function roof(x,y,z,w,d,rise,base=tile,trim=ochre,paintTiles=false){
  // Each hip rises again near the corner. Ribs follow its concave profile.
  const half=w/2,deep=d/2,inner=w*.27,levels=[0,.36,.7,1];
  function point(side,t,f){
   const u=1-f,sideX=side===0?t:side===1?1:side===2?-t:-1,sideY=side===0?-1:side===1?t:side===2?1:-t;
   const xx=sideX*(u*half+f*inner), yy=sideY*u*deep;
   const tip=Math.pow(Math.abs(sideX*sideY),3);
   return [x+xx,y+yy,z+rise*(f*f*.80+f*.20)+u*u*(.04+.20*tip)*rise];
  }
  for(let k=0;k<4;k++){
   const sections=k%2?6:10;
   for(let i=0;i<sections;i++){
    const a=i*2/sections-1,b=(i+1)*2/sections-1;
    for(let j=0;j<levels.length-1;j++){
     const s=levels[j],e=levels[j+1];m.quad(point(k,a,s),point(k,b,s),point(k,b,e),point(k,a,e),base);
     if(paintTiles){
      const corners=[point(k,a,s),point(k,b,s),point(k,b,e),point(k,a,e)].map(([x,y,z])=>[x,y,z+.48]);
      const v=f=>.376-.205*f;
      m.paintedQuad("cornerShop",corners,[[.35,v(s)],[.57,v(s)],[.57,v(e)],[.35,v(e)]])
     }
     if(i%2===0)beam(point(k,a,s),point(k,a,e),1.6,"#527281",5);
    }
    const p=point(k,a,0),q=point(k,b,0);beam(p,q,3,trim,6);
    m.quad(p,q,[q[0],q[1],q[2]-6],[p[0],p[1],p[2]-6],ink);
   }
   const a=point(k,-1,0),b=point(k,-1,.36),c=point(k,-1,.7),d=point(k,-1,1);
   beam(a,b,3.8,trim,6);beam(b,c,3.8,trim,6);beam(c,d,3.8,trim,6);
   const v=[a[0]+(a[0]-x)*.05,a[1]+(a[1]-y)*.065,a[2]+11];beam(a,v,3.2,trim,5);
  }
  beam([x-inner,y,z+rise],[x+inner,y,z+rise],4.4,trim,8);
  for(const side of [-1,1]){const xx=x+side*inner;beam([xx,y,z+rise],[xx+side*9,y,z+rise+6],4,trim);ball(xx+side*10,y,z+rise+9,4,3,5,gold,6)}
 }
 function lamp(x,y,z,s=1,c=gold){
  cyl(x,y,z,7*s,5*s,3*s,ink,8);cyl(x,y,z+3*s,8*s,6*s,3*s,bronze,8);
  cyl(x,y,z+6*s,9*s,6.5*s,13*s,c,8,.96);
  cyl(x,y,z+19*s,10*s,7*s,4*s,ink,8,.7);cyl(x,y,z-4*s,2*s,1.5*s,5*s,ochre,6);
  if(s>.70){m.panel?.("lantern",x,y+7.2*s,z-4*s,24*s,34*s,0);m.panel?.("lantern",x+8*s,y,z-4*s,23*s,34*s,Math.PI/2)}
 }
 const runes={
  water:[[-5,-6,0,-3],[0,-3,-5,3],[0,-9,0,9],[1,1,6,-5],[2,1,7,7]],mountain:[[-6,-5,-6,5],[-6,5,6,5],[6,5,6,-5],[0,-9,0,5]],
  nine:[[-5,-5,5,-5],[5,-5,3,6],[3,6,7,6],[-2,-9,-2,0],[-2,0,-6,7]],
  spirit:[[-6,-7,6,-7],[6,-7,6,-2],[-5,-2,6,-2],[-6,2,5,2],[0,1,-1,5],[-1,5,-7,8],[0,4,6,8]],
  gate:[[-6,-6,-6,7],[-2,-8,6,-8],[6,-8,6,7],[3,7,6,7],[-2,-4,1,-4]],
  rain:[[-7,-8,7,-8],[-6,-4,6,-4],[-6,-4,-6,7],[6,-4,6,7],[0,-6,0,7],[-4,-1,-2,1],[2,2,4,4]]
 };
 function glyph(x,y,z,kind,scale,col){for(const [ax,az,bx,bz] of runes[kind])beam([x+ax*scale,y,z-az*scale],[x+bx*scale,y,z-bz*scale],1.35*scale,col,5)}
 function sign(x,y,z,h,glyphs,color){const s=h/(glyphs.length*22+12),w=21*s;box(x,y,z,w,6,h,ink);box(x-w*.49,y+3,z,2*s,3,h,color);box(x+w*.49,y+3,z,2*s,3,h,bronze);glyphs.forEach((g,i)=>glyph(x,y+5,z+h-(i*22+16)*s,g,s,color))}
 // Double-faced signs use raised pixel strokes set in a deep enamel cabinet. The
 // same support takes a storefront sign, a projecting blade or a station plaque.
 const pixels={
  "海":["1001011","0101100","0001111","1010101","0111111","0010101","1011111"],
  "山":["0001000","0001000","1001001","1001001","1001001","1001001","1111111"],
  "川":["0100101","0100101","0100101","0100101","0100101","0100101","1000101"],
  "尾":["1111110","1000010","1111110","1001000","1011110","1101000","1001111"],
  "九":["0010000","0010000","1111100","0010100","0010100","0100101","1000111"],
  "水":["0001000","0001001","1101010","0101100","0101010","1001001","0011000"],
  "月":["0111110","0100010","0111110","0100010","0111110","0100010","1000110"],
  "白":["0001000","0111110","0100010","0111110","0100010","0100010","0111110"],
  "云":["0111110","0000000","1111111","0001000","0010010","0100001","1111111"],
  "雨":["1111111","0001000","1111111","1001001","1101101","1011011","1001001"],
  "金":["0001000","0010100","0100010","1111111","0011100","0101010","1111111"],
  "百":["1111111","0001000","0111110","0100010","0111110","0100010","0111110"],
  "草":["0100010","1111111","0100010","0111110","0111110","0001000","1111111"],
  "玉":["1111111","0001000","0111110","0001000","0001010","0001000","1111111"],
  "玄":["0001000","1111111","0001000","0010010","0111100","0001010","0111111"],
  "火":["0001000","0101010","0101010","0001000","0010100","0010010","1100001"],
  "光":["0001000","0101010","0011100","1111111","0010100","0100101","1000111"]
 };
 function lightbox(x,y,z,words,unit,side,accent){
  const chars=Array.from(words),w=unit*10,h=(chars.length*9+2)*unit;
  const p=(u,v,l)=>side?[x+v,y+u*.61,z+l]:[x+u,y+v*.61,z+l];
  const part=(u,v,l,bw,bd,bh,col)=>box(...p(u,v,l),side?bd:bw,(side?bw:bd)*.61,bh,col);
  const panel=accent===rose?"#563550":accent===gold?"#674d43":"#3c425a";
  part(0,0,0,w,6,h,"#283045");part(0,0,1,w-2,7,h-2,panel);
  for(const u of [-w*.5,w*.5])part(u,0,0,1.6,8,h,bronze);
  for(const l of [0,h-2])part(0,0,l,w+1,8,2,accent);
  for(let k=0;k<chars.length;k++){
   const grid=pixels[chars[k]];
   for(const face of [-1,1])for(let row=0;row<grid.length;row++){
    let col=0;while(col<7){if(grid[row][col]==="0"){col++;continue}
     const start=col;while(col<7&&grid[row][col]==="1")col++;
     const span=col-start,u=(start+(span-1)/2-3)*unit*face;
     part(u,face*4,h-(k*9+row+3)*unit,span*unit-.20,1.15,unit-.17,accent);
    }
   }
  }
  for(const u of [-w*.31,w*.31]){
   const a=p(u,0,h),b=p(u,0,h+7);beam(a,b,1,bronze,5);
  }
  return h;
 }
 function litString(a,b,sag,count,colors){
  const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t-Math.sin(Math.PI*t)*sag];
  for(let i=0;i<count*2;i++)beam(at(i/(count*2)),at((i+1)/(count*2)),.95,ink,5);
  for(let i=0;i<count;i++){
   const t=(i+.52)/count,p=at(t),s=i%2?.59:.75;
   beam(p,[p[0],p[1],p[2]-6],1,bronze,5);lamp(p[0],p[1],p[2]-6-23*s,s,colors[i%colors.length]);
  }
 }
 function shopAwning(x,y,z,w,accent){
  const edgeZ=z-12,steps=8,strip=["#66475c","#a56e77"];
  for(let i=0;i<steps;i++){
   const x1=x-w/2+i*w/steps,x2=x1+w/steps,col=i%2?strip[0]:strip[1];
   const points=[[x1,y,z],[x2,y,z],[x2,y+11,edgeZ+2],[x1,y+11,edgeZ+2]];
   m.quad(...points,col);m.quad(points[3],points[2],[x2,y+11,edgeZ-3],[x1,y+11,edgeZ-3],col);
  }
  beam([x-w*.5,y+11,edgeZ],[x+w*.5,y+11,edgeZ],1.6,accent);
  for(const q of [-1,1])beam([x+w*.48*q,y,z-20],[x+w*.48*q,y+11,edgeZ],1.5,bronze);
 }
 function windowFace(x,y,z,w,h,col){
  box(x,y,z,w,4,h,ink);box(x,y+2.3,z+3,w-6,3,h-6,col);
  for(const q of [-.26,0,.26])box(x+w*q,y+4,z+2,2.8,3,h-4,wood);
  box(x,y+4,z+h*.60,w-3,3,2.5,wood);
  box(x,y+4.3,z+h*.80,w-3,2,1.65,wood);
  for(const dir of [-1,1]){const xx=x+dir*w*.135;beam([xx-w*.07,y+5,z+h*.59],[xx,y+5,z+h*.78],.85,bronze,4);beam([xx,y+5,z+h*.78],[xx+w*.07,y+5,z+h*.59],.85,bronze,4)}
 }
 function house(x,y,w,d,stories,accent=gold,style=0){
  const lift=9,storey=84,h=lift+stories*storey;
  grouped(x,y,0,Math.hypot(w,d)*.53,h+43,()=>{
   box(x,y,-12,w+14,d+12,21,stone);
   box(x,y,lift,w,d,h-lift,style%3===1?"#b18b81":"#c1b4a0");
   for(let level=0;level<stories;level++){
    const z=lift+level*storey,fy=y+d/2,half=w*.5;
    box(x,y,z+1,w+9,d+7,5,wood);
    box(x,y,z+storey-6,w+8,d+8,6,wood);
    for(const xx of [-half+4,half-4])for(const yy of [-d*.5+3,d*.5-3])box(x+xx,y+yy,z,7,7,storey,vermilion);
    const bays=Math.max(2,Math.round(w/45)),bw=(w-16)/bays;
    for(let i=0;i<bays;i++){
     const fx=x+(i-(bays-1)/2)*bw;
     if(!level&&i===Math.floor(bays/2)){
      box(fx,fy+1,z,bw*.80,5,61,ink);box(fx,fy+4,z+57,bw*.79,3,3,accent);
      for(const side of [-1,1]){box(fx+bw*side*.34,fy+4,z+5,bw*.1,3,49,wood);box(fx+bw*side*.34,fy+6,z+22,2,2,6,bronze)}
     }else{windowFace(fx,fy+1,z+17,bw*.81,34,(i+level+style)%4===0?accent:"#ffce91");windowFace(fx,y-d/2-4,z+17,bw*.61,30,cream)}
    }
    for(const side of [-1,1])for(const dy of [-.25,.23]){
     box(x+side*(half+.8),y+dy*d,z+15,4,d*.23,23,ink);
     box(x+side*(half+2.7),y+dy*d,z+18,3,d*.2,17,style%2?accent:cream);
     for(const split of [-.049,.049])box(x+side*(half+4),y+(dy+split)*d,z+18,2,1.8,17,wood);
    }
    if(level&&style%2===0)roof(x,y,z-2,w+22,d+20,13,slate,bronze);
   }
   roof(x,y,h,w+35,d+35,30+stories*3,style%2?"#446374":tile,style%3===2?rose:ochre);
   for(const sx of [-.38,.38]){beam([x+w*sx,y+d*.56,h-5],[x+w*sx,y+d*.56,h-19],1.2,bronze);lamp(x+w*sx,y+d*.56,h-35,.85,accent)}
   const frontage=y+d*.5,blade=x+w*.40,unit=stories>1?3.1:2.15,words=style%3===1?"九玄":style%3===2?"百草":"云川";
   lightbox(blade,frontage+10,h*.43,words,unit,false,accent);
   beam([blade,frontage,h*.43+unit*20+7],[blade,frontage+11,h*.43+unit*20+7],2,bronze);
   const sideUnit=stories>1?2.65:1.75,bracket=x-w*.5-12;
   lightbox(bracket,y+d*.23,h*.30,style%2?"月光":"白玉",sideUnit,true,style%2?lilac:cyan);
   beam([x-w*.5,y+d*.23,h*.30+sideUnit*20+7],[bracket,y+d*.23,h*.30+sideUnit*20+7],2,bronze);
   shopAwning(x-w*.16,frontage+1,67,w*.57,style%2?rose:gold);
   m.panel?.("shop",x-w*.19,frontage+5.6,10,w*.49,49,0);
   m.panel?.(style%2?"banner":"bannerGold",x+w*.32,frontage+11,19,14,51,0);
   m.panel?.(style%3===0?"bureau":"shop",x+w*.5+5,y-d*.11,13,d*.59/.61,47,Math.PI/2);
   if(stories>1)m.panel?.("bureau",x-w*.21,frontage+6,lift+storey+18,w*.38,31,0);
   if(stories>1){const cornice=lift+storey+2;box(x,frontage+2,cornice,w*.94,4,1.8,accent);box(x+w*.5+1,y,cornice,3,d*.87,1.8,accent)}
  })
 }
 function gate(x,y,w,h,accent){
  grouped(x,y,0,w*.62,h+55,()=>{
   for(const sign of [-1,1]){
    const xx=x+w*.4*sign;
    box(xx,y,0,25,30,7,stone);cyl(xx,y,7,10,8,h-7,vermilion,8,.84);cyl(xx,y,15,10.5,8.5,4,bronze,8);cyl(xx,y,h-18,10,8,6,ochre,8);
    beam([xx,y,h-23],[xx-sign*24,y,h],4.2,bronze,6);
    lamp(xx-sign*15,y+6,h-34,.8,accent);
   }
   box(x,y,h-6,w*.99,24,12,wood);roof(x,y,h+6,w*1.18,64,28,tile,ochre);
   box(x,y+13,h-15,w*.30,4,19,ink);
   glyph(x-9,y+16,h-5,"mountain",.61,accent);glyph(x+9,y+16,h-5,"gate",.61,accent);
   m.panel?.("gateTrim",x,y+14.3,.6,w*.98,h+22,0);
  })
 }
 function pagoda(x,y,w,z0,levels,accent){
  let z=z0,span=w;
  grouped(x,y,z0,w*.75,w*2.5,()=>{
   for(let i=0;i<levels;i++){
    const h=span*.30,d=span*.70;
    box(x,y,z,span*.78,d*.78,h,"#a88b84");box(x,y,z+4,span*.81,d*.8,5,vermilion);
    for(const q of [-.24,0,.24])windowFace(x+q*span,y+d*.395,z+h*.32,span*.14,h*.44,i%2?cream:accent);
    roof(x,y,z+h,span,d,span*.18,tile,ochre);z+=h+span*.135;span*=.80;
   }
   cyl(x,y,z,4,3.2,span,bronze,8,.11);
   for(let i=0;i<3;i++)cyl(x,y,z+span*(.20+i*.18),span*(.13-i*.023),span*(.1-i*.017),2.6,gold,8);
  })
 }
 function tree(x,y,z,s=1,pink=true){
  const bark="#71535d",shade=pink?"#ba5279":"#377469",main=pink?"#ed7294":"#5aae87",tip=pink?"#ff9caf":"#91c899";
  grouped(x,y,z,57*s,107*s,()=>{
   beam([x,y,z],[x-6*s,y+1*s,z+40*s],6*s,bark,7);beam([x-6*s,y+s,z+38*s],[x+5*s,y-2*s,z+61*s],4*s,bark);
   if(scene==="street"&&pink){
    for(const [dx,dy,dz] of [[-24,4,55],[23,-4,62],[8,3,76]])beam([x-5*s,y,z+32*s],[x+dx*s,y+dy*s,z+dz*s],2.3*s,bark,6);
    m.panel("redMaple",x,y+4*s,z,118*s,95*s,.04);
    m.panel("redMaple",x,y-2*s,z+1*s,89*s,88*s,Math.PI*.48);return
   }
   const branches=[[-36,2,60],[-19,-13,71],[8,-9,83],[32,3,68],[17,17,58],[-13,17,55]];
   branches.forEach(([dx,dy,dz],i)=>{beam([x-4*s,y,z+(34+i%3*6)*s],[x+dx*s,y+dy*s,z+dz*s],3*s,bark,6);
    const painted=pink&&typeof m.panel==="function",core=painted ? .54 : 1;
    ball(x+dx*s,y+dy*s,z+dz*s,27*s*core,15*s*core,13*s*core,shade,8);
    ball(x+(dx+2)*s,y+(dy-2)*s,z+(dz+7)*s,24*s*core,15*s*core,13*s*core,main,9);
    ball(x+(dx-7)*s,y+(dy+4)*s,z+(dz+14)*s,13*s*core,8*s*core,8*s*core,tip,7);
    if(painted){const yaw=i*Math.PI*.43;m.panel("branch",x+dx*s,y+dy*s,z+(dz-10)*s,52*s,31*s,yaw);m.panel("branch",x+dx*s,y+dy*s,z+(dz-8)*s,49*s,29*s,yaw+Math.PI*.5)}
   });
   if(pink){m.panel?.("trunk",x,y+2*s,z,18*s,48*s,0);m.panel?.("canopy",x+2*s,y+3*s,z+37*s,99*s,65*s,0)}
  })
 }
 function boundarySegment(a,b,col=slate){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<35)return;
  const pieces=Math.max(1,Math.round(len/88));
  for(let i=0;i<=pieces;i++){
   const t=i/pieces,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
   box(x,y,0,7,6,29,col);box(x,y,28,9,7,3,bronze);
  }
  for(const h of [12,27])beam([a[0],a[1],h],[b[0],b[1],h],2.1,col,6);
 }
 function skyline(seed){
  const towers=[[90,40,105,217],[283,-140,114,310],[550,42,76,267],[776,-195,175,313],[1130,5,82,286],[1540,-82,138,305],[1770,122,117,253],[-218,347,109,225],[1940,590,100,264],[1905,1005,88,184],[-240,955,130,230],[133,1285,105,156],[1346,1320,100,210]];
  for(const [i,[x,y,w,h0]] of towers.entries()){
   const h=h0+((i+seed)%3)*27,d=w*.72,col=["#586d88","#58677d","#4e6479"][(i+seed)%3],glow=["#8ac6cc","#e4aaaf","#e6b896"][(i+seed)%3];
   grouped(x,y,-25,w*.80,h+40,()=>{
    box(x,y,-24,w,d,h,col);box(x,y,h-24,w*.82,d*.8,14,slate);box(x,y,h-10,w*.51,d*.46,19,col);
    for(let k=2;k<h-32;k+=30){
     box(x,y,k,w+1,d+1,2.7,slate);for(let j=0;j<3;j++)box(x+(j-1)*w*.27,y+d*.51,k+8,w*.16,2,6,(i+j+k)%5?glow:slate);
     box(x+w*.51,y,k+9,2,d*.57,5,glow);
    }
    if(i%3===1){roof(x,y,h-24,w+22,d+20,21,tile,bronze);cyl(x,y,h-4,2,1.8,38,ochre,6,.2)}
   })
  }
 }
 function dragon(x,y,z,s){
  // A scaled, antlered river dragon in three dimensions, with no camera-facing components.
  const path=[[-147,31,-18],[-117,26,-32],[-97,14,-37],[-67,-6,-20],[-46,-15,5],[-24,-14,21],[1,-7,21],[24,2,10],[48,11,0],[71,14,11],[86,9,33],[92,0,48]];
  const P=(a)=>[x+a[0]*s,y+a[1]*s,z+a[2]*s],T=(a,b,r,col)=>beam(P(a),P(b),r*s,col,7),B=(a,rx,ry,rz,col)=>ball(...P(a),rx*s,ry*s,rz*s,col,8);
  grouped(x,y,z-40*s,160*s,135*s,()=>{
   for(let i=1;i<path.length;i++){let a=path[i-1],b=path[i],r=(3+Math.sin(i/path.length*Math.PI*.82)*8);T(a,b,r,"#51b3ac");B(b,r,r*.83,r,"#65ccc1");
    T([a[0],a[1],a[2]-r*.72],[b[0],b[1],b[2]-r*.72],r*.34,"#c8e6c3");
    if(i>2){const v=[b[0]-5,b[1]-1,b[2]+r],tip=[b[0]-11,b[1],b[2]+r+11];T(v,tip,2.4,"#ecbc8b")}
   }
   B([96,1,50],15,10,12,"#77c9b7");B([108,3,47],14,8,6,"#a6e6c0");
   for(const k of [-1,1]){B([104,7*k,54],3,2.5,3,pearl);T([91,5*k,58],[86,10*k,78],2.7,gold);T([86,10*k,74],[77,12*k,80],2,gold);
    T([113,7*k,47],[124,19*k,41],1.2,gold);T([124,19*k,41],[141,21*k,42],1.1,gold);
    for(const [fx,fz] of [[-47,5],[55,5]]){T([fx,3*k,fz],[fx-5,19*k,fz-11],3.5,jade);T([fx-5,19*k,fz-11],[fx+2,24*k,fz-17],2.8,jade)}
   }
  })
 }
 function bounds(poly){const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);return {x:(Math.max(...xs)+Math.min(...xs))/2,y:(Math.max(...ys)+Math.min(...ys))/2,w:Math.max(...xs)-Math.min(...xs),d:Math.max(...ys)-Math.min(...ys)}}
 function cap(poly,z,c){for(const [a,b,d] of earTriangles(poly))m.tri([...poly[a],z],[...poly[b],z],[...poly[d],z],c)}
 function slab(poly,z,h,side,top){cap(poly,z+h,top);for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length];m.quad([...a,z],[...b,z],[...b,z+h],[...a,z+h],side)}}
 function collisionModels(){
  for(const [i,poly] of (layout.blocks||[]).entries()){
   if(scene==="street"&&railFixtures.includes(poly))continue;
   const {x,y,w,d}=bounds(poly);
   if(scene==="street"&&i===0){
    slab(poly,.15,8,stone,"#406f6a");tree(x-29,y+3,8,1.05);tree(x+43,y-3,8,.64);
    m.panel("smallRocks",x+3,y+21,8,46,30,-.12);m.panel("smallRocks",x-52,y+7,8,31,22,.51);
    for(const [j,p] of poly.entries())if(j%2===0)ball((p[0]+x)*.5,(p[1]+y)*.5,11,11,6,4,"#6fa98c",7);
   }else if(scene==="street"){
    slab(poly,0,16,slate,stone);for(let j=0;j<poly.length;j++)beam([...poly[j],17],[...poly[(j+1)%poly.length],17],2.2,bronze,5)
   }else slab(poly,0,19,slate,stone);
  }
 }
 function skiff(x,y,w,lantern){
  grouped(x,y,-28,w*.7,60,()=>{
   const hull=[[-.54,0,7],[-.37,-.14,1],[.3,-.14,0],[.54,0,11],[.32,.15,0],[-.36,.15,1]].map(([a,b,h])=>[x+w*a,y+w*b,h-17]);
   for(let i=0;i<hull.length;i++){
    const a=hull[i],b=hull[(i+1)%hull.length],p=[x+(a[0]-x)*.71,y+(a[1]-y)*.56,-29],q=[x+(b[0]-x)*.71,y+(b[1]-y)*.56,-29];
    m.quad(p,q,b,a,wood);m.tri(a,b,[x,y,-20],ink);beam(a,b,2,gold);
   }
   for(const k of [-1,0,1])box(x+k*w*.22,y,-17,7,w*.23,3,ochre);
   if(lantern){for(const sx of [-1,1])beam([x+sx*w*.18,y,-16],[x+sx*w*.18,y,22],2.5,bronze);
    roof(x,y,20,w*.56,w*.38,12,plum,ochre);lamp(x+w*.22,y,0,.65,gold)}
  })
 }
 function quay(x,y,w,d){
  grouped(x,y,-46,Math.max(w,d)*.59,50,()=>{
   box(x,y,-51,w,d,48,"#536072");box(x,y,-8,w+5,d+5,8,"#838891");
   const count=Math.max(2,Math.round(w/56)),fy=y+d/2;
   for(let i=0;i<count;i++){const xx=x+(i-(count-1)/2)*(w/count);
    box(xx,fy+1,-48,3,2,38,"#434f61");box(xx,y-d/2-1,-48,3,2,38,"#434f61");
    if(i%3===1){box(xx,fy+2,-17,w/count*.48,3,2.5,"#62b5bf")}
   }
  })
 }
 function tideSurvey(){
  const x=810,y=686,at=(a,r)=>[x+r*Math.cos(a),y+r*.58*Math.sin(a),1.48];
  for(let i=0;i<48;i++){
   const a=i*tau/48,b=(i+1)*tau/48;
   if(i%12<8)beam(at(a,58),at(b,58),1.5,"#af9684",5);
   if(i%4===0)beam(at(a,47),at(a,55),1.4,"#77c6be",5);
  }
  for(let i=0;i<4;i++){let a=i*tau/4;const p=at(a,40),q=at(a+.16,24),r=at(a-.16,24);
   m.tri(p,q,r,i%2===0?"#8dbdb5":"#bea281")}
 }
 function street(){
  buildPostCart(m,625,729);
  const navy="#263751",roofInk="#253956",warm="#ffd396",riverJade="#8fe1dc";
  function lanternHead(x,y,z){
   box(x,y,z,17,12,4,wood);cyl(x,y,z+2,4.8,3.7,16,"#efb074",8);m.panel("lampPaper",x,y+4.8,z+.7,13,23,0);m.panel("lampPaper",x+4.9,y,z+.7,12,23,Math.PI/2);
   box(x,y,z+20,20,14,3,navy);cyl(x,y,z+23,9,6,5,navy,8,.36)
  }
  function lanternPost(x,y,height){
   box(x,y,0,13,9,5,stone);cyl(x,y,5,3.8,3.1,height,wood,7,.79);lanternHead(x,y,height+5)
  }
  function stairs(x,y,w,d,levels){
   for(let i=0;i<levels;i++){
    const dd=d/levels;
    box(x,y-i*dd,0,w-i*2,dd+.25,1.7+i*2.1,"#77748a");
    box(x,y-i*dd+dd*.5,1.5+i*2.1,w-i*2,1,.8,"#b8a68c")
   }
  }
  function terraceRail(a,b,spacing=46){
   const d=Math.hypot(b[0]-a[0],(b[1]-a[1])/.61),count=Math.max(1,Math.round(d/spacing));
   for(const z of [11,27])beam([...a,z],[...b,z],2.2,navy,5);
   for(let i=0;i<=count;i++){
    const t=i/count,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
    box(x,y,.2,7,6,29,"#4d5364");box(x,y,29,8,7,3,"#af9271");
    if(d>85&&i%4===1)lanternHead(x,y,30)
   }
  }
  function floorInlay(x,y,r){
   const at=(i,k)=>[x+Math.cos(i*tau/48)*r*k,y+Math.sin(i*tau/48)*r*k*.61,.8];
   for(const k of [.30,.55,1])for(let i=0;i<48;i++){
    if(k===.55&&i%6>2)continue;beam(at(i,k),at(i+1,k),k===1?1.2:.80,"#ad8564",5)
   }
   for(let i=0;i<48;i+=6)beam(at(i,.6),at(i,1.11),1.2,"#d1a774",5)
  }
  function waterfall(x,y,w,height,phase){
   box(x,y-26,-47,w+10,29,height+37,"#344e6a");
   m.material=6;
   for(let i=0;i<6;i++){
    const xa=x-w/2+i*w/6,xb=xa+w/6+.3,z=height+(i%3)*1.8;
    m.quad([xa,y,-44],[xb,y,-44],[xb-3,y-9,z],[xa+1,y-9,z],i%2?"#86ddea":"#aabeda")
   }
   for(let i=0;i<9;i++){
    const dx=Math.sin(i*7.13+phase)*w*.56,dy=6+i%4*3;
    m.material=7;m.ball(x+dx,y+dy,-43+i%3*1.7,13+i%4*3,5+i%4*2,2.1,"#8ac5d7",6)
   }
   m.material=0;m.lights.push([x,y/.61,-24,.29,.70,1])
  }
  // Quays connect the streets to the raised northern terrace.
  quay(377,372,355,162);quay(1245,362,379,147);quay(800,114,523,178);
  quay(800,-15,730,190);quay(420,214,322,119);quay(1176,214,354,126);
  quay(1292,697,230,83);
  for(const [x,y,w,h] of [[573,277,92,54],[1037,278,74,60],[685,239,41,60],[932,233,35,62],[214,465,33,13],[1410,479,39,20]])waterfall(x,y,w,h,x);
  for(const [a,b] of [
   [[579,848],[590,814]],[[590,814],[609,781]],[[609,781],[605,757]],[[605,757],[565,738]],[[565,738],[524,732]],[[524,732],[488,744]],[[441,741],[407,734]],[[367,723],[333,706]],[[299,676],[327,614]],
   [[328,563],[267,528]],[[267,528],[255,470]],[[699,422],[718,404]],
   [[728,272],[728,418]],[[872,272],[872,418]],[[882,416],[944,423]],
   [[1298,551],[1332,545]],[[1371,660],[1391,737]],[[1398,739],[1344,775]],[[1151,732],[1112,741]],[[1112,741],[1088,774]],[[1088,774],[1108,817]],
   [[587,882],[718,882]],[[878,882],[1010,884]]
  ])terraceRail(a,b);
  for(const [x,y] of [[723,421],[877,421],[725,270],[872,270],[546,469],[1049,468],[459,811],[1068,781],[693,840],[908,839]])lanternPost(x,y,29+(x%13));
  for(let i=0;i<10;i++)box(800,278+i*14.3,0,137,1.7,.84,i%3===0?"#b7a187":"#676981");
  // A roof and a hanging light frame the view from the lower quay.
  quay(453,837,174,88);roof(453,837,109,196,79,31,"#2f394f","#a38264");
  for(const x of [377,530]){box(x,835,-40,10,10,151,"#524350");m.panel("lampPaper",x+11,850,72,23,42,0)}
  tree(448,806,0,1.30,true);
  floorInlay(801,717,71);floorInlay(800,217,55);
  for(const sx of [-1,1])box(800+sx*110,721,.08,2.6,201,.72,"#998162");

  // Wrap painted elevations around buildings with a roof, side walls and recessed doorways.
  function hall(x,y,w,d,h,front,side="bureauSide"){
   const bank=front==="hallBureau",tone=bank?"#4d536c":"#694552";
   box(x,y,-5,w*.87,d,14,"#665e72");box(x,y,8,w*.63,d*.76,h*.54,tone);
   box(x,y,h*.49,w*.64,d*.78,7,"#343650");
   if(bank)box(x-w*.14,y-3,h*.54,w*.33,d*.56,h*.19,"#4c5269");
   else roof(x,y,h*.51,w*.74,d*.91,h*.16,"#343e56","#977965");
   for(const sign of [-1,1])m.panel(side,x+sign*(w*.318+1),y,9,d*.73/.61,h*.45,Math.PI/2);
   m.panel(front,x,y+d*.49,7,w,h,0);m.panel(front,x,y-d*.49,7,w,h,Math.PI)
  }
  function entrance(x,y,width,accent,office=false){
   // The stair landing meets an inset pair of doors behind two load-bearing jambs.
   const z=9,clearance=63;
   const bay=width*.77;
   box(x,y-9,z-4,width+2*bay+10,9,9,stone);
   box(x,y-6,z,width,5,clearance,"#263547");
   for(const side of [-1,1]){
    const xx=x+side*(width+bay+6)/2;
    box(xx,y-10,z+4,bay,9,clearance-5,office?slate:wood);
    windowFace(xx,y-5,z+17,bay-5,29,office?"#82abb4":"#e9b778");
    box(xx,y-5,z+clearance-2,bay+2,9,4,office?stone:bronze)
   }
   for(const side of [-1,1]){
    const grip=x+side*4,leaf=x+side*width*.245;
    box(leaf,y-2,z+2,width*.46,3,clearance-4,"#3f535e");
    windowFace(leaf,y,z+27,width*.32,24,"#84a9ae");
    box(grip,y+2,z+17,1.8,2,9,ochre);
    box(x+side*(width/2+3),y+2,z,6,14,clearance+5,wood);
    box(x+side*(width/2+3),y+9,z+3,2,2,clearance-2,accent);
   }
   box(x,y+2,z+clearance,width+15,17,7,bronze);
   if(office){
    box(x,y-1,z+clearance+7,width+23,25,4,slate);
    box(x,y+11,z+clearance+7,width+23,2,1.3,jade)
   }else roof(x,y+1,z+clearance+7,width+27,29,11,tile,ochre)
  }
  hall(371,351,325,111,216,"hallBureau");
  entrance(382,415,49,jade,true);
  stairs(381,446,106,35,5);
  lightbox(275,405,35,"山海",1.57,0,cyan);
  hall(148,311,124,73,83,"cornerShop","shop");hall(507,297,110,60,78,"cornerShop","shop");
  litString([261,409,79],[488,405,84],12,5,[gold,jade]);

  // The shop wings, passage, threshold and stairs share one surveyed centreline.
  const {x:mx,front,back,width:opening}=marketEntry,span=228,wing=(span-opening)/2;
  box(mx,(front+back)/2,0,span+12,front-back+4,9,"#63566a");
  for(const side of [-1,1]){
   const wx=mx+side*(opening+wing)/2,wallX=mx+side*(opening/2+2);
   box(wx,379,9,wing,80,74,"#754959");
   box(wx,front+1,13,wing-6,4,56,"#523948");
   windowFace(wx,front+4,23,wing-18,38,"#edb48a");
   const halfGlass=(wing-24)/2,glassY=front+8.1,u=side<0?.386:.427;
   m.paintedQuad("foxFacade",[[wx-halfGlass,glassY,26],[wx+halfGlass,glassY,26],[wx+halfGlass,glassY,58],[wx-halfGlass,glassY,58]],[[u,.685],[u+.154,.675],[u+.154,.485],[u,.492]]);
   box(wx,front+3,16,wing+1,8,4,bronze);
   box(wallX,377,9,3,79,68,"#885666");
   for(const py of [front,386,351]){
    cyl(wallX,py,9,3.3,2.5,66,"#ab6067",8);
    box(wallX,py,9,9,7,6,stone);box(wallX,py,70,9,7,4,ochre);
    box(wallX-side*2,py,68,7,6,4,"#daa474");
   }
   for(const px of [wallX,mx+side*(span/2-3)]){
    box(px,front+5,9,6,7,68,wood);box(px,front+8,13,2,2,57,"#eab68b");
   }
   const lampX=mx+side*(opening/2+12);
   beam([lampX,front+9,75],[lampX,front+9,60],1.3,bronze);
   lamp(lampX,front+9,40,.82,"#ffc894");
   m.lights.push([wallX,398/.61,46,1,.56,.31])
  }
  // The warm shop door at the far end is seen through two real frames.
  box(mx,back-2,9,opening,4,66,"#64404d");
  for(const side of [-1,1]){
   const cx=mx+side*opening*.245;
   box(cx,back+1,10,opening*.47,3,61,"#875752");
   windowFace(cx,back+3,29,opening*.39,32,"#f1c387");
   box(mx+side*4,back+6,26,2,2,7,gold)
  }
  for(const py of [front,386,351]){
   box(mx,py,74,opening+12,8,8,wood);
   box(mx,py+4,77,opening+12,2,2,ochre)
  }
  for(let j=0;j<5;j++)box(mx,back+10+j*16,9.1,opening-4,1,.45,"#b29488");
  box(mx,379,82,span+8,87,8,wood);
  roof(mx,379,90,span+30,110,35,"#374665","#a48170",true);
  // The painted arch trim follows a physical voussoir band; only the lacquer
  // is sampled from the old sign, leaving the passage open all the way through.
  const arch=(a,outer,y)=>[mx+Math.cos(a)*(outer?38:31),y,49+Math.sin(a)*(outer?30:22)];
  const archUV=(a,outer)=>[.406+Math.cos(a)*(outer?.245:.181),.506-Math.sin(a)*(outer?.245:.177)];
  for(let j=0;j<16;j++){
   const a=j*tau/32,b=(j+1)*tau/32,fy=front+9;
   const f0=arch(a,false,fy),f1=arch(a,true,fy),f2=arch(b,true,fy),f3=arch(b,false,fy);
   m.quad(arch(a,false,fy-8),f0,f3,arch(b,false,fy-8),wood);
   m.quad(f1,arch(a,true,fy-8),arch(b,true,fy-8),f2,bronze);
   m.paintedQuad("foxFacade",[f0,f1,f2,f3],[archUV(a,false),archUV(a,true),archUV(b,true),archUV(b,false)]);
   beam(f0,f3,1.15,ochre,5)
  }
  for(const s of [-1,1]){
   const xl=mx+s*34-3.7,xr=xl+7.4,yy=front+9,u=s<0?.144:.624;
   m.paintedQuad("foxFacade",[[xl,yy,10],[xr,yy,10],[xr,yy,50],[xl,yy,50]],[[u,.786],[u+.033,.786],[u+.033,.429],[u,.429]])
  }
  for(const side of [-1,1])lightbox(mx+side*(span/2-7),front+12,29,"九尾",1.65,false,rose);
  stairs(mx,marketEntry.steps,opening+29,32,5);
  box(mx,419,0,opening+22,11,10.1,"#887b87");
  // A rooftop projector is seated over the ridge; braces carry the fox lantern.
  cyl(mx,375,119,29,18,11,"#4c4156",10,.82);
  cyl(mx,375,130,25,16,5,bronze,10);
  for(const sx of [-1,1])beam([mx+sx*23,375,132],[mx+sx*12,375,156],3.5,"#9b728a",6);
  cyl(mx,375,144,21,13,9,"#925581",10,1.2);
  cyl(mx,375,153,24,15,3,"#ff9cde",10);
  buildFoxLantern(m,mx,375,154);
  hall(1352,322,146,86,104,"cornerShop","shop");
  hall(1464,293,137,74,113,"hallBureau");
  m.panel("hangingSilk",1086,426,9,47,45,0);
  litString([1046,414,78],[1330,414,92],22,8,[rose,gold,lilac]);

  // A pierced ceremonial gateway and a layered tower mark the crossing.
  hall(800,75,240,86,166,"goldPalace","terraceWindows");
  for(const xx of [738,868]){
   box(xx,173,0,21,28,9,stone);cyl(xx,173,9,8,8,87,vermilion,8);
   box(xx,173,88,23,24,8,bronze);lamp(xx+(xx<800?12:-12),178,67,.75,gold)
  }
  box(803,173,96,155,23,9,wood);roof(803,173,105,170,50,24,tile,ochre,true);
  spiral(803,208,1.4,24,13,0,jade,36,1.2);
  for(const dir of [-1,1])box(801+dir*54,168,0,13,14,72,"#914c50");
  hall(622,93,132,73,85,"cornerShop","shop");hall(974,85,167,73,102,"cornerShop","shop");
  pagoda(800,-70,144,0,3,warm);cyl(800,-90,150,22,16,194,"#51637f",10,.88);
  m.panel("goldSpire",800,-66,110,133,246,.03);
  for(const h of [236,299])spiral(800,-86,h,40,25,0,"#e4b181",28,1.6);
  cyl(800,-90,349,39,21,8,"#554c60",8,.79);cyl(800,-90,357,30,17,15,"#57556a",8,.67);
  cyl(800,-90,372,19,10,7,"#cc9774",8,.65);cyl(800,-90,379,7,4,26,"#e8af7f",8,.07);
  m.panel("jadeDragon",476,69,149,353,189,-.06);
  m.panel("waterCliff",576,274,-41,132,125,.04);m.panel("nightCliff",1030,288,-39,147,132,-.09);

  // South Quay is the western terminus. Its rails sit below the platform lip
  // and continue on piers across the canal into a covered eastern approach.
  const stop=railStops.street,trackY=stop.y,west=stop.x-157,bore=stop.x+railBoreDistance;
  const end=bore+113,mid=(west+end)*.5,length=end-west;
  box(mid,trackY,-44,length,85,14,navy);
  for(let x=west+12;x<end;x+=24)box(x,trackY,-30,6,51,7,"#796976");
  for(const side of [-1,1]){
   box(mid,trackY+side*18,-23,length,2.8,5,"#b8c2c8");
   box(mid,trackY+side*43,-42,length,3,4,"#937d69");
   box(west+2,trackY+side*19,-24,5,6,26,bronze)
  }
  box(west,trackY,0,6,54,5,"#b47b5a");
  for(let x=west+23;x<end;x+=157){
   box(x,trackY,-76,22,32,36,slate);box(x,trackY,-48,54,62,6,stone);
   for(const dir of [-1,1])beam([x,trackY,-62],[x+dir*24,trackY,-44],3.3,slate)
  }
  for(const side of [-1,1])box(bore+55,trackY+side*51,-45,130,10,155,slate);
  box(bore+55,trackY,108,138,113,9,stone);box(bore+116,trackY,-44,6,97,155,navy);
  for(const dx of [0,40,80]){box(bore+dx,trackY,104,6,107,5,bronze);box(bore+dx,trackY+46,51,10,2,3,warm)}
  buildBranchTrain(m,stop);
  // A cutaway canopy keeps the door line visible from the plaza; the platform
  // edge, tactile strip and sign share the entrance's survey coordinates.
  const lip=trackY+48;
  box(1280,lip+2,-40,226,6,41,stone);
  box(1280,lip+5,1,226,2.5,1.1,"#f1bc64");
  for(let x=1172;x<1392;x+=12)box(x,lip+10,.8,7,2.8,1.2,ochre);
  for(const x of [1182,1374]){
   box(x,lip+27,0,10,12,7,stone);box(x,lip+27,7,6,6,84,navy);
   for(const s of [-1,1])beam([x,lip+27,69],[x,lip+27+s*21,90],2.8,bronze);
   lamp(x,lip+19,62,.65,warm)
  }
  roof(1278,lip+24,91,219,52,14,roofInk,ochre,true);
  box(1318,lip+28,68,86,4,15,navy);
  for(const d of [-32,32])beam([1318+d,lip+28,82],[1318+d,lip+28,92],1.4,bronze);
  m.paintedQuad("stationSigns",[[1276,lip+30.3,69],[1360,lip+30.3,69],[1360,lip+30.3,82],[1276,lip+30.3,82]],[[0,.241],[.995,.241],[.995,.003],[0,.003]]);
  for(const x of [1294,1344]){box(x,694,0,5,21,21,navy);box(x,694,21,6,22,2,bronze);box(x,704.9,14,3,1,4,jade)}
  skiff(227,667,96,true);skiff(1436,575,121,false);
  tree(543,434,1,.80,true);tree(1028,390,7,.91,true);tree(1389,488,0,.70,true);
  for(const [x,y,z,s] of [[312,787,0,.91],[973,413,0,.66],[415,699,14,.76],[1075,617,16,.64]])tree(x,y,z,s,true);
  m.panel("hangingSilk",287,562,8,49,55,.16);
  box(347,580,0,7,9,56,"#887259");for(let i=1;i<8;i++)box(352,582,i*7,12,2.7,1.4,riverJade);
  // Wrap the distant city around the bay. Every point remains fixed as the player turns.
  const rim=(a,z)=>[800+2050*Math.sin(a),480-2050*.61*Math.cos(a),z];
  for(let i=0;i<64;i++){
   const a=i*tau/64,b=(i+1)*tau/64;
   m.panels.push({name:"harborArc",points:[rim(a,-52),rim(b,-52),rim(b,553),rim(a,553)],start:(i%32)/32,end:(i%32+1)/32})
  }
  // Offset rooflines and waterfront terraces leave a view of the celestial spire.
  for(const [x,y,w,h,front] of [[36,58,150,238,"eastTower"],[213,-91,137,235,"westTower"],[358,-179,145,373,"westTower"],[540,-220,118,281,"eastTower"],[686,-284,108,228,"westTower"],[944,-274,155,325,"eastTower"],[1104,-171,148,349,"westTower"],[1307,-139,151,311,"eastTower"],[1498,-56,178,265,"westTower"],[1660,174,171,263,"eastTower"],[-91,333,154,242,"westTower"]]){
   box(x,y,-36,w*.62,70,h*.48,"#46516b");box(x-w*.07,y,h*.43-36,w*.34,43,h*.29,"#4d5576");
   m.panel(front,x,y+36,-28,w,h,0);m.panel("terraceWindows",x+w*.315,y,5,95,h*.34,Math.PI/2)
  }
  for(const [x,y,w,h,id,angle] of [[-89,413,267,122,"nightCliff",.27],[94,269,196,128,"waterCliff",-.21],[346,169,215,102,"nightCliff",.15],[570,124,164,88,"nightCliff",-.13],[1140,126,206,114,"nightCliff",.27],[1542,247,195,108,"waterCliff",-.23],[1690,491,241,140,"nightCliff",.5]]){
   quay(x,y-26,w*.91,57);m.panel(id,x,y,-45,w,h,angle)
  }
  for(const [x,y] of [[285,511],[499,477],[1032,490],[1137,530],[1353,529]]){
   lamp(x,y,20,.89,warm);box(x,y,0,9,7,20,wood);m.lights.push([x,y/.61,20,1,.64,.34])
  }
 }
 // Project each surveyed sill, lintel and roof slope into the original painting.
 function wardShell(){
  const surface=[];
  buildWardTriangles(scene,(a,b,c)=>{
   const side=Math.max(a[0],b[0],c[0])-Math.min(a[0],b[0],c[0])<.01;
   for(const [x,y,z] of [a,b,c]){
    const uv=side?(scene==="tea"?[.219+(y%52)/3400,.435-z/4400]:x>1250?[.8+(y%70)/2500,.28-z/1750]:[.355+(y%54)/2500,.385-z/2600]):[x/1600,(y-z)/900];
    surface.push([x,y,scene==="tea"?z*.47:z,...uv])
   }
  });
  m.panels.push({name:scene==="tea"?"teaPaint":"eastPaint",surface})
 }
 function paintedFace(name,x,y,z,w,h,crop){
  const [l,t,r,b]=crop,uv=[[l,b],[r,b],[r,t],[l,t]].map(([u,v])=>[u/880,v/495]);
  m.paintedQuad(name,[[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y,z+h],[x-w/2,y,z+h]],uv)
 }
 function copperStill(x,y,z,s){
  const band=(h,r,t,col,taper=1)=>cyl(x,y,z+h*s,r*s,r*.73*s,t*s,col,16,taper);
  band(0,27,9,ink);band(8,28,16,bronze,1.24);band(23,35,23,"#996844",.92);
  band(45,33,18,bronze,.53);band(62,18,9,ochre);band(71,17,8,bronze,.65);
  for(const [h,r] of [[8,29],[25,35],[44,34],[60,20]])band(h,r,2.2,gold);
  let last;
  for(let i=0;i<=40;i++){const a=i*Math.PI/12,r=40*s,pt=[x+r*Math.cos(a),y+r*.71*Math.sin(a),z+(28+i*.78)*s];if(last)beam(last,pt,1.6*s,jade,6);last=pt}
  const pipe=[[0,0,79],[0,0,90],[-51,0,90],[-51,0,30],[-34,0,30]].map(([dx,dy,h])=>[x+dx*s,y+dy*s,z+h*s]);
  for(let i=1;i<pipe.length;i++)beam(pipe[i-1],pipe[i],3*s,bronze,8)
 }
 function shelves(x,y,w,h,medicine){
  grouped(x,y,0,w*.60,h+5,()=>{
   box(x,y,0,w,29,h,medicine?wood:slate);
   const rows=medicine?4:3,cols=Math.ceil(w/30);
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const xx=x+(i-(cols-1)/2)*(w-7)/cols,z=6+(h-10)/rows*j;
    box(xx,y+16,z,(w-10)/cols-2,4,(h-12)/rows-3,medicine?"#a47b61":"#577281");
    box(xx,y+18,z+7,6,2,2.5,medicine?pearl:jade);
   }
   box(x,y,h,w+8,34,4,bronze);
   if(medicine)m.panel?.("herbCabinet",x,y+20,2,w*.96,h*.97,0);
  })
 }
 function tea(){
  wardShell();
  // Frame the river view between the open veranda posts and the rear row of roofs.
  for(const [x,y,w,h] of [[-56,95,348,155],[286,-80,300,141],[659,-165,368,171],[1000,-158,326,151],[1380,-112,339,151],[1640,72,296,132]]){
   box(x,y-20,-47,w,42,h+47,slate);
   paintedFace("teaPaint",x,y+2,0,w,h,[0,16,96,86]);
   roof(x,y,h,w*1.09,80,23,tile,bronze,true)
  }
  roof(749,279,150,914,144,33,"#425e69",bronze,true);
  for(const x of [331,687,1158])beam([x,311,125],[x,311,159],4,wood,8);
  // The counter faces the clear central floor. The shelving and still stand behind it.
  box(738,300,0,855,39,141,wood);
  paintedFace("teaPaint",533,321,0,386,137,[345,48,412,177]);
  paintedFace("teaPaint",929,321,0,407,137,[416,49,597,177]);
  copperStill(523,360,5,1.12);
  for(let i=0;i<16;i++){
   const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
   const pt=(ang,r,z)=>[523+Math.cos(ang)*r,360+Math.sin(ang)*r*.73,z];
   const u=ang=>(282+Math.cos(ang)*37)/880;
   m.paintedQuad("teaPaint",[pt(b,39.5,32),pt(a,39.5,32),pt(a,36.5,55),pt(b,36.5,55)],[[u(b),.309],[u(a),.309],[u(a),.235],[u(b),.235]])
  }
  for(const x of [376,1068]){lamp(x,381,47,.91,gold)}
  for(const x of [466,1108]){
   const y=586;
   for(const dx of [-36,36])for(const dy of [-17,17])box(x+dx,y+dy,0,5,5,25,wood);
   box(x,y,24,87,43,4,wood);
   paintedFace("teaPaint",x,y+22,22,86,7,[101,304,152,310]);
   for(const [sx,sy] of [[x-12,y+42],[x+16,y-42]]){
    for(const dx of [-9,9])box(sx+dx,sy,0,4,12,12,wood);
    box(sx,sy,12,27,20,4,"#987558")
   }
  }
  for(const [x,y,z] of [[229,580,30],[1385,580,30],[758,399,44],[466,586,28],[1108,586,28]]){
   cyl(x,y,z,10,6.8,10,"#9caf9f",12,.83);cyl(x,y,z+10,7,4.5,2.5,ochre,10);
   for(const d of [-19,19]){cyl(x+d,y+4,z,5,3.2,5,cream,9,1.10);cyl(x+d,y+4,z+5,3.8,2.5,.5,wood,8)}
  }
  for(const side of [-1,1]){
   const xx=side<0?88:1517,inner=side<0?310:1215;
   for(let i=0;i<4;i++){
    const t=i/4,end=(i+1)/4,y=412+t*295,y2=412+end*295,x=inner+(xx-inner)*t,x2=inner+(xx-inner)*end;
    beam([x,y,133],[x2,y2,133],5,wood);beam([x,y,0],[x,y,133],4,wood);
    if(side<0){const quad=[[x,y,23],[x2,y2,23],[x2,y2,121],[x,y,121]];
     m.paintedQuad("teaPaint",quad,[[.097,.523],[.052,.569],[.052,.38],[.097,.332]])}
    else{beam([x,y,36],[x2,y2,36],3,wood);beam([x,y,13],[x2,y2,13],2,bronze)}
   }
   lamp(xx,650,59,.83,gold)
  }
  for(const [a,b] of [[[115,785],[490,785]],[[1087,785],[1490,785]]])boundarySegment(a,b);
  for(const x of [547,1068]){box(x,812,0,27,23,21,slate);lamp(x,812,22,1.05,gold)}
 }
 function bureau(){
  const brass="#c7955e",blue="#2b445d",walnut="#654b50",aqua="#78e9ed";
  // Source rectangles are from the painted bureau elevation. Wrap individual
  // bays and objects, leaving the inspection aisle and officer in real space.
  function facing(name,x,y,z,w,h,src){
   const [l,t,r,b]=src;
   m.paintedQuad(name,[[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y,z+h],[x-w/2,y,z+h]],[[l/900,b/506],[r/900,b/506],[r/900,t/506],[l/900,t/506]])
  }
  box(810,257,-44,1412,44,43.8,"#4c5368");
  for(const side of [-1,1]){
   const x=side<0?116:1504;
   for(let i=0;i<5;i++){
    const y=300+i*87,face=x-side*4;
    box(x,y,0,7,87,26,blue);box(x,y,26,10,87,3,brass);
    const h=i<2?118:33;
    box(x,y-43,0,9,8,h,walnut);box(x,y-43,h,11,10,3,brass);
    if(i<2){
     m.paintedQuad("bureauPaint",[[face,y-40,30],[face,y+40,30],[face,y+40,112],[face,y-40,112]],[[.204,.079],[.339,.079],[.339,.004],[.204,.004]]);
     box(x,y,113,8,87,4,walnut)
    }
   }
  }
  box(810,243,-4,1440,19,180,blue);box(810,251,163,1450,26,14,walnut);
  for(const x of [174,327,480,633,986,1139,1292,1445]){
   facing("bureauPaint",x,254,91,148,68,[182,1,305,43]);
   box(x-74,254,0,7,15,165,walnut);box(x,255,87,149,8,4,brass);
   for(const dx of [-46,46])box(x+dx,256,96,2.8,5,61,walnut)
  }
  for(const x of [109,489,637,985,1129,1510]){
   box(x,260,0,15,22,159,"#596373");box(x,261,12,18,22,5,brass);box(x,261,147,18,23,6,brass);
   box(x,274,102,5,3,19,aqua)
  }
  // The receiving desk and its brass-indexed case drawers.
  box(337,304,0,222,35,96,walnut);
  facing("bureauPaint",337,322.3,9,213,84,[146,53,303,148]);
  box(337,306,97,230,41,5,brass);
  box(337,370,0,180,44,31,walnut);box(337,370,31,187,49,4,"#d2ae8c");
  facing("bureauPaint",337,392.6,1,177,29,[75,183,277,224]);
  for(const x of [273,394]){box(x,371,35,15,10,2,brass);lamp(x,371,36,.54,gold)}
  box(335,373,35,28,16,2,ink);box(335,373,37,23,13,1.2,cream);
  // A moon window behind the raised survey table frames the projection.
  spiral(815,258,98,112,0,89,walnut,64,5);spiral(815,260,98,105,0,83,brass,64,2);
  cyl(815,337,0,83,44,9,slate,16);cyl(815,337,9,75,39,20,blue,16,.93);
  cyl(815,337,29,78,42,3,brass,24);cyl(815,337,32,73,39,3,aqua,28);
  // Low islands are visible edge-on when walking around the table.
  for(const [dx,dy,r,h] of [[-36,2,20,21],[-17,2,20,35],[5,-5,25,53],[28,-5,16,29],[38,5,12,19],[0,14,15,16]]){
   cyl(815+dx,337+dy,35,r,r*.48,h,"#536d70",7,.12);
   cyl(815+dx,337+dy,35+h*.62,r*.41,r*.22,h*.40,"#8ea38b",7,.05)
  }
  spiral(815,337,42,67,31,2,cyan,42,1.1);
  facing("bureauSpirit",815,337,57,149,101,[350,14,548,138]);
  for(const sign of [-1,1]){const x=815+sign*80;box(x,355,0,6,6,23,blue);cyl(x,355,23,4.5,3.2,3,brass,8)}
  // Sealed exhibits: a jade bi, a bronze antler and a porcelain spirit vessel.
  function displayCase(x,y,w,src){
   box(x,y,0,w,34,20,blue);box(x,y,20,w+3,38,3,brass);box(x,y-15,23,w,3,53,"#37445c");
   facing("bureauPaint",x,y-12,24,w-4,50,src);
   for(const dx of [-w/2,w/2])for(const dy of [-15,15])box(x+dx,y+dy,22,2.5,2.5,55,brass);
   for(const dy of [-16,16])box(x,y+dy,76,w+4,2.8,3,brass);
   box(x,y+15,24,w,2,1.4,aqua);box(x,y+17,12,18,1,4,"#d0ae75")
  }
  displayCase(1210,338,84,[661,93,711,150]);displayCase(1305,338,84,[715,93,763,150]);displayCase(1400,339,85,[768,94,810,151]);
  shelves(1464,294,75,64,false);
  for(const x of [231,525,644,985,1112,1480]){
   beam([x,289,157],[x,289,136],1,brass);lamp(x,289,111,.76,gold)
  }
  // Gilt inlays follow the three visitor aisles, at floor level.
  for(const x of [184,1434])for(const d of [0,5])box(x+d,545,.45,1.3,275,.55,brass);
  for(const [a,b] of [[260,667],[960,1395]])for(const y of [427,431])box((a+b)/2,y,.35,b-a,1.25,.5,brass);
  const cx=806,cy=558;
  for(const r of [41,49])for(let i=0;i<4;i++){
   const pt=j=>[cx+Math.cos(j*Math.PI/2)*r,cy+Math.sin(j*Math.PI/2)*r*.61,.8];
   beam(pt(i),pt(i+1),.9,brass)
  }
  gate(800,855,136,76,cyan);
 }
 function den(){
  const crags=[[113,504,100,80,110],[247,352,111,63,105],[375,254,145,63,106],[568,218,105,72,106],[1036,168,123,71,119],[1330,299,105,89,107],[1507,408,88,71,82],[1660,583,99,82,118],[164,902,96,65,81]];
  for(const [x,y,w,d,h] of crags){grouped(x,y,-26,w*1.2,h*1.24,()=>{ball(x,y,0,w,d,h,"#556875",8);ball(x-18,y-14,h*.39,w*.7,d*.7,h*.74,"#697784",7);ball(x+27,y+11,h*.40,w*.55,d*.50,h*.37,"#758a88",7)})}
  // The vault follows the same edge used by the navigator. Its stone faces and buttresses
  // are set back into bedrock; the work aisles and their approach points stay open.
  const edge=layout.edge;
  let winding=0;for(let i=0;i<edge.length;i++){const a=edge[i],b=edge[(i+1)%edge.length];winding+=a[0]*b[1]-b[0]*a[1]}
  const clockwise=winding<0?-1:1;
  const strata=["#344957","#4c5e6b","#64727a","#485962"],vein=["#77b8a6","#76a6b3","#d2a985"];
  function normal(a,b){let dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;return [clockwise*dy/len,-clockwise*dx/len]}
  function wallLevel(i,level){
   const a=edge[i],before=edge[(i+edge.length-1)%edge.length],after=edge[(i+1)%edge.length],u=normal(before,a),v=normal(a,after);
   const len=Math.hypot(u[0]+v[0],u[1]+v[1])||1,nx=(u[0]+v[0])/len,ny=(u[1]+v[1])/len;
   const summit=(a[1]<420?155:115)+17*Math.sin(i*1.71)+24*Math.sin(i*.72),offset=[15,24,34,24,57][level],z=[-26,26,68,summit*.88,summit][level];
   const workBay=[[362,365],[1272,350],[401,564]].reduce((v,[x,y])=>Math.max(v,Math.max(0,1-Math.hypot(a[0]-x,(a[1]-y)*1.13)/150)),0);
   const recess=offset+workBay*136;
   return [a[0]+nx*recess,a[1]+ny*recess,z];
  }
  for(let i=0;i<edge.length;i++){
   let j=(i+1)%edge.length,a=edge[i],b=edge[j],cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2;
   // A collapsed wall south of the entry opens the cross-section into the room.
   if(cy>735||Math.hypot(cx-368,cy-403)<69||Math.hypot(cx-1262,cy-385)<65)continue;
   grouped(cx,cy,-24,Math.hypot(a[0]-b[0],a[1]-b[1])*.6+45,193,()=>{
    for(let k=0;k<4;k++){const p=wallLevel(i,k),q=wallLevel(j,k),r=wallLevel(j,k+1),t=wallLevel(i,k+1);
     m.tri(p,q,t,strata[(i+k)%4]);m.tri(q,r,t,strata[(i+k+1)%4]);}
    if(i%3===0){const p=wallLevel(i,1),q=wallLevel(j,2),mid=[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2+9];beam(p,mid,1.9,vein[i%vein.length]);beam(mid,q,1.4,vein[i%vein.length])}
    const u=wallLevel(i,1),v=wallLevel(j,1),len=Math.hypot(v[0]-u[0],(v[1]-u[1])/.61);
    if(len>28&&i%6===2){let n=normal(a,b),angle=Math.atan2((b[1]-a[1])/.61,b[0]-a[0]);
     m.panel?.("mossRock",(u[0]+v[0])*.5-n[0]*6,(u[1]+v[1])*.5-n[1]*6,49,Math.min(37,len*.79),31+(i%4)*5,angle);
     if(i%2===0)m.panel?.("caveFern",cx-n[0]*7,cy-n[1]*8,1,45+i%20,27,angle)}
    if(i%4===1){const a=wallLevel(i,3);cyl(a[0],a[1],a[2]-18,1,1,18,"#77848b",5,6.5)}
   })
  }
  const line=(points,thickness,colour)=>{for(let i=1;i<points.length;i++)beam(points[i-1],points[i],thickness,colour,5)};
  function tapestry(x,y,r,engraved){
   const ry=r*.62,oct=(f,z)=>Array.from({length:8},(_,i)=>{const theta=(i+.5)*tau/8;return [x+r*f*Math.cos(theta),y+ry*f*Math.sin(theta),z]});
   const fill=(f,z,col)=>{const p=oct(f,z);for(let i=0;i<8;i++)m.tri([x,y,z],p[i],p[(i+1)%8],col)};
   const hem=(f,z,c,k=2)=>{const p=oct(f,z);line([...p,p[0]],k,c)};
   fill(1,1.35,"#4e4056");fill(.94,1.55,"#344c59");fill(.86,1.75,"#557b79");
   fill(.79,1.95,"#38595e");fill(.51,2.1,"#3c4358");fill(.38,2.23,"#597f7e");
   hem(.98,2.2,bronze,1.7);hem(.91,2.4,"#cfac79",1.15);hem(.81,2.5,"#b6ceac",1.2);
   hem(.51,2.7,"#aa9680",1.35);hem(.36,2.8,gold,1.30);
   const decorate=(a,t,v,z)=>[x+r*(t*Math.cos(a)-v*Math.sin(a)),y+ry*(t*Math.sin(a)+v*Math.cos(a)),z];
   for(let i=0;i<8;i++){
    const a=i*tau/8,tip=decorate(a,.34,0,2.9),l=decorate(a,.10,-.075,2.9),rr=decorate(a,.10,.075,2.9);
    m.tri([x,y,2.9],l,tip,ochre);m.tri([x,y,2.9],tip,rr,jade);
    if(engraved)for(let k=0;k<3;k++){
     const d=.57+k*.062;const ends=(i>>k)&1?[[-.104,-.025],[.025,.104]]:[[-.104,.104]];
     for(const [start,end] of ends)line([decorate(a,d,start,3),decorate(a,d,end,3)],1.4,cream);
    }
    for(const d of [-.17,0,.17]){const c=decorate(a,.87,d,2.7);ball(...c,1.6,1.2,1.2,ochre,5)}
   }
  }
  function conduit(coords){
   for(let k=1;k<coords.length;k++){const a=coords[k-1],b=coords[k],n=normal(a,b);
    for(const sign of [-1,1]){const off=4.6*sign;beam([a[0]+n[0]*off,a[1]+n[1]*off,1.4],[b[0]+n[0]*off,b[1]+n[1]*off,1.4],1.75,"#a98263",5)}
    beam([...a,1.6],[...b,1.6],1.1,"#7ab1a2",5);
    const spans=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/44);
    for(let j=0;j<spans;j++){const f=(j+.5)/spans,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;
     beam([x-5*n[0],y-5*n[1],1.9],[x+5*n[0],y+5*n[1],1.9],1.3,bronze,5)}
   }
  }
  for(const path of [[[810,587],[810,618]],[[810,712],[810,758]],
                      [[810,405],[810,351],[841,317]],[[660,492],[562,492],[514,447],[423,430]],
                      [[958,493],[1043,493],[1118,436],[1223,420]],[[699,555],[628,592],[553,592],[470,607]],
                      [[924,552],[1015,612],[1130,612],[1202,641],[1291,641]]])conduit(path);
  tapestry(810,492,165,true);tapestry(810,668,81,false);
  const {x:gateX,y:gateY}=denCityGate;
  tapestry(gateX,gateY,43,false);
  spiral(gateX,gateY,3.4,33,19,0,jade,24,1.6);
  for(const side of [-1,1]){
   const x=gateX+side*56;
   grouped(x,gateY,0,15,45,()=>{
    cyl(x,gateY,0,12,9,6,slate,8);cyl(x,gateY,6,8,6,17,stone,8,.81);
    lamp(x,gateY,23,.86,jade)
   })
  }
  function niche(x,y,width,height,accent){
   grouped(x,y,0,width*.64,height+21,()=>{
    box(x,y-12,-2,width+15,32,12,slate);box(x,y-24,8,width,17,height-10,"#394954");
    for(const k of [-1,1]){const xx=x+k*width*.5;
     box(xx,y,0,20,26,11,stone);cyl(xx,y,10,11,8,height-23,"#667680",8,.86);
     cyl(xx,y,24,11.4,8.5,4,bronze,8);cyl(xx,y,height-20,11,8,6,bronze,8);
     beam([xx,y,height-13],[x+k*width*.32,y,height+6],6,stone,6);
     beam([xx,y,height-13],[x+k*width*.32,y,height+6],2,bronze);
    }
    box(x,y,height+3,width*.71,23,7,stone);
    beam([x-width*.30,y+5,height+3],[x+width*.30,y+5,height+3],2.3,accent);
    for(const fx of [-.33,.33]){const xx=x+width*fx;beam([xx,y+2,height+3],[xx,y+2,height-17],1.6,bronze);lamp(xx,y+2,height-36,.87,accent)}
   })
  }
  niche(851,187,192,125,jade);niche(390,318,128,97,gold);niche(1243,297,140,103,jade);
  if(stationBuilt("altar"))grouped(850,217,0,63,101,()=>{
   const x=850,y=217;cyl(x,y,0,42,22,6,slate,8);cyl(x,y,6,28,16,11,"#5b706d",8,.85);
   for(const sx of [-1,1]){beam([x+sx*21,y,14],[x+sx*31,y,49],2.7,bronze)}
   spiral(x,y,66,42,3,39,gold,32,2.6);spiral(x,y,66,17,17,30,jade,32,1.9);
   ball(x,y,66,7,5,12,"#a3e5d9",8);for(const sx of [-1,1])lamp(x+sx*46,y+4,15,.70,gold)
  });
  // Battered copper rails hang lanterns above the approach without putting feet in the aisle.
  function lanternSpan(from,to,sag){
   const points=Array.from({length:9},(_,i)=>{const t=i/8;return [from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t,from[2]+(to[2]-from[2])*t-sag*Math.sin(Math.PI*t)]});
   line(points,2.5,bronze);for(const j of [2,6]){const p=points[j];beam(p,[p[0],p[1],p[2]-11],1.4,bronze);lamp(p[0],p[1],p[2]-33,1,gold)}
  }
  lanternSpan([530,314,140],[748,237,132],20);lanternSpan([938,240,133],[1127,323,135],19);
  function furnace(x,y,med){
   grouped(x,y,0,48,97,()=>{
    cyl(x,y,0,40,26,9,slate,8);for(const sx of [-1,1])for(const sy of [-1,1])cyl(x+sx*18,y+sy*9,9,5,4,19,bronze,6);
    cyl(x,y,23,24,17,13,wood,10,1.35);cyl(x,y,36,32.5,23,16,med?"#597f72":"#80565b",10,.90);
    cyl(x,y,52,29,21,5,bronze,10);cyl(x,y,57,26,18,15,slate,10,.52);cyl(x,y,73,14,10,6,bronze,8);
    box(x,y+20,34,22,3,12,ink);box(x,y+22,37,16,2.5,7,med?jade:"#ff995f");
    for(const sx of [-1,1]){beam([x+sx*27,y,49],[x+sx*38,y,55],3,bronze);beam([x+sx*38,y,55],[x+sx*37,y,65],3,bronze)}
   })
  }
  for(const [x,y] of [[362,365],[1272,350],[401,564]])box(x,y,-47,158,107,47,"#625e62");
  function worksite(x,y){
   for(const sx of [-24,24]){box(x+sx,y,0,5,9,19,wood);box(x+sx,y,17,8,12,3,bronze)}
   beam([x-29,y,15],[x+29,y,15],2,ochre);box(x,y-9,1,41,12,4,stone);
  }
  if(stationBuilt("forge")){furnace(362,365,false);m.panel("furnace",362,392,0,87,85,0)}else worksite(362,365);
  if(stationBuilt("lab")){furnace(1272,350,true);m.panel("herbCabinet",1297,349,8,94,74,.18)}else worksite(1272,350);
  if(stationBuilt("store")){shelves(401,564,98,68,false);m.panel("woodChest",401,584,1,85,49,0)}else worksite(401,564);
  if(stationBuilt("altar")){m.panel("stoneShrine",851,206,18,147,102,0);spiral(846,279,1,31,15,0,ochre,22,1.5)}else worksite(846,260);
  m.panel("lanternStand",687,254,2,24,59,.2);pagoda(846,130,101,0,2,jade);
  for(const [x,y] of [[732,239],[957,245],[1338,357],[302,396],[1498,509]]){grouped(x,y,0,26,69,()=>{
   cyl(x,y,0,15,10,6,stone);cyl(x,y,6,11,7,32,"#55998d",6,.72);cyl(x,y,38,8,5,13,cyan,6,.02);cyl(x+9,y+4,5,5,3,19,jade,5,.12);
  })}
  if(stationBuilt("depart"))gate(1351,679,83,61,jade);else worksite(1345,666);tree(1046,269,0,.76,false);tree(499,252,0,.9,true);
 }
 if(scene==="street"||scene==="den")collisionModels();
 const district=()=>populateDistrict(scene,m,{roof,tree,lamp,gate,house,skiff,litString,lightbox,skyline,shelves});
 const survey=()=>buildSurveyField(scene,m,{roof,gate,lamp,skiff});
 const construct={northRidge:survey,southShoal:survey,street,southWard:district,eastWard:district,tea,bureau,market:district,station:()=>buildDragonStation(m),den};
 construct[scene]();return true;
}
