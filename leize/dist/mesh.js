"use strict";
// Map plans and meshes share survey coordinates. Actors, camera distance and
// interaction overlays use physical units, with 64 units per adult character.
const surveyScale=1.32;
// Positions follow the survey grid. Mesh dimensions are specified at their physical foot contacts.
const meshColors=new Map(), circleSteps=new Map();
function meshColor(value){
 if(Array.isArray(value))return value;
 if(meshColors.has(value))return meshColors.get(value);
 let s=String(value||"#888888").replace("#","");if(s.length===3)s=[...s].map(c=>c+c).join("");
 const n=parseInt(s,16),rgb=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];meshColors.set(value,rgb);return rgb
}
function meshCircle(n){
 n=Math.max(3,Math.round(n));if(!circleSteps.has(n))circleSteps.set(n,Array.from({length:n},(_,i)=>[Math.cos(i*2*Math.PI/n),Math.sin(i*2*Math.PI/n)]));return circleSteps.get(n)
}
class SolidMesh{
 constructor(){this.data=new Float32Array(10000);this.length=0;this.material=0;this.panels=[];this.lights=[]}
 reserve(n){if(this.length+n<=this.data.length)return;const b=new Float32Array(Math.max(this.length+n,this.data.length*2));b.set(this.data);this.data=b}
 tri(a,b,c,color){
  const u=b[0]-a[0],v=(b[1]-a[1])/.61,w=b[2]-a[2],x=c[0]-a[0],y=(c[1]-a[1])/.61,z=c[2]-a[2];
  const nx=v*z-w*y,ny=w*x-u*z,nz=u*y-v*x,l=Math.hypot(nx,ny,nz);if(l<.000001)return;
  const col=meshColor(color),kind=this.material||8+paintMaterialIndex(col);this.reserve(30);let i=this.length;const buf=this.data;
  for(const p of [a,b,c]){buf[i++]=p[0];buf[i++]=p[1];buf[i++]=p[2];buf[i++]=nx/l;buf[i++]=ny/l;buf[i++]=nz/l;buf[i++]=col[0];buf[i++]=col[1];buf[i++]=col[2];buf[i++]=kind}this.length=i
 }
 quad(a,b,c,d,color){this.tri(a,b,c,color);this.tri(a,c,d,color)}
 group(x,y,z,r,h,draw){draw()}
 paintedQuad(name,points,uv){
  this.panels.push({name,surface:[0,1,2,0,2,3].map(i=>[...points[i],...uv[i]])})
 }
 panel(name,x,y,z,w,h,yaw=0){this.panels.push({name,x,y,z,w,h,yaw})}
 box(x,y,z,w,d,h,color,yaw=0){
  const c=Math.cos(yaw),s=Math.sin(yaw),base=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>[x+c*a-s*b/.61,y+s*a*.61+c*b,z]);
  if(this.foundation&&z>=-.1&&z<1&&w>32&&d>15){this.extrude(base.map(p=>[p[0],p[1],-47]),47+z,"#4b5b65")}
  this.extrude(base,h,color)
 }
 extrude(bottom,h,color,top=bottom.map(([x,y,z])=>[x,y,z+h])){
  const n=bottom.length;for(let i=1;i<n-1;i++){this.tri(bottom[0],bottom[i+1],bottom[i],color);this.tri(top[0],top[i],top[i+1],color)}
  for(let i=0;i<n;i++){let j=(i+1)%n;this.quad(bottom[i],bottom[j],top[j],top[i],color)}
 }
 cyl(x,y,z,rx,ry,h,color,sides=12,topRatio=1){
  if(this.foundation&&h>5&&rx>4&&rx<28&&z>1){const rgb=meshColor(color);if(Math.max(...rgb)>.85&&Math.max(...rgb)-Math.min(...rgb)>.23)this.lights.push([x,y/.61,z+h*.5,...rgb])}
  const circle=meshCircle(sides),base=circle.map(([a,b])=>[x+a*rx,y+b*ry,z]),top=circle.map(([a,b])=>[x+a*rx*topRatio,y+b*ry*topRatio,z+h]);this.extrude(base,h,color,top)
 }
 ball(x,y,z,rx,ry,rz,color,sides=10){
  const circle=meshCircle(sides),levels=Math.max(3,Math.round(sides/2));let prev;
  for(let j=0;j<=levels;j++){const angle=Math.PI*(j/levels-.5),wide=Math.cos(angle);const next=circle.map(([a,b])=>[x+rx*wide*a,y+ry*wide*b,z+rz*Math.sin(angle)]);
   if(prev)for(let i=0;i<circle.length;i++){const k=(i+1)%circle.length;this.quad(prev[i],prev[k],next[k],next[i],color)}prev=next}
 }
 beam(a,b,r,col,sides=6){
  const dx=b[0]-a[0],dy=(b[1]-a[1])/.61,dz=b[2]-a[2],len=Math.hypot(dx,dy,dz);if(!len)return;
  const h=Math.hypot(dx,dy),u=h>1e-5?[-dy/h,dx/h,0]:[1,0,0],v=[-dz*u[1]/len,dz*u[0]/len,(dx*u[1]-dy*u[0])/len];
  const offsets=meshCircle(sides).map(([c,s])=>[r*(u[0]*c+v[0]*s),r*(u[1]*c+v[1]*s)*.61,r*v[2]*s]);
  const at=p=>offsets.map(q=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]]);this.extrude(at(a),0,col,at(b))
 }
 span(){return this.data.subarray(0,this.length)}
}

 function earTriangles(poly){
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const n=poly.length;if(n<3)return [];
  const ids=Array.from({length:n},(_,i)=>i);
  if(poly.reduce((v,p,i)=>v+p[0]*poly[(i+1)%n][1]-p[1]*poly[(i+1)%n][0],0)<0)ids.reverse();
  const result=[];
  while(ids.length>2){
   let ear=false;
   for(let i=0;i<ids.length;i++){
    const a=ids[(i+ids.length-1)%ids.length],b=ids[i],c=ids[(i+1)%ids.length];
    const bend=cross(poly[a],poly[b],poly[c]);
    if(Math.abs(bend)<.0001){ids.splice(i,1);ear=true;break}
    if(bend<0||ids.some(j=>j!==a&&j!==b&&j!==c&&cross(poly[a],poly[b],poly[j])>0&&cross(poly[b],poly[c],poly[j])>0&&cross(poly[c],poly[a],poly[j])>0))continue;
    result.push([a,b,c]);ids.splice(i,1);ear=true;break
   }
   if(!ear)break
  }
  return result
 }

