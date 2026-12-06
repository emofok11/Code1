"use strict";

// Body coordinates use the same 256 px pose cells and sole anchor as drawHero.
const martialSwingKeys = {
 melee1: [[0,9,-.05,1,.25],[.22,10,-.10,0,-1.47],[.44,9,.28,0,-.20],[.69,9,.19,0,.42],[1,9,0,0,.23]],
 melee2: [[0,9,.14,1,.56],[.22,9,-.16,1,1.01],[.50,10,.23,0,-.80],[.73,10,.10,0,-1.42],[1,9,.02,0,.25]],
 melee3: [[0,9,-.09,1,.18],[.34,10,-.16,0,-2.12],[.47,10,.05,3,-1.44],[.60,9,.40,0,.39],[.82,9,.24,0,.61],[1,9,0,0,.26]],
 launcher:[[0,9,-.08,0,.52],[.30,9,-.13,0,1.13],[.49,10,.24,4,-.48],[.68,10,.12,8,-1.37],[.86,10,.07,3,-1.55],[1,9,0,0,.20]]
};
const martialOtherPoses=new Set(["block","parry","relic","talisman"]);

function drawMartialPose(p,size,alpha,action){
 const keys=martialSwingKeys[action];
 if((!keys&&!martialOtherPoses.has(action))||!displayPicture(actorPoses).naturalWidth)return false;
 const start=p.poseStart??time, span=Math.max(.08,(p.poseUntil||start+.5)-start);
 const t=Math.min(1,Math.max(0,(time-start)/span));
 let frame=9,lean=0,rise=0,angle=.2;
 if(keys){
  const i=keys.findIndex(k=>k[0]>=t);
  const b=keys[i<0?keys.length-1:i],a=keys[Math.max(0,i-1)];
  const mix=(t-a[0])/(b[0]-a[0]||1),ease=mix*mix*(3-2*mix);
  frame=mix>.54?b[1]:a[1];
  lean=a[2]+(b[2]-a[2])*ease;rise=a[3]+(b[3]-a[3])*ease;angle=a[4]+(b[4]-a[4])*ease
 }else if(action==="block")lean=-.12;
 else if(action==="parry"){frame=t>.18&&t<.55?10:9;lean=.18*Math.sin(t*Math.PI)-.06}
 else if(action==="relic"){frame=t<.47?10:9;lean=.08*Math.sin(t*Math.PI)}
 else{frame=t<.33?10:9;lean=.20*Math.sin(t*Math.PI)}

 ctx.save();ctx.translate(p.x,p.y);ctx.scale((p.face<0?-1:1)*size/64,size/64);
 ctx.globalAlpha*=alpha??1;
 ellipse(0,-1,16,3.5,"#06150fac",true);
 ctx.translate(0,-Math.max(0,rise));
 const bodyScale=64/humanArtHeight;
 // A horizontal shear around the soles changes weight distribution without
 // stretching the full sprite, so the rear planted foot stays on the floor.
 const local=(x,y)=>[(x-128+(252-y)*lean)*bodyScale,(y-252)*bodyScale];
 const hand=local(142,155);
 const palm=frame===10?local(204,139):local(205,147);
 const strong=action==="melee3",lift=action==="launcher";
 if(action==="relic")martialOrbit(t,false);
 if(keys&&t>.30&&t<.84){
  const phase=Math.min(1,(t-.30)/.46);
  const up=action==="melee2"||lift,from=up?.88:-2.04,to=up?-1.43:.64;
  const at=from+(to-from)*phase;
  const fade=Math.min(1,(t-.30)*11,(.84-t)*10);
  ctx.save();ctx.globalAlpha*=fade;
  martialRibbon(1,-35,strong?64:lift?59:51,strong?53:44,at-(up?-1:1)*(strong?1.55:1.12),at,strong?6:3.3,strong?"#efad62":"#69cfcb");
  martialRibbon(1,-35,strong?66:lift?61:53,strong?54:45,at-(up?-1:1)*.69,at,1.1,strong?"#ffefbe":"#e1fff0");
  ctx.restore()
 }
 ctx.save();ctx.transform(1,0,-lean,1,0,0);
 if(keys&&pictureReady(heroIdleArt)){
  const body=fittedSheet(heroIdleArt,0,"");
  ctx.drawImage(body,0,0,256,256,-128*bodyScale,-heroSole*bodyScale,256*bodyScale,256*bodyScale)
 }else ctx.drawImage(displayPicture(actorPoses),(frame%4)*256,Math.floor(frame/4)*256,256,256,-128*bodyScale,-heroSole*bodyScale,256*bodyScale,256*bodyScale);
 ctx.restore();
 if(keys){
  paintHeldWeapon(ctx,hand[0],hand[1],angle,activeWeapon(),bodyScale,t);
  if(strong&&t>.55&&t<.83)martialSparks(33,-4,(t-.55)/.28,"#ffc77a");
 }else if(action==="block"||action==="parry"){
  const deflect=action==="parry",surge=deflect?Math.sin(t*Math.PI):0;
  martialScales(palm[0]-2+4*surge,-34,deflect?-.22*surge:.05,deflect);
  if(deflect){martialSparks(palm[0]+13,-42,t,"#ffe3a7");martialRibbon(palm[0]-7,-35,30+5*t,30,-1.22,.98,1.4,"#f6d493")}
 }else if(action==="relic")martialOrbit(t,true);
 else martialSeal(palm[0],palm[1],t);
 ctx.restore();return true
}

function martialPoly(color,points){
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
 for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.closePath();ctx.fill()
}
function martialRibbon(x,y,rx,ry,a,b,width,color){
 const pts=[],steps=13;
 for(let i=0;i<=steps;i++){const k=i/steps,u=a+(b-a)*k;pts.push([x+Math.cos(u)*rx,y+Math.sin(u)*ry])}
 for(let i=steps;i>=0;i--){const k=i/steps,u=a+(b-a)*k,w=width*Math.pow(k,.7);pts.push([x+Math.cos(u)*(rx-w),y+Math.sin(u)*(ry-w)])}
 martialPoly(color,pts)
}
function martialSword(x,y,angle,length,accent){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 martialPoly("#2c362c",[[-6,-1.6],[1,-2],[3,-1],[2,1.5],[-6,1.2]]);
 martialPoly("#bb9150",[[0,-4],[3,-4.5],[5,-1],[5,2],[2,3.5],[1,1]]);
 martialPoly("#305453",[[4,-1.8],[length-8,-2.4],[length+2,-1.3],[length-6,1.6],[5,2.2]]);
 martialPoly(accent,[[5,-1.8],[length-6,-2.2],[length+2,-1.3],[length-7,.2],[5,.5]]);
 martialPoly("#e6f6da",[[8,-1.6],[length-5,-2.2],[length+2,-1.3],[length-8,-1.05]]);
 ctx.restore()
}
function martialScales(x,y,tilt,parry){
 ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
 martialPoly("#1a3334",[[-5,-20],[6,-18],[12,-11],[13,5],[8,15],[-2,22],[-7,10],[-9,-8]]);
 martialPoly(parry?"#c8b476":"#62bbb3",[[-4,-18],[5,-16],[10,-10],[11,4],[6,14],[-2,19],[-5,10],[-7,-8]]);
 martialPoly("#324f4d",[[-4,-15],[4,-14],[8,-8],[8,5],[3,12],[-2,15],[-4,4]]);
 for(let row=0;row<3;row++)for(let col=0;col<2;col++){
  const sx=-3+col*5,sy=-12+row*7+(col?2:0);
  martialPoly((row+col)%2?"#72a397":"#477871",[[sx,sy],[sx+4,sy-1],[sx+4,sy+3],[sx+1,sy+6],[sx-1,sy+2]])
 }
 martialPoly("#e6c37f",[[1,-6],[4,-2],[2,4],[-1,0]]);ctx.restore()
}
function martialSparks(x,y,t,color){
 ctx.save();ctx.translate(x,y);ctx.globalAlpha*=Math.max(0,1-t);
 for(let i=0;i<6;i++){
  const a=(i-2.5)*.51,len=4+(i%3)*2,run=5+t*14;
  ctx.save();ctx.rotate(a);martialPoly(color,[[run,0],[run+len,-1],[run+len+4,0],[run+len,1]]);ctx.restore()
 }
 ctx.restore()
}
function martialOrbit(t,front){
 for(let i=0;i<3;i++){
  const a=i*Math.PI*2/3+t*3.5,z=Math.sin(a);
  if((z>=0)!==front)continue;
  const radius=25+Math.sin(t*Math.PI)*11,release=Math.max(0,t-.54)*26;
  const x=Math.cos(a)*radius+release,y=-40+z*13;
  martialRibbon(release,-40,radius,13,a-.7,a,1.6,"#6eaa9c");
  martialSword(x,y,-1.05+t*.95,15,"#bbf7d8")
 }
}
function martialSeal(x,y,t){
 const k=Math.max(0,(t-.28)/.72),dx=k*28,dy=-Math.sin(k*Math.PI)*9;
 if(k>.08){martialRibbon(x,y-3,dx+5,8,-1.35,-.28,2,"#d28c55")}
 ctx.save();ctx.translate(x+dx,y+dy-2);ctx.rotate(-.38+k*1.35);
 martialPoly("#8f512f",[[-5,-11],[5,-10],[4,8],[2,10],[0,8],[-4,10]]);
 martialPoly("#edc783",[[-4,-10],[4,-9],[3,7],[1,8],[0,6],[-3,8]]);
 ctx.strokeStyle="#a73d35";ctx.lineWidth=1.2;ctx.beginPath();
 ctx.moveTo(-2,-6);ctx.lineTo(2,-6);ctx.lineTo(-1,-3);ctx.lineTo(2,-1);ctx.lineTo(-2,2);ctx.lineTo(1,2);ctx.lineTo(0,5);ctx.stroke();ctx.restore()
}
