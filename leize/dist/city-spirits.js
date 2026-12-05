"use strict";
// The relief, its painted skin and the glass tails share this deformation in
// both passes. Working in physical units keeps the fur attached while turning.
const foxMotionGLSL=`
vec3 animateFox(vec3 point,vec3 base,float t,float tail){
 vec3 p=point-base;
 vec3 q=p-vec3(0.,0.,32.);
 float fan=atan(q.x,q.z+0.001);
 float tip=smoothstep(23.,89.,length(q.xz))*tail;
 q.x+=tip*(9.*sin(1.8*t+fan*3.)+4.*sin(2.7*t+fan));
 q.y+=tip*12.*sin(1.43*t+fan*4.);
 q.z+=tip*5.*cos(1.7*t+fan*3.);
 float yaw=.24*sin(t*.79)+.055*sin(t*1.58);
 float nod=.091*sin(t*1.27+.5);
 q.yz=mat2(cos(nod),sin(nod),-sin(nod),cos(nod))*q.yz;
 q.xy=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*q.xy;
 return base+q+vec3(0.,0.,35.5+3.5*sin(t*1.08));
}`;

// UVs are measured on the original fox painting, viewed from the south quay.
// The concentric loops carve the brow, nose and ears into the front of a closed skull.
function buildFoxLantern(m,x,y,z){
 const outline=[[2,65],[7,59],[12,52],[13,45],[13,39],[15,32],[22,35],[29,43],
  [37,27],[46,15],[53,9],[55,31],[62,25],[69,19],[81,15],[97,17],
  [90,30],[92,39],[89,44],[94,50],[90,54],[96,55],[88,64],[80,69],
  [87,70],[77,76],[70,82],[61,82],[54,87],[45,90],[36,91],[27,89],[20,86],[11,78],[7,73]];
 const points=[],width=122,height=111;
 // Angle the installation towards the bridge where visitors first see it.
 const pivot=(across,forward,rise)=>[x+across*.940-forward*.342,y+(across*.342+forward*.940)*.61,z+rise];
 const vertex=(u,v,depth)=>[...pivot((u-50)*width/100,depth,(91-v)*height/100),u/100,v/100];
 const bulge=(u,v,cx,cy,sx,sy)=>Math.exp(-(((u-cx)/sx)**2+((v-cy)/sy)**2));
 function front(i,t){
  const [ou,ov]=outline[i],u=40+t*(ou-40),v=58+t*(ov-58);
  const depth=25*(1-t*t)-.12*(u-45)+18*bulge(u,v,21,72,13,10)
   +6*bulge(u,v,44,49,17,11)-8*bulge(u,v,51,24,9,15);
  return vertex(u,v,depth)
 }
 const n=outline.length;
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  points.push(front(i,0),front(i,.1),front(j,.1));
  for(let k=1;k<10;k++){
   const a=front(i,k/10),b=front(i,(k+1)/10),c=front(j,(k+1)/10),d=front(j,k/10);
   points.push(a,b,c,a,c,d)
  }
 }
 m.panels.push({name:"foxLight",surface:points,part:24});
 const oldMaterial=m.material;m.material=24;
 const pigment=["#ab51a2","#cf70b3","#e5a1ce","#964f9a","#bd75bc","#edbbd9"];
 function back(i,ring){
  const edge=front(i,1),[u,v]=outline[i];
  if(!ring)return edge.slice(0,3);
  const f=[1,.86,.55,0][ring],d=[0,-17,-35,-43][ring];
  return vertex(54+(u-54)*f,54+(v-54)*f,d-.12*(u-45)*f).slice(0,3)
 }
 for(let i=0;i<n;i++)for(let k=0;k<3;k++){
  const j=(i+1)%n,a=back(i,k),b=back(j,k),c=back(j,k+1),d=back(i,k+1);
  m.tri(a,b,c,pigment[(Math.floor(i/2)+k)%6]);if(k<2)m.tri(a,c,d,pigment[(Math.floor(i/2)+k+1)%6])
 }
 // Nine hollow-glass flame tails grow out of one nape. Each tapers through
 // elliptical sections, so the fan has a distinct silhouette from either side.
 const fur=[];m.material=30;
 for(let tail=0;tail<9;tail++){
  const fan=(tail-4)/4,arc=fan*1.47,side=Math.sin(arc),rise=Math.cos(arc);
  const length=63+12*Math.cos(tail*1.95),curl=tail%2?1:-1;
  // A smooth S-shaped centreline and an offset flame tip break up the fan.
  const path=t=>{
   const bend=(24+8*Math.abs(fan))*Math.sin(t*Math.PI*1.84-.33+tail*.13)*Math.sin(t*Math.PI)+17*t*t;
   return [8+side*(9+length*t)+rise*bend,-9-24*t+5*curl*Math.sin(t*Math.PI),
    28+rise*(9+length*t)+23*t*t-side*bend+4*curl*t]
  };
  let previous,previousFur;
  for(let k=0;k<=12;k++){
   const t=k/12,[cx,cy,cz]=path(t),ahead=path(t+.005),dx=ahead[0]-cx,dz=ahead[2]-cz,len=Math.hypot(dx,dz);
   const radius=.15+(4*(1-t)+11*Math.sin(Math.PI*t)**.9)*(1-t*t*t);
   const ring=meshCircle(8).map(([a,b])=>pivot(cx+dz/len*a*radius,cy+b*radius*.90,cz-dx/len*a*radius));
   const coat=meshCircle(8).map(([a,b])=>[
    ...pivot(cx+dz/len*a*(radius+.24),cy+b*(radius+.24)*.90,cz-dx/len*a*(radius+.24)),
    .675+.169*t+.049*a+.011*curl,.718-.49*t+.022*b
   ]);
   if(previous)for(let j=0;j<8;j++){
    const palette=k>10?["#d38bbb","#f3aeda","#ffe1f2"]:k>6?["#af5799","#dc8cbb","#f9b3db"]:["#903f83","#c86fa8","#e796c7"];
    m.quad(previous[j],previous[(j+1)%8],ring[(j+1)%8],ring[j],palette[j===2||j===3?2:j<5?1:0])
    if(j<4&&k<12)fur.push(previousFur[j],previousFur[j+1],coat[j+1],previousFur[j],coat[j+1],coat[j]);
   }
   previous=ring;previousFur=coat
  }
 }
 m.panels.push({name:"foxLight",surface:fur,part:30});
 m.material=oldMaterial
}

// Reuse the jade and gilt scales from the original illustration. A tapered
// volume continues the painted neck down and around into the tail.
function dragonSurface(p){
 const vertices=[],c=Math.cos(p.yaw),s=Math.sin(p.yaw);
 function at(u,v,depth,tu=u,tv=v){
  return [p.x+(u-.5)*p.w*c-depth*s,p.y+((u-.5)*p.w*s+depth*c)*.61,p.z+(1-v)*p.h,tu,tv]
 }
 function skin(u,v){return at(u,v,12*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)+7*Math.sin(u*5))}
 function quad(a,b,c,d){vertices.push(a,b,c,a,c,d)}
 for(let i=0;i<36;i++)for(let j=0;j<12;j++){
  const u=i/36,w=(i+1)/36,v=j/12,h=(j+1)/12;
  if(w<=.334&&v>=2/3)continue;
  quad(skin(u,h),skin(w,h),skin(w,v),skin(u,v))
 }
 // The tail grows from the painted cross-section of the neck. Sample its
 // actual scale pattern across the new volume, down to the pale belly edge.
 const neck=[
  [.96,.55,-8,2],[.81,.45,-12,13],[.66,.34,-14,18],[.48,.24,-15,20],
  [.34,.25,-15,21],[.21,.34,-14,20],[.145,.49,-12,17],[.143,.64,-11,14]
 ];
 let previous;
 for(let i=0;i<neck.length;i++){
  const [u,v,dep,r]=neck[i],ring=meshCircle(10).map(([sn,cs])=>at(u,v+sn*r/p.h,dep+cs*r,.41+.03*sn,.19+.025*cs));
  if(previous)for(let j=0;j<10;j++)quad(previous[j],previous[(j+1)%10],ring[(j+1)%10],ring[j]);
  previous=ring
 }
 const keys=[[.145,.59,0,.143],[.145,.67,3,.136],[.166,.80,8,.114],
  [.145,.936,10,.09],[.038,1.009,4,.071],[-.112,1.012,-6,.052],
  [-.257,.954,-13,.038],[-.382,.855,-15,.025],[-.493,.822,-10,.014],[-.60,.85,-4,.002]];
 function center(t){
  const pos=Math.min(keys.length-1,Math.max(0,t)*(keys.length-1)),i=Math.floor(pos),f=pos-i;
  const p=k=>keys[Math.max(0,Math.min(keys.length-1,i+k))];
  return p(0).map((b,j)=>{const a=p(-1)[j],c=p(1)[j],d=p(2)[j];return b+.5*f*((c-a)+f*(2*a-5*b+4*c-d+f*(3*b-a-3*c+d)))})
 }
 function ribbon(t,lateral,depth,tu,tv){
  const [x,y,z,r]=center(t),a=center(Math.max(0,t-.002)),b=center(Math.min(1,t+.002));
  const dx=(b[0]-a[0])*p.w,dy=(b[1]-a[1])*p.h,l=Math.hypot(dx,dy)||1;
  return at(x+dy/l*r*lateral,y-dx/l*r*p.w/p.h*lateral,z+depth,tu,tv)
 }
 previous=null;
 for(let i=0;i<=60;i++){
  const t=i/60,r=center(t)[3],ring=meshCircle(18).map(([side,round])=>{
   const u=.148+.112*side,v=.59+.047*Math.sin(t*33)+.013*round;
   return ribbon(t,side,(round-1)*r*p.w*.28+7,u,v)
  });
  if(previous)for(let j=0;j<18;j++)quad(previous[j],previous[(j+1)%18],ring[(j+1)%18],ring[j]);
  previous=ring
 }
 for(let i=0;i<12;i++){
  const t=.13+i*.064,base=ribbon(t,-.83,4,.399,.27),end=ribbon(t+.061,-.72,4,.43,.20);
  const peak=ribbon(t+.052,-1.46,3,.40,.25);
  vertices.push(base,end,peak);
  vertices.push(base,peak,ribbon(t+.035,-1.01,6,.384,.299))
 }
 for(const side of [-1,1]){
  let last;
  for(let j=0;j<=16;j++){
   const t=j/16,u=.79+t*.21,offset=Math.sin(Math.PI*t)*.025*side;
   const outer=ribbon(u,side,4,.39,.295);outer[2]+=offset*p.h;
   const inner=ribbon(u,side*.55,4,.435,.202);
   if(last)quad(last[0],last[1],inner,outer);last=[outer,inner]
  }
 }
 // A pair of long gold barbels emerges from either side of the muzzle.
 for(const side of [-1,1]){
  let last;
  for(let j=0;j<=28;j++){
   const t=j/28,r=(1-t*.86)*1.45;
   const u=.944+.232*t+.035*Math.sin(2.3*Math.PI*t)*t;
   const v=.552+side*.018+.07*Math.sin(t*1.83*Math.PI)-.043*t;
   const depth=5+side*(8+19*t),tube=meshCircle(6).map(([a,b])=>at(u,v+a*r/p.h,depth+b*r,.372+.002*b,.306+.002*a));
   if(last)for(let k=0;k<6;k++)quad(last[k],last[(k+1)%6],tube[(k+1)%6],tube[k]);
   last=tube
  }
 }
 return vertices
}
