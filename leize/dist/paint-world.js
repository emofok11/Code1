"use strict";
const panelNames=["shop","bureau","gateTrim","banner","bannerGold","lantern","canopy","branch","foxSign","furnace","herbCabinet","stoneShrine","trunk","woodChest","lanternStand","drake","stoneHerb","rail","portal","redwall","bullPlate","mossRock","caveFern","maple"];
const plazaPanelNames=["bureauSide","foxFacade","railFace","terraceWindows"];
const conceptPanelNames=["hallBureau","cornerShop","sealGate","sealTower","redMaple","lampPaper","hangingSilk","smallRocks","eastTower","westTower","goldSpire","nightCliff","foxLight","jadeDragon","goldPalace","waterCliff"];
const paintedFloors=["street","southWard","eastWard","market","bureau","station","tea","den","court","garden","works","forest"];
const worldImages={details:picture("surface-atlas.png"),panels:picture("paint-panels.webp"),plaza:picture("yun-paint.webp"),concept:picture("concept-parts.webp"),harbor:picture("yun-harbor.webp"),floors:picture("paint-floors.webp"),sky:picture("paint-horizons.webp"),teaPaint:cityArt.tea,eastPaint:cityArt.eastWard,gardenPaint:roomArt.garden,gardenFloor:roomArt.garden,teaFloor:cityArt.tea,stationPaint:cityArt.station,bureauPaint:cityArt.bureau,stationSigns:stationSigns()};
function paintMaterialIndex(rgb){
 const [r,g,b]=rgb,max=Math.max(r,g,b);
 if(b>r*1.05&&g>r*1.16&&max<.64)return 1;
 if(g>r*1.1&&g>b*1.07||r>b*1.09&&b>g*1.23&&r>.58)return 6;
 if(r>g*1.16&&g>b*1.06&&r<.70)return 2;
 if(max>.8&&r>g*1.08&&g>b*1.12)return 11;
 if(max>.79&&(b>r*1.08||g>r*1.1))return 10;
 if(r>g*1.18&&r>b*1.18)return 14;
 if(max<.40&&b>r)return 4;
 if(Math.min(r,g,b)>.59)return 3;
 return 7
}
function createPaintStage(gl,makeProgram){
 const positions=`attribute vec3 position;attribute vec2 uv;uniform vec3 pivot;uniform vec4 orbit,lens;uniform float shadowPass,shadowBase,flightTime;uniform vec4 flight;
 uniform vec3 foxBase;uniform float part;uniform vec4 railPose;
 varying vec2 st;varying float eyeDepth,alt,railClip;
 ${foxMotionGLSL}
 void main(){st=uv;vec3 pt=vec3(position.x,position.y/.61,position.z);// flight.w is the head-to-tail span. A travelling wave bends the neck
 // while the skull and both horns bank together about the throat.
 railClip=-1.;
 if(part>30.5){pt.x+=railPose.x;railClip=pt.x-railPose.z;}
 else if(part>23.5){pt=animateFox(pt,foxBase,flightTime,step(29.,part));}
 if(flight.w>0.){
  float u=(pt.x-flight.x)/flight.w+.5, t=flightTime;
  float bend=1.-smoothstep(.47,.79,u),lag=(.78-u)*5.;
  vec2 local=pt.xz-vec2(flight.x+.27*flight.w,flight.z);
  float nod=.07*sin(t*.91),sn=sin(nod),cs=cos(nod);
  pt.xz+=smoothstep(.46,.77,u)*(mat2(cs,sn,-sn,cs)*local-local);
  pt.x+=45.*sin(t*.38)+bend*7.*sin(t*1.35-lag);
  pt.y+=25.*sin(t*.47+.4)+bend*19.*sin(t*1.35-lag+.6);
  pt.z+=10.*sin(t*.76)+bend*16.*sin(t*1.35-lag);
  pt.z+=smoothstep(.96,1.18,u)*7.*sin(t*2.2-19.*u);
 }
 alt=pt.z;
 if(shadowPass>.5){pt.xy+=max(0.,pt.z-shadowBase)*vec2(.503,.718);pt.z=shadowBase+.70;}
 vec3 d=(pt-pivot)*${surveyScale};float x=dot(d.xy,vec2(orbit.x,-orbit.y)),y=dot(d.xy,orbit.yx);
 eyeDepth=lens.z-dot(vec2(y,d.z),orbit.wz);gl_Position=vec4(x*lens.x,-(y*orbit.z-d.z*orbit.w)*lens.y,eyeDepth*1.001104-16.009,eyeDepth);}
 `;
 const material=`precision highp float;uniform sampler2D art;uniform vec4 flight;uniform vec3 haze,actorScreen;uniform vec4 veil;uniform float shadowPass,opacity,people;
 uniform float part,flightTime;
 varying vec2 st;varying float eyeDepth,alt,railClip;
 // Sample an adjacent strip of the same paving beneath modeled lanterns.
 float patchMask(vec2 p,vec4 rect){
  vec2 e=smoothstep(rect.xy-vec2(3.),rect.xy+vec2(1.),p)*(1.-smoothstep(rect.zw-vec2(1.),rect.zw+vec2(3.),p));
  return e.x*e.y;
 }
 void main(){if(railClip>0.)discard;vec4 c=texture2D(art,st);if(c.a<.25)discard;
 if(people>5.5){
  vec2 size=vec2(880.,495.),p=st*size;
  vec4 l=people<6.5?vec4(247.,380.,292.,447.):vec4(249.,354.,307.,432.);
  vec4 r=people<6.5?vec4(472.,379.,517.,447.):vec4(440.,354.,492.,433.);
  if(people>7.5){l=vec4(252.,364.,321.,448.);r=vec4(558.,364.,625.,448.);}
  c=mix(c,texture2D(art,st+vec2(61./880.,0.)),patchMask(p,l));
  c=mix(c,texture2D(art,st-vec2(66./880.,0.)),patchMask(p,r));
 }else if(people>4.5){
  float edge=smoothstep(.02,.095,(st.x-350./900.)*4.5)*smoothstep(.02,.095,(548./900.-st.x)*4.5)*smoothstep(.025,.18,(138./506.-st.y)*4.1);
  float light=smoothstep(.24,.70,min(c.g,c.b)-c.r)*smoothstep(.38,.86,c.g)*edge;
  if(light<.13)discard;c.rgb=mix(vec3(.06,.56,.72),vec3(.65,1.,.97),light);c.a=light*.86;
 }else if(people>3.5){
  float gold=smoothstep(.47,.85,c.r)*smoothstep(.075,.25,c.r-c.b)*smoothstep(.25,.59,c.g);
  if(gold<.12)discard;c.rgb=mix(vec3(.83,.42,.13),vec3(1.,.89,.57),gold);c.a=gold;
 }else if(people>2.5){float l=dot(c.rgb,vec3(.38,.50,.12));c.rgb=mix(vec3(.074,.16,.26),vec3(.71,.87,.91),l);}
 if(flight.w>0.){
  vec2 bodyUV=(st-vec2(.25,.75))*4.;
  if(bodyUV.x<.235&&bodyUV.y>.63&&min(c.g,c.b)-c.r<.07)discard;
 }
 if(part>23.5&&part<30.5){
  float ink=smoothstep(.23,.68,c.r-c.g*.65);
  c.rgb+=ink*(.055+.06*sin(alt*.12-flightTime*2.8))*vec3(1.,.38,.81);
 }
 if(shadowPass>.5){gl_FragColor=vec4(.04,.065,.14,.33*c.a);return;}
 if(veil.w<.5&&people<.5&&alt>6.&&eyeDepth<actorScreen.z-19.){float r=length((gl_FragCoord.xy-actorScreen.xy)/veil.xy);if(r<1.&&fract(sin(dot(floor(gl_FragCoord.xy/2.),vec2(16.77,41.23)))*4209.)>smoothstep(.53,1.,r))discard;}
 float fog=smoothstep(veil.z+220.,veil.z+2800.,eyeDepth)*.72;
 if(people>1.5)fog*=.35;
 c.rgb=mix(c.rgb*vec3(.99,.985,1.015),haze,fog);gl_FragColor=vec4(c.rgb,c.a*opacity);}
 `;
 const pr=makeProgram(positions,material,["position","uv"],["pivot","orbit","lens","shadowPass","shadowBase","flight","flightTime","railPose","part","foxBase","art","actorScreen","veil","haze","opacity","people"]);
 const actorBuf=gl.createBuffer(),texCache=new Map(),maxTexture=gl.getParameter(gl.MAX_TEXTURE_SIZE);
 let seq=0,uploadFailed=false;
 function imageTexture(img,linear=true){
  if(img instanceof HTMLImageElement)img=displayPicture(img);
  if(img instanceof HTMLImageElement&&(!img.complete||!img.naturalWidth))return null;
  const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;if(!w||!h)return null;
  let entry=texCache.get(img);if(entry){entry.used=seq;return entry.texture}
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  let source=img;
  if(Math.max(w,h)>maxTexture){
   const scale=maxTexture/Math.max(w,h);source=document.createElement("canvas");
   source.width=Math.max(1,Math.round(w*scale));source.height=Math.max(1,Math.round(h*scale));
   source.getContext("2d").drawImage(img,0,0,source.width,source.height)
  }
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
  if(gl.getError()!==gl.NO_ERROR){gl.deleteTexture(t);uploadFailed=true;return null}
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
  for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,linear?gl.LINEAR:gl.NEAREST);
  texCache.set(img,{texture:t,used:seq});return t
 }
 function quad(arr,pts,u0,v0,u1,v1){for(const [i,u,v] of [[0,u0,v1],[1,u1,v1],[2,u1,v0],[0,u0,v1],[2,u1,v0],[3,u0,v0]])arr.push(...pts[i],u,v)}
 function face(x,y,z,width,height,angle,footX=.5,footY=1){
  const c=Math.cos(angle),s=Math.sin(angle),at=(u,v)=>[x+(u-footX)*width*c,y+(u-footX)*width*s*.61,z+(footY-v)*height];
  return [at(0,1),at(1,1),at(1,0),at(0,0)]
 }
 function panels(list){
  const vertices=[],ranges=[];let faces=0;
  for(const p of list)if(p.name==='harborArc'){quad(vertices,p.points,p.start,0,p.end,1);faces++}
  if(vertices.length)ranges.push({image:worldImages.harbor,first:0,count:vertices.length/5,harbor:true});
  for(const [names,rows,image,tile] of [[panelNames,6,worldImages.panels,256],[plazaPanelNames,1,worldImages.plaza,256],[conceptPanelNames,4,worldImages.concept,512]]){
   const first=vertices.length/5,marginY=2/(tile*rows),marginX=2/(tile*4);
   for(const p of list){
    const i=names.indexOf(p.name);if(i<0||p.name==="jadeDragon"||p.name==="foxLight")continue;
    const u=(i%4)/4,v=Math.floor(i/4)/rows;
    faces+=p.surface?p.surface.length/3:1;
    if(p.surface){
     for(const [x,y,z,s,t] of p.surface)vertices.push(x,y,z,u+marginX+s*(.25-2*marginX),v+marginY+t*(1/rows-2*marginY))
    }else quad(vertices,face(p.x,p.y,p.z,p.w,p.h,p.yaw),u+marginX,v+marginY,u+.25-marginX,v+1/rows-marginY)
   }
   const count=vertices.length/5-first;if(count)ranges.push({image,first,count})
  }
  for(const p of list.filter(p=>p.name==="foxLight")){
   const first=vertices.length/5;
   for(const [x,y,z,u,v] of p.surface)vertices.push(x,y,z,(2+508*u)/2048,.75+(2+508*v)/2048);
   ranges.push({first,count:p.surface.length,image:worldImages.concept,part:p.part});faces+=p.surface.length/3
  }
  for(const name of ["cottageArt","wardDesign","coastDesign","valleyMaterials","villageFacades","valleyVista","valleyLife","valleyStudy","valleyFoliage","riverPaint","teaPaint","eastPaint","gardenPaint","gardenFloor","teaFloor","stationPaint","stationGlass","stationDragon","stationSigns","railLivery","railCab","bureauPaint","bureauSpirit"]){
   let batch;
   for(const p of list)if(p.name===name){
    if(!batch||batch.section!==p.section){
     batch={section:p.section,first:vertices.length/5,count:0,image:worldImages[name]||(name==="railCab"?worldImages.plaza:name.startsWith("bureau")?worldImages.bureauPaint:worldImages.stationPaint),part:name==="railLivery"||name==="railCab"?31:0,effect:name==="teaFloor"?8:name==="gardenFloor"?7:name==="bureauSpirit"?5:name==="stationDragon"?4:name==="stationGlass"?3:0};ranges.push(batch)
    }
    for(const point of p.surface)vertices.push(...point);
    batch.count+=p.surface.length;faces+=p.surface.length/3
   }
  }
  for(const p of list.filter(p=>p.name==="jadeDragon")){
   const first=vertices.length/5,i=conceptPanelNames.indexOf(p.name),u=(i%4)/4,v=Math.floor(i/4)/4;
   const surface=dragonSurface(p);faces+=surface.length/3;
   for(const [x,y,z,s,t] of surface)vertices.push(x,y,z,u+(2+508*s)/2048,v+(2+508*t)/2048);
   ranges.push({first,count:vertices.length/5-first,image:worldImages.concept,flight:[p.x,0,p.z+p.h*.48,p.w]})
  }
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);return {buffer,ranges,faces}
 }
 function paint(s,actors,time,a,haze,eye,ratio,rail,bore,foxBase,origin,horizon){
  seq++;gl.activeTexture(gl.TEXTURE0);gl.useProgram(pr.p);
  for(let i=0;i<4;i++)gl.disableVertexAttribArray(i);
  gl.uniform4f(pr.orbit,a.c,a.s,a.sp,a.cp);gl.uniform4f(pr.lens,2*a.f/a.w,2*a.f/a.h,a.dist,0);gl.uniform3f(pr.pivot,a.x+origin[0],(a.y+origin[1])/.61,a.z);
  gl.uniform3fv(pr.haze,haze);gl.uniform3f(pr.actorScreen,eye[0]*ratio,(a.h-eye[1])*ratio,eye[2]);
  gl.uniform4f(pr.veil,64*ratio*a.scale,78*ratio*a.scale,a.dist,a.scene==="station"?1:0);gl.uniform1i(pr.art,0);
  function bind(b){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(pr.position);gl.vertexAttribPointer(pr.position,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(pr.uv);gl.vertexAttribPointer(pr.uv,2,gl.FLOAT,false,20,12)}
  gl.uniform1f(pr.shadowPass,0);gl.uniform1f(pr.people,0);gl.uniform1f(pr.opacity,1);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  bind(s.panels.buffer);gl.uniform1f(pr.flightTime,time);gl.uniform3fv(pr.foxBase,foxBase);gl.uniform4f(pr.railPose,rail.offset,rail.doors,bore,0);
  for(const range of s.panels.ranges){
   if(s.hidden?.has(range.section)||(range.harbor&&horizon>=1))continue;
   gl.uniform1f(pr.opacity,range.harbor?1-horizon:1);
   const sheet=imageTexture(range.image);if(!sheet)continue;
   gl.uniform1f(pr.part,range.part||0);gl.uniform4f(pr.flight,...(range.flight||[0,0,0,0]));gl.uniform1f(pr.people,range.effect||(range.harbor?2:0));gl.bindTexture(gl.TEXTURE_2D,sheet);gl.drawArrays(gl.TRIANGLES,range.first,range.count)
  }
  gl.uniform1f(pr.opacity,1);gl.uniform4f(pr.flight,0,0,0,0);gl.uniform1f(pr.part,0);
  gl.uniform3f(pr.pivot,a.x,a.y/.61,a.z);
  const arr=[],draws=[];
  for(const act of actors){const sprite=worldSprite(act,time);if(!sprite)continue;
   const {image,src,foot,width,height,flip,opacity}=sprite,tex=imageTexture(image,false);if(!tex)continue;
   const [x,y,w,h]=src,iw=image.naturalWidth||image.width,ih=image.naturalHeight||image.height,u0=(x+.5)/iw,v0=(y+.5)/ih,u1=(x+w-.5)/iw,v1=(y+h-.5)/ih;
   const ground=floorHeight(a.scene,act.x,act.y);
   const pts=face(act.x,act.y,ground+((act.air||0)+1)/surveyScale,width/surveyScale,height/surveyScale,-Math.atan2(a.s,a.c),flip?1-foot[0]/w:foot[0]/w,foot[1]/h);
   draws.push({tex,ground,alpha:opacity??1,first:arr.length/5,d:(act.x-a.x)*a.s+(act.y-a.y)/.61*a.c});quad(arr,pts,flip?u1:u0,v0,flip?u0:u1,v1)
  }
  bind(actorBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);draws.sort((x,y)=>x.d-y.d);
  function units(){for(const d of draws){gl.bindTexture(gl.TEXTURE_2D,d.tex);gl.uniform1f(pr.shadowBase,d.ground);gl.uniform1f(pr.opacity,d.alpha);gl.drawArrays(gl.TRIANGLES,d.first,6)}}
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.STENCIL_TEST);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.stencilFunc(gl.EQUAL,0,255);gl.depthMask(false);gl.uniform1f(pr.shadowPass,1);units();
  // Only the painted silhouette writes lens depth. Shadows leave the receiving surface's depth intact.
  gl.disable(gl.STENCIL_TEST);gl.depthMask(true);gl.uniform1f(pr.shadowPass,0);gl.uniform1f(pr.people,1);units();
  gl.depthMask(true);gl.disable(gl.BLEND);
  if(texCache.size>120){for(const [k,v] of texCache)if(v.used<seq-45&&!Object.values(worldImages).includes(k)){gl.deleteTexture(v.texture);texCache.delete(k)}}
 }
 return {panels,paint,imageTexture,uploadFailed:()=>uploadFailed}
}
