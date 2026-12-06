"use strict";
const splitActors=!!artRevisions["actors/hero-rest.webp"];
const heroIdleArt=picture(splitActors?"actors/hero-rest.webp":"hero-idle.webp"),actorPoses=picture("poses.webp");
const heroWalkArt=splitActors?picture("actors/hero-walk.webp"):heroIdleArt;
const heroRestEnd=splitActors?picture("actors/hero-rest-end.webp"):heroIdleArt;
const humanArtHeight=194,heroSole=252;
const fittedSheets=new WeakMap();
function activeWeapon(){return licensed()?saved.practice.arm:"edge"}

// Both renderers sample these native-size cells. Replace the baked barrel past
// the fingers, keeping the cuffs, torso, boots and the artist's cloth animation.
function fittedSheet(image,row,weapon){
 let cached=fittedSheets.get(image);if(!cached){cached=new Map();fittedSheets.set(image,cached)}
 const key=row+"/"+weapon;if(cached.has(key))return cached.get(key);
 const out=document.createElement("canvas");out.width=image.naturalWidth;out.height=256;
 const g=out.getContext("2d");g.imageSmoothingEnabled=false;
 g.drawImage(image,0,row*256,out.width,256,0,0,out.width,256);
 for(let i=0;i<out.width/256;i++){
  const x=i*256;g.save();g.translate(x,0);
  g.beginPath();g.moveTo(152,140);g.lineTo(145,156);g.lineTo(155,172);g.lineTo(164,181);g.lineTo(164,197);g.lineTo(212,201);g.lineTo(212,139);g.closePath();
  g.save();g.clip();g.clearRect(140,138,75,67);g.restore();
  if(weapon)paintHeldWeapon(g,142,155,.55,weapon,1,0);
  g.restore()
 }
 cached.set(key,out);return out
}
function paintHeldWeapon(g,x,y,angle,kind,scale,swing){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);
 function shape(fill,points){
  g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.closePath();g.fillStyle=fill;g.fill()
 }
 shape("#302c28",[[-11,-2],[1,-2],[3,2],[-10,3]]);
 for(let i=-9;i<0;i+=3){g.fillStyle="#aa8259";g.fillRect(i,-2,1.5,4)}
 if(kind==="whip"){
  shape("#b79860",[[0,-4],[5,-3],[7,1],[3,4],[0,3]]);
  let px=5,py=0;
  for(let j=0;j<8;j++){
   const nx=px+(swing?7.8:4)-j*(swing?.1:.48),ny=py+(swing?Math.sin(j*.74+swing*4)*2.1:2.3+j*.58);
   g.lineCap="round";g.beginPath();g.moveTo(px,py);g.lineTo(nx,ny);g.strokeStyle="#473f3a";g.lineWidth=5-j*.27;g.stroke();
   g.beginPath();g.moveTo(px+.5,py-.4);g.lineTo(nx-1,ny-.8);g.strokeStyle=j%2?"#c9c6a6":"#8fa9a3";g.lineWidth=2.8-j*.18;g.stroke();px=nx;py=ny
  }
 }else{
  shape("#aa8650",[[0,-5],[3,-6],[6,-2],[6,4],[2,6],[-1,4]]);
  if(kind==="claw"){
   shape("#554a3e",[[4,-2],[17,-7],[17,-3],[30,-10],[29,-6],[45,-14],[56,-22],[52,-10],[37,0],[14,5],[4,3]]);
   shape("#d6c399",[[5,-1],[16,-5],[16,-1],[30,-7],[28,-2],[45,-11],[54,-18],[48,-8],[34,-1],[13,3],[5,2]]);
  }else{
   shape("#384e50",[[4,-3],[35,-4],[56,-10],[49,-2],[35,4],[4,3]]);
   shape("#a9c7c3",[[5,-2],[36,-3],[53,-8],[47,-2],[34,3],[5,2]]);
   shape("#ecedd3",[[6,1],[34,1],[52,-7],[46,-1],[34,3],[6,3]]);
  }
 }
 g.restore()
}
function heroPoseCell(action,p,now){
 if(action==="search"&&displayPicture(actorPoses).naturalWidth)return searchPoseCell(p,now);
 if((action==="run"||action==="idle")&&pictureReady(heroIdleArt)){
  const walk=action==="run",step=walk?Math.floor(p.walk??now*13)%8:Math.floor(now*6.25)%16;
  const sheet=walk?heroWalkArt:step>=8&&pictureReady(heroRestEnd)?heroRestEnd:heroIdleArt;
  const row=splitActors?0:walk?4:Math.floor(step/8);
  return {image:fittedSheet(sheet,row,activeWeapon()),src:[step%8*256,0,256,256],height:humanArtHeight}
 }
 if(!pictureReady(actorPoses)&&pictureReady(firstLight.get("hero")))return {image:firstLight.get("hero"),src:[0,0,256,256],height:humanArtHeight};
 const i=heroFrame(action,p,now);
 return {image:displayPicture(actorPoses),src:[i%4*256,Math.floor(i/4)*256,256,256],height:humanArtHeight}
}
// A single kneeling drawing preserves the ankle and head scale. The reaching
// sleeve moves on a slower arc than the shoulder, and the planted shin stays still.
let kneelSheet,kneelSource;
function searchPoseCell(p,now){
 const count=16;
 if(!kneelSheet||kneelSource!==displayPicture(actorPoses)){
  kneelSource=displayPicture(actorPoses);
  kneelSheet=document.createElement("canvas");kneelSheet.width=1024;kneelSheet.height=1280;
  const g=kneelSheet.getContext("2d");g.imageSmoothingEnabled=false;
  for(let i=0;i<count+4;i++){
   const settling=i>=count?(count+4-i)/4:0;
   const phase=(i%count)/count*Math.PI*2,reach=(1-Math.cos(phase))*.5;
   g.save();g.translate(i%4*256,Math.floor(i/4)*256);
   for(let y=0;y<256;y++){
    const arm=Math.exp(-Math.pow((y-190)/27,2)),shoulder=Math.exp(-Math.pow((y-157)/43,2));
    const shift=Math.round(reach*(3*arm+shoulder));
    const lift=row=>Math.round(settling*10*Math.min(1,Math.max(0,(242-row)/43)));
    const top=y-lift(y),bottom=y+1-lift(y+1);
    g.drawImage(displayPicture(actorPoses),0,512+y,256,1,shift,top,256,bottom-top)
   }
   g.restore()
  }
 }
 const elapsed=Math.max(0,now-(p.searchStarted??now)),step=elapsed<.24?count+Math.min(3,Math.floor(elapsed/.06)):Math.floor((elapsed-.24)*5)%count;
 return {image:kneelSheet,src:[step%4*256,Math.floor(step/4)*256,256,256],height:humanArtHeight}
}
function pose(p,name,duration){p.pose=name;p.poseStart=time;p.poseUntil=time+duration;
 if(name.startsWith("melee")||name==="launcher")p.strikeHeading=facing(p)
}
function drawHero(p,size,alpha=1){
 let action=time<(p.poseUntil||0)?p.pose:null;
 if(run?.duel?.block&&action!=="parry")action="block";
 if(run?.search)action="search";
 if(action){
  const striking=(action.startsWith("melee")||action==="launcher")&&Number.isFinite(p.strikeHeading);
  if(drawMartialPose(striking?{...p,face:Math.cos(p.strikeHeading)<0?-1:1}:p,size,alpha,action))return
 }
 if(!action&&run?.search)action="search";
 if(!action&&run?.channel)action="cast";
 if(!action)action=p.moving?"run":"idle";
 if(!displayPicture(actorPoses).naturalWidth&&!displayPicture(heroIdleArt).naturalWidth&&!pictureReady(firstLight.get("hero"))){sprite("player",p.x,p.y,size,p.face,0,alpha);return}
 const cell=heroPoseCell(action,p,time),scale=size/cell.height;
 ctx.save();ctx.translate(p.x,p.y);ellipse(0,-1,size*.25,size*.055,"#06150fac",true);
 ctx.scale(p.face,1);ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=true;
 ctx.drawImage(cell.image,...cell.src,-128*scale,-252*scale,256*scale,256*scale);ctx.restore()
}

function heroFrame(name,p,now=time){const elapsed=now-(p.poseStart||0);
 if(name==="fire")return elapsed<.10?5:4;
 if(name==="cast")return elapsed<.32?9:10;
 if(name==="search")return 8;
 return {dash:6,heal:11,hurt:7}[name]??0}
function objectArt(kind){
 const palettes={leaf:["#405c38","#82cd88","#daedaa"],gear:["#3f4148","#889d9b","#eac28b"],coil:["#503d32","#bc855a","#ffd69e"],key:["#58462d","#c7a760","#ffe7a1"],scroll:["#69513b","#c7b78d","#e6dbb4"],chip:["#254854","#6bc3cc","#b5f6df"],basket:["#544b32","#ac965c","#95d28e"],satchel:["#4d463b","#9a8260","#d7c697"],cabinet:["#413a30","#937653","#dbb57a"],vault:["#3c4545","#8a9589","#e5be7e"],case:["#464050","#91859b","#d3bdc6"],switchbox:["#30434a","#6d8e98","#89dad7"]};
 if(!palettes[kind])return null;
 const c=document.createElement("canvas");c.width=c.height=48;const g=c.getContext("2d"),[d,m,l]=palettes[kind];
 function box(x,y,w,h,k){g.fillStyle=k;g.fillRect(x,y,w,h)}
 function poly(k,...v){g.fillStyle=k;g.beginPath();for(let i=0;i<v.length;i+=2)g[i?"lineTo":"moveTo"](v[i],v[i+1]);g.closePath();g.fill()}
 if(kind==="leaf"){poly(d,7,34,12,18,18,24,23,10,30,9,28,24,37,17,40,18,34,31,20,39);poly(m,12,31,14,21,20,29,24,13,28,12,26,29,38,20,32,30,20,36);poly(l,15,36,29,22,22,34,16,39)}
 else if(kind==="coil"){for(let i=0;i<4;i++){g.lineWidth=4;g.strokeStyle=i%2?m:l;g.beginPath();g.ellipse(16+i*5,26-i*2,7,11,-.35,0,7);g.stroke()}}
 else if(kind==="key"){box(9,13,14,13,m);box(12,16,8,6,d);poly(l,19,24,23,20,39,34,35,39,32,36,30,38,27,34,29,32)}
 else if(kind==="scroll"){poly(m,11,11,34,9,38,34,15,38);box(9,11,27,4,d);box(13,34,26,4,d);for(let i=0;i<4;i++)box(17,17+i*4,12-i,1,d);box(25,10,3,28,l)}
 else if(kind==="gear"||kind==="chip"){for(let i=0;i<4;i++){box(9+i*7,8,3,31,m);box(6,12+i*6,35,3,m)}box(11,12,26,23,d);box(15,16,18,15,m);box(18,19,12,9,l);box(22,20,4,6,d)}
 else if(kind==="satchel"||kind==="basket"){poly(d,7,21,12,14,33,13,41,21,38,38,13,41,7,34);poly(m,9,23,38,20,35,35,14,38);for(let i=0;i<3;i++)box(14+i*7,17,2,19,l);if(kind==="basket"){poly(l,14,21,13,11,20,16,24,6,27,15,35,9,32,21)}else box(12,20,24,7,d)}
 else{const tall=kind==="cabinet"?5:11;poly(d,4,tall+8,31,tall,44,tall+6,44,34,16,42,4,36);poly(m,6,tall+8,31,tall+2,41,tall+6,16,tall+13);poly(m,17,tall+15,41,tall+8,41,32,17,38);for(let i=0;i<2;i++)box(20,23+i*6,15,2,d);box(27,24,5,3,l);if(kind==="vault"){box(18,18,4,20,l);box(35,14,3,20,l)}if(kind==="switchbox"){box(21,19,5,6,l);box(29,18,4,4,"#d78d72")}}
 return c
}

