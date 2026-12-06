"use strict";

// The renderer uploads by key. Atlas frames change their UVs without another
// texture upload. The origin is expressed in pixels relative to the UV crop.
const worldSprite = (()=>{
 const rendered=new Map(), imageKeys=new WeakMap(), facings=new WeakMap();
 let nextKey=1;
 const martial=new Set(["melee1","melee2","melee3","launcher","block","parry","relic","talisman"]);
 function keyFor(im){if(!imageKeys.has(im))imageKeys.set(im,"unit-art-"+nextKey++);return imageKeys.get(im)}
 function frame(image,src,foot,scale,flip,opacity=1){
  return {image,key:keyFor(image),src,foot,width:src[2]*scale,height:src[3]*scale,flip,opacity};
 }
 function painted(key,w,h,paint){
  const cached=rendered.get(key);if(cached){rendered.delete(key);rendered.set(key,cached);return cached}
  const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
  const g=canvas.getContext("2d");g.imageSmoothingEnabled=false;paint(g);
  rendered.set(key,canvas);
  if(rendered.size>320)rendered.delete(rendered.keys().next().value);
  return canvas;
 }
 function pointsLeft(actor){
  const {c,s}=diorama.axes(),h=actor.heading??(actor.raw?.face===-1?Math.PI:0);
  const screen=Math.cos(h)*c-Math.sin(h)*s;
  if(!actor.raw)return screen<0;
  if(Math.abs(screen)>.08||!facings.has(actor.raw))facings.set(actor.raw,screen<0);
  return facings.get(actor.raw);
 }
 function heroic(actor,now){
  const p=actor.raw||{},size=actor.size||64,flip=pointsLeft(actor);
  const lure=actor.id==="lure",inRaid=typeof run!=="undefined"&&run?.p===p;
  const alpha=lure ? .45 : inRaid&&run.defeatAt!=null ? defeatOpacity(run) : inRaid&&run.hidden ? .66 : 1;
  if(!displayPicture(actorPoses).naturalWidth&&!displayPicture(heroIdleArt).naturalWidth&&!pictureReady(firstLight.get("hero"))){
   const im=Art.get("player"),w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;
   return frame(im,[0,0,w,h],[w/2,h],size/h,flip,alpha);
  }
  let act=p.poseUntil>now?p.pose:"";
  if(inRaid&&run.duel.block&&act!=="parry")act="block";
  if(inRaid&&run.search)act="search";
  else if(!act&&inRaid&&run.channel)act="cast";
  if(!act)act=p.moving||actor.moving?"run":"idle";
  if(martial.has(act)){
   const mix=Math.max(0,Math.min(1,(now-(p.poseStart??now))/Math.max(.08,(p.poseUntil||now+.4)-(p.poseStart??now))));
   const step=act==="block"?0:Math.round(mix*18),logicalW=170,logicalH=118,px=82,py=106;
   const im=painted("martial:"+activeWeapon()+":"+keyFor(displayPicture(actorPoses))+":"+act+":"+step,logicalW*2,logicalH*2,g=>{
    const prev=ctx;ctx=g;g.scale(2,2);
    // The established poses read the engine clock. Supply an equivalent start
    // for this discrete frame, so every actor can share the resulting texture.
    const start=time-step/18;
    try{drawMartialPose({x:px,y:py,face:1,poseStart:start,poseUntil:start+1},64,1,act)}finally{ctx=prev}
   });
   return frame(im,[0,0,im.width,im.height],[px*2,py*2],size/128,flip,alpha);
  }
  const cell=heroPoseCell(act,p,now);
  return frame(cell.image,cell.src,[128,252],size/cell.height,flip,alpha);
 }
 // Translate thin scanlines around the ankle to articulate single-view art.
 // The face, torso, highest opaque pixel and foot baseline keep their size.
 function gaitFrame(im,src,step,tailed=false){
  const [sx,sy,sw,sh]=src,w=Math.min(320,sw),h=Math.max(1,Math.round(sh*w/sw));
  const margin=Math.max(4,Math.round(w*.035));
  const art=painted(["stride",keyFor(im),sx,sy,step].join("/"),w+margin*2,h,g=>{
   if(!step){g.drawImage(im,sx,sy,sw,sh,margin,0,w,h);return}
   const knee=Math.floor(h*.67),stride=Math.sin(step*Math.PI/10);
   for(let y=0;y<knee;y+=4){const len=Math.min(4,knee-y),sway=Math.sin(Math.PI*y/knee)*stride*w*.012;
    g.drawImage(im,sx,sy+y*sh/h,sw,len*sh/h,margin+sway,y,w,len)}

   for(let y=knee;y<h;y+=3){
    const len=Math.min(3,h-y),amount=(y-knee)/(h-knee),shift=Math.round(stride*amount*margin*.85);
    const split=Math.floor(w/2),b=sy+sh*y/h,bh=sh*len/h;
    // Move bounded strips towards/away from one another; the overlap lies
    // in the natural gap between legs, and the soles remain on the ground.
    g.drawImage(im,sx,b,sw*split/w,bh,margin+shift,y,split,len);
    g.drawImage(im,sx+sw*split/w,b,sw*(w-split)/w,bh,margin-shift,y,w-split,len);
   }
   if(tailed){
    const begin=Math.floor(w*.48),wave=step*Math.PI/10;
    // The tail fan moves behind the shoulders. Displacement vanishes at its root and at the planted feet.
    for(let x=begin;x<w;x+=3){const len=Math.min(3,w-x),u=(x-begin)/(w-begin);
     const offset=(Math.sin(wave-u*1.9)*.76+Math.sin(wave*2+u)*.24)*u*u*h*.038;
     const fixed=Math.round(h*(.64+u*.21));g.clearRect(margin+x,0,len,fixed);
     g.drawImage(im,sx+x*sw/w,sy,len*sw/w,sh*fixed/h,margin+x,offset,len,fixed-offset)
    }
   }
  });
  return {im:art,margin,ratio:w/sw};
 }
 function resident(actor){
  if(!pictureReady(displayPicture(residentBaseSheet(actor.raw))))return null;
  const cell=residentPoseCell(actor.raw,actor.frame);
  return frame(cell.image,cell.src,[cell.src[2]/2,cell.foot],residentHeight(actor.raw)/cell.height,pointsLeft(actor));
 }
 function creature(actor,now){
  const raw=actor.raw||{},echo=actor.kind==="echofox",portrait=raw.lord&&lordPortrait(raw),im=pictureReady(portrait)?portrait:Art.get(echo?"fox":actor.kind);
  const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;
  if(!w||!h)return null;
  const flip=!pointsLeft(actor),scale=(actor.size||64)/h;
  const alpha=echo ? (typeof run!=="undefined"&&run?.duel?.scan ? .28 : .68) : raw.flash>.16 ? .77 : 1;
  const src=[0,0,w,h],origin=[w/2,h],tick=Math.floor(((raw.walk||0)+(raw.seed||0)+now*(actor.kind==="fox"||echo?1.85:.9))*20/(2*Math.PI))%20;
  const g=gaitFrame(im,src,tick,actor.kind==="fox"||echo);
  return frame(g.im,[0,0,g.im.width,g.im.height],[origin[0]*g.ratio+g.margin,g.im.height],scale/g.ratio,flip,alpha);
 }
 return (actor,now)=>actor.kind==="hero"?heroic(actor,now):actor.kind==="citizen"?resident(actor):creature(actor,now);
})();
