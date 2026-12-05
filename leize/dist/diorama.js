"use strict";
// Z-up perspective camera; the survey grid stores north/south distances at 0.61 map units per metre.
const diorama=(()=>{
 const grid=.61,near=8,far=14500,shadowSize=1024;
 let lighting,painter,neutral,gl,canvas,status,main,depth,sky,framebuffer,shadowTex,dynamic,skyBuffer,ready=false,shot;
 const initialOrbit={yaw:-.045,pitch:.40,zoom:1},worldOrbit={...initialOrbit},platformOrbit={...initialOrbit};
 let controls=worldOrbit,activeScene="",lastStatic=null,lastMotion=null,drawTime=-1,paintKey="";
 const cache=new Map(),motion=new SolidMesh();
 const vertex=`
 attribute vec3 position,normal,albedo;attribute float material;
 uniform vec3 pivot,foxBase;uniform vec4 orbit,railPose;uniform vec4 lens;uniform float shadowPass,motionTime;
 varying float railClip;
 ${foxMotionGLSL}
 varying vec3 point,n,col;varying float kind,eyeDepth;
 void main(){
  point=vec3(position.x,position.y/.61,position.z);n=normal;col=albedo;kind=material;
  railClip=-1.;
  if(material>30.5&&material<33.5){
   point.x+=railPose.x+(material>32.5?1.:material>31.5?-1.:0.)*20.5*railPose.y;
   railClip=point.x-railPose.z;kind=25.;
  }else if(abs(material-24.)<.01||abs(material-30.)<.01){
   point=animateFox(point,foxBase,motionTime,step(29.,material));kind=24.;
  }
  if(shadowPass>.5){point.xy+=max(0.,point.z)*vec2(.503,.718);point.z=.65;}
  vec3 p=(point-pivot)*${surveyScale};
  float lateral=dot(p.xy,vec2(orbit.x,-orbit.y)),ahead=dot(p.xy,orbit.yx);
  float down=orbit.z*ahead-orbit.w*p.z;
  eyeDepth=lens.z-(orbit.w*ahead+orbit.z*p.z);
  gl_Position=vec4(lateral*lens.x,-down*lens.y,eyeDepth*1.001104-16.009,eyeDepth);
 }`;
 const sunSpace=`
 vec3 lightCoord(vec3 p){
  vec3 d=p-vec3(800.,738.,80.);
  return vec3(dot(d,vec3(.819,-.574,0.))/2150.,dot(d,vec3(.432,.616,.659))/2150.,-dot(d,vec3(-.378,-.540,.752))/4300.);
 }`;
 const depthVert=`attribute vec3 position;attribute float material;`+sunSpace+`
 void main(){gl_Position=material>29.5||abs(material-24.)<.01?vec4(2.,2.,2.,1.):vec4(lightCoord(vec3(position.x,position.y/.61,position.z)),1.);}`;
 const depthFrag=`precision highp float;void main(){float d=gl_FragCoord.z;gl_FragColor=vec4(floor(d*255.)/255.,fract(d*255.),0.,1.);}`;
 const frag=`precision highp float;
 varying vec3 point,n,col;varying float kind,eyeDepth,railClip;
 uniform float shadowPass;uniform vec4 veil;uniform vec3 actorScreen,haze;uniform float tick,dynamicPass;uniform sampler2D sunMap,details,floors;
 uniform float floorId,havePaint;uniform vec3 pivot;uniform vec4 orbit,lens;uniform sampler2D cityInk,wardStone;uniform float haveWard;uniform vec3 lampPos[6],lampColor[6];uniform int lampCount;
 `+sunSpace+`
 float noise(vec2 p){return fract(sin(dot(mod(p,256.),vec2(12.9898,78.233)))*43758.5453);}
 // Intersect the reflected viewing ray with an actual painted elevation across the canal.
 vec4 reflectedFace(vec3 ray,vec3 base,vec2 size,float index,vec2 ripple){
  if(abs(ray.y)<.001)return vec4(0.);
  float d=(base.y/.61-point.y)/ray.y;if(d<0.)return vec4(0.);
  vec3 hit=point+ray*d;
  vec2 uv=vec2(.5+(hit.x-base.x)/size.x,1.-(hit.z-base.z)/size.y)+ripple;
  if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return vec4(0.);
  vec2 cell=vec2(mod(index,4.),floor(index/4.));
  return texture2D(cityInk,(cell+.005+.99*uv)*.25);
 }
 float silt(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(noise(i),noise(i+vec2(1.,0.)),u.x),mix(noise(i+vec2(0.,1.)),noise(i+1.),u.x),u.y);}
 float shadow(vec2 p,float z){vec2 v=texture2D(sunMap,p).rg;return step(v.r+v.g/255.+.0008,z);}
 void main(){
  if(railClip>0.)discard;
  if(shadowPass>.5){gl_FragColor=vec4(.095,.11,.19,.36);return;}
  vec3 norm=normalize(gl_FrontFacing?-n:n);
  vec3 paint=col;vec2 p=point.xy;
  if(kind>.5&&kind<4.5){
   vec2 size=kind<1.5?vec2(62.,39.):vec2(41.,77.);
   vec2 tile=p/size;tile.x+=mod(floor(tile.y),2.)*.5;
   vec2 gap=min(fract(tile),1.-fract(tile))*size;
   float grit=noise(floor(p/3.))*.035;
   if(kind<2.5){float mortar=smoothstep(.45,1.7,min(gap.x,gap.y));paint*=mix(.72,1.,mortar)*(.91+.16*noise(floor(tile))+grit);}
   else {paint*=.93+.11*noise(floor(p/17.))+.05*noise(floor(p/55.))+grit;}
  }
  if(havePaint>.5&&kind<23.5){
   vec3 an=abs(norm);vec2 coords=an.z>.62?point.xy:an.x>an.y?vec2(point.y,-point.z):vec2(point.x,-point.z);
   float tileId=kind>7.5?kind-8.:kind<1.5?0.:kind<2.5?2.:kind<4.5?8.:9.;
   vec2 tileUV=fract(coords/(tileId==1.?53.:tileId==6.?28.:72.));
   vec2 atlas=(vec2(mod(tileId,4.),floor(tileId*.25))+.007+.986*tileUV)*.25;
   vec3 pigment=texture2D(details,atlas).rgb;
   float grain=dot(pigment,vec3(.28,.54,.18));paint*=clamp(.38+grain*1.25,.55,1.50);
   paint+=.16*(pigment-grain);
   if(floorId==7.&&tileId==7.&&point.z>4.)paint=mix(paint,pigment*vec3(.79,.86,.85),.65);
   if(kind>.5&&kind<4.5&&floorId>=0.){
    vec2 fuv=(vec2(mod(floorId,4.),floor(floorId*.25))+.006+.988*fract(point.xy/vec2(226.,193.)))/vec2(4.,3.);
    vec3 floorPaint=texture2D(floors,fuv).rgb;
    paint=mix(paint,floorPaint*vec3(.93,.94,1.0),.85);
    if(floorId==0.){
     float flag=noise(floor((point.xy+vec2(6.,2.))/vec2(62.,39.)));
     float pools=smoothstep(.20,.90,.5+.32*sin(p.x*.017)+.24*sin(p.y*.019+sin(p.x*.021)));
     paint*=vec3(.81,.80,.81)*(.92+.13*flag);
     float glint=.5+.5*sin(p.y*.19+sin(p.x*.026)*2.5);
     paint+=pools*(.13+.16*glint)*mix(vec3(.20,.29,.41),vec3(.63,.38,.23),smoothstep(.65,.93,flag));
    }
   }
  }
  vec3 light=vec3(-.378,-.540,.752);
  vec3 uv=lightCoord(point)*.5+.5;
  float occlusion=0.;
  if(max(abs(uv.x-.5),abs(uv.y-.5))<.498&&uv.z>0.&&uv.z<1.){
   vec2 stepUV=vec2(.00068,0.);
   occlusion=(shadow(uv.xy-stepUV,uv.z)+shadow(uv.xy+stepUV,uv.z)+shadow(uv.xy-stepUV.yx,uv.z)+shadow(uv.xy+stepUV.yx,uv.z))*.25;
  }
  float sun=max(0.,dot(norm,light))*(1.-occlusion*.78);
  vec3 shaded=paint*(vec3(.54,.59,.72)+vec3(.62,.50,.35)*sun+max(0.,norm.z)*.12);
  if(abs(kind-90.)<.1){
   vec2 tile=p/vec2(34.,62.);tile.y+=.5*mod(floor(tile.x),2.);
   vec2 grout=min(fract(tile),1.-fract(tile))*vec2(34.,62.);
   float seam=smoothstep(.3,1.4,min(grout.x,grout.y));
   vec3 slate=mix(vec3(.15,.19,.27),vec3(.32,.34,.43),silt(p*.031)*.55+noise(floor(tile))*.45);
   shaded=mix(vec3(.09,.11,.15),slate+vec3(.02,.06,.08)*silt(p*.12),seam)*(.92+.22*sun);
  }
  if(abs(kind-91.)<.1){shaded=col*1.30+vec3(.03,.018,.025);}
  if(kind>4.5&&kind<5.5){
   float wave=sin(p.y*.052+tick*.93+sin(p.x*.015))*sin(p.x*.014+tick*.42);
   shaded=mix(paint,vec3(.29,.67,.72),smoothstep(.85,1.,wave)*.48);
   if(floorId==0.){
    float eddy=sin(p.x*.019+sin(p.y*.009)*2.6+tick*.54);
    float bars=.5+.5*sin(p.y*.26+eddy*2.8+tick*1.7);
    vec3 lantern=vec3(.99,.49,.22)*exp(-abs(p.x-800.+eddy*16.)*.015);
    lantern+=vec3(.86,.22,.65)*exp(-abs(p.x-1190.+eddy*21.)*.012);
    lantern+=vec3(.19,.63,.87)*exp(-abs(p.x-470.+eddy*24.)*.011);
    vec3 eye=pivot+(lens.z/${surveyScale})*vec3(orbit.y*orbit.w,orbit.x*orbit.w,orbit.z);
    vec3 ray=reflect(normalize(point-eye),vec3(0.,0.,1.));
    float broken=noise(floor(p/vec2(18.,3.)));
    vec2 drift=vec2(eddy*.021+(broken-.5)*.025,.015*sin(tick+p.y*.14));
    shaded=mix(vec3(.091,.20,.30),vec3(.19,.36,.44),.45+.17*wave+.17*eddy);
    vec4 refl=reflectedFace(ray,vec3(800.,-66.,110.),vec2(133.,246.),10.,drift);
    vec4 wall=reflectedFace(ray,vec3(800.,164.,7.),vec2(240.,166.),14.,drift);
    refl=mix(refl,wall,wall.a);
    wall=reflectedFace(ray,vec3(371.,405.,7.),vec2(325.,216.),0.,drift);refl=mix(refl,wall,wall.a);
    if(abs(ray.y)>.001){
     float t=(423./.61-point.y)/ray.y;
     vec3 hit=point+t*ray;
     vec2 q=vec2(hit.x-1191.,hit.z);
     float pane=abs(abs(q.x)-72.5);
     if(t>0.&&pane<29.&&q.y>26.&&q.y<58.){
      float bars=step(1.,mod(q.x+160.,15.))*step(1.,mod(q.y,14.));
      refl=vec4(mix(vec3(.31,.17,.21),vec3(.83,.59,.36),bars),.83);
     }
    }
    shaded=mix(shaded,refl.rgb*vec3(.77,.84,.88),refl.a*(.28+.31*bars));
    shaded+=lantern*(.027+.23*pow(bars,5.)*broken)*smoothstep(180.,520.,p.y);
   }
  }else if(kind>5.5&&kind<6.5){
   float streams=.5+.5*sin(p.x*.48+sin(point.z*.043+tick*2.9));
   float pulse=.5+.5*sin(point.z*.13+tick*6.3+sin(p.x*.17));
   shaded=mix(vec3(.27,.56,.70),vec3(.82,.95,.93),streams*(.38+.62*pulse));
   shaded+=vec3(.16,.19,.17)*(1.-smoothstep(-44.,-20.,point.z));
  }else if(kind>6.5&&kind<7.5){
   shaded=mix(vec3(.40,.70,.77),vec3(.79,.90,.87),.5+.5*sin(p.x*.2+p.y*.35+tick*3.));
  }
  if(kind>23.5&&kind<24.5){
   float silk=sin(point.z*.27+point.x*.18+point.y*.24+2.8*sin(point.z*.09))*1.4;
   float fur=smoothstep(.1,.96,silk)*(.4+.6*noise(floor(point.xz*.7)));
   shaded=col*(.80+.18*max(0.,dot(norm,light)))+vec3(.080,.039,.068)*fur;
  }
  if(kind>24.5&&kind<34.){
   vec3 an=abs(norm);vec2 coords=an.z>.6?point.xy:an.x>an.y?vec2(point.y,-point.z):vec2(point.x,-point.z);
   float grain=texture2D(details,(vec2(0.,1.)+fract(coords/93.)*.98+.01)*.25).g;
   shaded=paint*(vec3(.65,.73,.89)+vec3(.27,.25,.19)*sun+.16*grain+.018*sin(point.z*.53));
  }
  if(kind>=34.&&kind<89.5&&(kind<=35.5||haveWard<=.5)){
   vec2 q=abs(norm.z)>.65?point.xy:vec2(abs(norm.x)>abs(norm.y)?point.y:point.x,point.z);
   float wash=.5*silt(q/37.)+.32*silt(q/13.)+.18*silt(q/3.);
   float speck=smoothstep(.80,.98,silt(q/1.6));
   shaded=col*(.77+.33*wash+.055*speck)*(.81+.26*sun);
   if(kind<34.5)shaded+=vec3(.049,.043,.03)*smoothstep(.52,.66,wash);
  }
  if(kind>35.5&&kind<39.5&&haveWard>.5){
   float id=floor(kind-35.5);vec2 cell=vec2(mod(id,2.),floor(id*.5));
   vec2 tile=point.xy/vec2(137.,129.),uv=fract(tile);
   vec3 pigment=texture2D(wardStone,(cell+.005+.990*uv)*.5).rgb;
   shaded=pigment*(.76+.30*sun)*(1.-occlusion*.19);
  }
  if(kind>=39.5&&kind<89.5&&haveWard>.5){
   float id=floor(kind-39.5);
   vec3 an=abs(norm);vec2 plan=an.z>.54?point.xy:vec2(an.x>an.y?point.y:point.x,-point.z);
   if(id==0.)plan=point.xy;
   float scale=id==0.?48.:id==2.?42.:id==11.?68.:id==3.?36.:83.;
   vec2 q=plan/scale,cell=vec2(mod(id,4.),floor(id*.25));
   vec3 ink=texture2D(wardStone,(cell+.008+.984*fract(q))*.25).rgb;
   float lightness=.87+.20*sun-.13*occlusion;
   if(id==9.){float scrub=silt(plan/60.)*.56+silt(plan/16.)*.44;ink=mix(ink,vec3(.37,.41,.25),.32+.24*scrub)*(.80+.30*silt(plan/115.));}
   if(id==8.)ink=mix(ink,vec3(.55,.47,.34),.34);
   if(id==10.){float da=.5+.5*sin(p.x*.081+p.y*.163+tick*2.8+1.5*sin(p.x*.032));ink=mix(ink,vec3(.18,.52,.48),.62)+.065*smoothstep(.84,1.,da);}
   if(id==17.){float patch=smoothstep(.25,.71,silt(plan/73.)+.23*silt(plan/21.));vec2 gravel=(vec2(3.,3.)+.008+.984*fract(plan/57.))*.25;vec2 soil=(vec2(0.,2.)+.008+.984*fract(plan/87.))*.25;vec3 gravelInk=texture2D(wardStone,gravel).rgb;ink=mix(gravelInk,texture2D(wardStone,soil).rgb,patch*.67);ink=mix(ink,vec3(.51,.49,.38),.31);}
   if(id==16.){vec2 slabs=plan/vec2(27.,14.);slabs.x+=mod(floor(slabs.y),2.)*.5;vec2 line=min(fract(slabs),1.-fract(slabs));float mortar=smoothstep(.015,.075,min(line.x,line.y));vec2 stoneUv=(vec2(2.,0.)+.012+.976*fract(plan/46.))*.25;vec3 stone=texture2D(wardStone,stoneUv).rgb;ink=mix(stone*.69,stone*1.05+vec3(.035,.030,.018),mortar)*(.94+.11*silt(plan/6.));}
   shaded=ink*lightness*(.94+.09*silt(plan/52.));
  }
  if(floorId==5.&&kind>.5&&kind<1.5){
   vec2 tiles=point.xy/vec2(53.,34.);
   tiles.x+=.5*mod(floor(tiles.y),2.);vec2 joint=min(fract(tiles),1.-fract(tiles));
   float slab=noise(floor(tiles));float grout=smoothstep(.008,.047,min(joint.x,joint.y));
   vec3 tileColor=mix(vec3(.201,.243,.324),vec3(.35,.395,.465),slab);
   float glint=exp(-abs(point.y-648.-sin(point.x*.036)*5.)*.043)*(.3+.7*noise(floor(point.xy/vec2(4.,1.3))));
   shaded=tileColor*(.76+.24*grout)+vec3(.32,.22,.105)*glint;
  }
  // Muted leaf and stone washes leave the native character sprites and emissive lines crisp.
  float pigment=dot(shaded,vec3(.26,.60,.14));
  shaded=mix(shaded,vec3(pigment),.105);
  shaded*=mix(vec3(.965,.987,1.015),vec3(1.045,1.018,.966),smoothstep(.18,.84,sun));
  for(int i=0;i<6;i++){if(i>=lampCount)break;vec3 l=lampPos[i]-point;float rr=dot(l,l);
   shaded+=lampColor[i]*exp(-rr/9400.)*(.06+.24*max(0.,dot(norm,normalize(l+vec3(.01)))))*(.33+paint);}
  float emissive=smoothstep(.76,1.,max(max(paint.r,paint.g),paint.b));
  shaded=mix(shaded,paint*1.12,emissive*.63);
  if(veil.w<.5&&dynamicPass<.5&&point.z>5.&&eyeDepth<actorScreen.z-19.){
   float v=length((gl_FragCoord.xy-actorScreen.xy)/veil.xy);
   if(v<1.&&noise(floor(gl_FragCoord.xy/1.5))>smoothstep(.59,1.,v))discard;
  }
  float fog=smoothstep(veil.z+210.,veil.z+3150.,eyeDepth)*.86;
  gl_FragColor=vec4(mix(shaded,haze,fog),1.);
 }`;
 const skyV=`attribute vec2 position;varying vec2 st;void main(){st=position;gl_Position=vec4(position,1.,1.);}`;
 const skyF=`precision highp float;varying vec2 st;uniform vec3 haze;uniform vec4 orbit;uniform vec4 lens;uniform sampler2D skyPaint;uniform float skyId,riverBlend;
 float skyHash(vec2 i){return fract(sin(dot(i,vec2(15.7,47.1)))*4618.3);}
 float skyNoise(vec2 p){
  vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  vec4 a=vec4(skyHash(i),skyHash(i+vec2(1.,0.)),skyHash(i+vec2(0.,1.)),skyHash(i+1.));
  return mix(mix(a.x,a.y,u.x),mix(a.z,a.w,u.x),u.y);
 }
 void main(){
  float altitude=st.y/lens.y*orbit.w-orbit.z;
  vec3 c=mix(haze*.93,vec3(.075,.125,.245),smoothstep(-.2,.69,altitude));
  vec3 ray=normalize(vec3(st.x/lens.x, -orbit.w-st.y/lens.y*orbit.z,altitude));
  vec3 moon=vec3(orbit.x*.31-orbit.y*(-.91),orbit.y*.31+orbit.x*(-.91),.28);
  float d=distance(ray,moon);c+=vec3(.87,.72,.46)*(1.-smoothstep(.041,.045,d))*.9;
  c+=vec3(.23,.17,.10)*exp(-8.*d);
  if(skyId==7.){
   float az=atan(ray.x*orbit.x+ray.y*orbit.y,-ray.x*orbit.y+ray.y*orbit.x);
   float u=.025+.95*abs(fract(az/6.283185+.25)*2.-1.);
   vec3 vista=texture2D(skyPaint,vec2(u,clamp((.52-altitude)/.88,.002,.998))).rgb;
   float clouds=skyNoise(vec2(az*2.5,altitude*4.0));
   vec3 abyss=mix(vec3(.065,.076,.15),vec3(.19,.18,.32),clouds);
   c=mix(abyss,mix(vista,vec3(.19,.20,.34),.18),smoothstep(-.47,-.04,altitude));
  }else if(skyId==6.){
   float az=atan(ray.x*orbit.x+ray.y*orbit.y,-ray.x*orbit.y+ray.y*orbit.x);
   float u=.025+.95*abs(fract(az/6.283185+.30)*2.-1.);
   vec3 landscape=texture2D(skyPaint,vec2(u,clamp((.46-altitude)/.63,.002,.997))).rgb;
   c=mix(landscape,vec3(.65,.77,.78),.16);
  }else if(skyId==5.){
   float cloud=skyNoise(ray.xy*4.+altitude*6.)*.62+skyNoise(ray.xy*15.)*.24+skyNoise(ray.xy*36.)*.14;
   c=mix(vec3(.62,.76,.76),vec3(.34,.56,.70),smoothstep(-.1,.5,altitude));
   c=mix(c,vec3(.87,.88,.78),smoothstep(.46,.73,cloud)*.53);
  }else if(skyId==4.){
   float az=atan(ray.x*orbit.x+ray.y*orbit.y,-ray.x*orbit.y+ray.y*orbit.x);
   vec2 q=vec2(sin(az)*4.4+altitude*.5,altitude*8.5+cos(az)*1.7);
   float clouds=skyNoise(q)*.51+skyNoise(q*2.2)*.27+skyNoise(q*4.7)*.14+skyNoise(q*10.)*.08;
   c=mix(vec3(.62,.57,.68),vec3(.12,.20,.39),smoothstep(-.16,.27,altitude));
   c=mix(c,vec3(.68,.68,.79),smoothstep(.46,.70,clouds)*.48);
  }else if(skyId>=0.){
   vec2 hor=vec2(ray.x*orbit.x+ray.y*orbit.y,-ray.x*orbit.y+ray.y*orbit.x);
   float u=fract(atan(hor.x,hor.y)*.51+.45);
   float v=clamp((.35-altitude)/.50,0.,1.);vec3 ink=texture2D(skyPaint,vec2(u,(skyId+.005+v*.99)*.25)).rgb;
   c=mix(c,mix(ink,haze,.34),smoothstep(-.12,.05,altitude)*(1.-smoothstep(.35,.60,altitude))*.93);
  }
  if(riverBlend>0.){
   float az=atan(ray.x*orbit.x+ray.y*orbit.y,-ray.x*orbit.y+ray.y*orbit.x);
   float u=.025+.95*abs(fract(az/6.283185+.30)*2.-1.);
   vec3 land=texture2D(skyPaint,vec2(u,clamp((.46-altitude)/.63,.002,.997))).rgb;
   c=mix(c,mix(land,vec3(.65,.77,.78),.16),riverBlend);
  }
  gl_FragColor=vec4(c,1.);
 }`;
 function program(v,f,names,uniforms){
  function compile(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
  const p=gl.createProgram(),a=compile(gl.VERTEX_SHADER,v),b=compile(gl.FRAGMENT_SHADER,f);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);gl.deleteShader(a);gl.deleteShader(b);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const o={p};for(const name of names)o[name]=gl.getAttribLocation(p,name);for(const name of uniforms)o[name]=gl.getUniformLocation(p,name);return o
 }
 function selectRenderer(available){
  ready=available;status.hidden=available;canvas.hidden=!available;
  document.body.dataset.renderer=available?"webgl":"painted";
  return ready
 }
 function setup(){
  try{
   const options={alpha:false,depth:true,stencil:true};
   gl=canvas.getContext("webgl",{...options,antialias:true,powerPreference:"high-performance"})||
      canvas.getContext("webgl",{...options,antialias:false,powerPreference:"default"});
   if(!gl)return selectRenderer(false);
   main=program(vertex,frag,["position","normal","albedo","material"],["pivot","orbit","lens","actorScreen","veil","sunMap","cityInk","wardStone","haveWard","tick","dynamicPass","haze","shadowPass","details","floors","floorId","havePaint","lampPos","lampColor","lampCount","motionTime","railPose","foxBase"]);
   depth=program(depthVert,depthFrag,["position","material"],[]);sky=program(skyV,skyF,["position"],["orbit","lens","haze","skyPaint","skyId","riverBlend"]);
   painter=createPaintStage(gl,program);neutral=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,neutral);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
   dynamic=gl.createBuffer();skyBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   framebuffer=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);shadowTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,shadowTex);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,shadowSize,shadowSize,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
   for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,shadowTex,0);
   const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,shadowSize,shadowSize);
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("Shadow framebuffer incomplete");
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.depthFunc(gl.LEQUAL);lighting=paintedLightPass(gl,program,skyBuffer);return selectRenderer(true)
  }catch(e){console.error("三维场景初始化失败",e);return selectRenderer(false)}
 }
 function init(frame,world){canvas=document.createElement("canvas");canvas.id="dioramaWorld";canvas.setAttribute("aria-hidden","true");frame.insertBefore(canvas,world);status=document.querySelector("#renderStatus");
  if(new URLSearchParams(location.search).get("render")==="compat")return selectRenderer(false);
  canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();selectRenderer(false);cache.clear();lastStatic=null;drawTime=-1});
  canvas.addEventListener("webglcontextrestored",setup);return setup()
 }
 let searchPan=0,panClock=0;
 function camera(scene,p,w,h,base){
  const station=scene==="station";controls=station?platformOrbit:worldOrbit;
  const focus=storyCameraPose(),blend=focus?.t||0;
  const road=postRoads[scene], nativeBlend=road?Math.min(1,Math.max(0,((p.x+road.origin[0]-road.seam)*road.dir-65)/230)):1;
  const normalYaw=controls.yaw-(station?1.32:valleyViewOrigin(scene) ? .13 : .13*(1-nativeBlend));
  const delta=focus?Math.atan2(Math.sin(focus.yaw-normalYaw),Math.cos(focus.yaw-normalYaw)):0;
  const angle=normalYaw+blend*delta,pitch=controls.pitch+blend*((station?.58:.38)-controls.pitch),zoom=controls.zoom+blend*((station?1.12:1.25)-controls.zoom);
  if(focus)p={x:p.x+(focus.x-p.x)*blend,y:p.y+(focus.y-p.y)*blend};
  const tilt=station?Math.max(.09,pitch-.22):pitch-(scene==="street"?.17*nativeBlend:scene==="tea"?.15:districtPlans[scene] ? .14 : scene==="garden"?.07:0),sp=Math.sin(tilt),cp=Math.cos(tilt),f=h*1.08;
  const framing=valleyViewOrigin(scene) ? .00178 : scene==="den"?.00295:scene==="tea"?.0021:["bureau","station"].includes(scene)?.00255:districtPlans[scene] ? .00217 : .00178+nativeBlend*.00044;
  const sc=Math.max(1.05,Math.min(3.4,h*framing))*zoom;
  const ground=floorHeight(scene,p.x,p.y);
  const focusHeight=station?Math.min(88,h*.24/sc):scene==="street"?56+49*nativeBlend:scene==="northRidge"?56-12*nativeBlend:scene==="tea"?89:districtPlans[scene]?105:valleyViewOrigin(scene)?56:44;
  const z=ground+focusHeight/surveyScale,requested=f/sc;
  const dist=station?stationCameraArm(p,z,angle,tilt,requested/surveyScale)*surveyScale:requested;
  const now=performance.now(),dt=Math.min(.1,(now-panClock)/1000);panClock=now;
  const tray=run?.search?document.getElementById("searchTray"):null;
  const width=tray&&w>900?tray.offsetWidth:0;
  const available=w-width-20;
  const wanted=width&&available>150?Math.min(w*.38,width*.53)/(sc*surveyScale):0;
  searchPan+=(wanted-searchPan)*(1-Math.exp(-dt*7));
  const c=Math.cos(angle),s=Math.sin(angle);
  shot={scene,c,s,sp,cp,x:p.x+c*searchPan,y:p.y-s*searchPan*grid,z,f:dist*sc,dist,w,h,scale:sc,
   speaker:focus?.scene===scene?locationIndex[focus.who]?.spot:null,dialogue:blend};
 }
 function focusBand(eye){
  const a=shot,n=a.speaker,other=n?projection(n.x,n.y,38):eye;
  const speakerZ=eye[2]+(other[2]-eye[2])*a.dialogue;
  const heroY=1-eye[1]/a.h,speakerY=heroY+(1-other[1]/a.h-heroY)*a.dialogue;
  const interior=["tea","bureau","den","station","works"].includes(a.scene);
  return {
   near:Math.max(near,Math.min(eye[2],speakerZ)-(run?115:70)),
   far:Math.max(eye[2],speakerZ)+(run?220:155),
   bottom:Math.min(heroY,speakerY)-.16,top:Math.max(heroY,speakerY)+.18,
   radius:(valleyViewOrigin(a.scene) ? .0026 : run ? .0032 : interior ? .0030 : .0038)+a.dialogue*.00035
  };
 }
 function projection(x,y,z=0){
  if(!shot)return [0,0,1];const a=shot,dx=(x-a.x)*surveyScale,dy=(y-a.y)*surveyScale/grid,dz=z+(floorHeight(a.scene,x,y)-a.z)*surveyScale,along=dx*a.s+dy*a.c;
  const d=a.dist-a.cp*along-a.sp*dz,k=a.f/Math.max(near,d);
  return [a.w*.5+(dx*a.c-dy*a.s)*k,a.h*.5+(along*a.sp-dz*a.cp)*k,d]
 }
 function unproject(x,y){
  if(!shot)return {x:0,y:0};const a=shot,u=(x-a.w*.5)/a.f,v=(y-a.h*.5)/a.f;
  const rayZ=-a.sp-v*a.cp;if(rayZ>=-.0001)return {x:-100000,y:-100000};
  function onPlane(z){
   const t=((z-a.z)*surveyScale-a.dist*a.sp)/rayZ,lateral=u*t,along=a.dist*a.cp+t*(v*a.sp-a.cp);
   return {x:a.x+(lateral*a.c+along*a.s)/surveyScale,y:a.y+grid*(-lateral*a.s+along*a.c)/surveyScale}
  }
  if(a.scene==="street")for(const z of marketTreads){
   const p=onPlane(z);if(Math.abs(marketFloorHeight(p.x,p.y)-z)<.01)return p
  }
  if(valleyViewOrigin(a.scene)){let p=onPlane(0);for(let i=0;i<7;i++)p=onPlane(floorHeight(a.scene,p.x,p.y));return p}
  return onPlane(0)
 }
 function bind(p,b,simplified=false){
  gl.bindBuffer(gl.ARRAY_BUFFER,b);
  for(const [name,n,offset] of [["position",3,0],["normal",3,12],["albedo",3,24],["material",1,36]]){
   if(simplified&&name!=="position"&&name!=="material")continue;
   gl.enableVertexAttribArray(p[name]);gl.vertexAttribPointer(p[name],n,gl.FLOAT,false,40,offset)
  }
 }
 function attributeReset(){for(let i=0;i<4;i++)gl.disableVertexAttribArray(i)}
 // Batch contiguous triangles. Bounds enclose whole triangles including their height.
 function valleyBatches(mesh){
  const ranges=[],data=mesh.data;
  for(let first=0;first<mesh.length/10;first+=384){
   const end=Math.min(first+384,mesh.length/10);let lx=Infinity,ly=Infinity,lz=Infinity,hx=-Infinity,hy=-Infinity,hz=-Infinity,animated=false;
   for(let k=first*10;k<end*10;k+=10){
    const x=data[k],y=data[k+1]/grid,z=data[k+2],material=data[k+9];
    lx=Math.min(lx,x);hx=Math.max(hx,x);ly=Math.min(ly,y);hy=Math.max(hy,y);lz=Math.min(lz,z);hz=Math.max(hz,z);
    if(material===24||material===30||(material>=31&&material<=33))animated=true
   }
   ranges.push({first,end,x:(lx+hx)/2,y:(ly+hy)/2,z:(lz+hz)/2,r: animated?Infinity:1+surveyScale*.5*Math.hypot(hx-lx,hy-ly,hz-lz)})
  }
  return ranges
 }
 function visibleArchitecture(batches,origin){
  const a=shot,x0=a.x+origin[0],y0=(a.y+origin[1])/grid,halfW=a.w/(2*a.f),halfH=a.h/(2*a.f),rw=Math.hypot(1,halfW),rh=Math.hypot(1,halfH);
  let first=-1,end=0;
  for(const b of batches){
   const x=(b.x-x0)*surveyScale,y=(b.y-y0)*surveyScale,z=(b.z-a.z)*surveyScale,along=x*a.s+y*a.c;
   const depth=a.dist-a.cp*along-a.sp*z;
   const visible=depth+b.r>=near&&Math.abs(x*a.c-y*a.s)<=depth*halfW+b.r*rw&&Math.abs(along*a.sp-z*a.cp)<=depth*halfH+b.r*rh;
   if(visible){if(first<0)first=b.first;end=b.end}
   else if(first>=0){gl.drawArrays(gl.TRIANGLES,first,end-first);first=-1}
  }
  if(first>=0)gl.drawArrays(gl.TRIANGLES,first,end-first)
 }
 function sceneMesh(scene,layout,expedition){
  const m=new SolidMesh();
  if(scene==="eclipse")buildEclipseCity(m);else if(valleyViewOrigin(scene))buildRiverBasin(m,scene==="cottage");else{
  const outdoor=["southShoal","street","southWard","eastWard","court","garden","forest"].includes(scene),soil=["forest","garden"].includes(scene);
  const inland=scene==="eastWard"||scene==="northRidge"||scene==="market";
  m.material=inland?35:outdoor?5:0;m.box(800,500,-99,12200,8000,52,inland?(scene==="northRidge"?"#9eafbd":scene==="market"?"#5d4d58":"#778760"):outdoor?"#285363":"#303546");
  const poly=layout.edge,faces=earTriangles(poly),low=-47;
  m.material=districtPlans[scene]?.ground||(surveyFields[scene]?35:soil?3:scene==="tea"||scene==="den"?2:1);
  const floor=surveyFields[scene]?.ground||({forest:"#5d7564",garden:"#808b70",tea:"#ad8767",market:"#807082",den:"#858586",works:"#747b83",court:"#76858a",southWard:"#958a84",eastWard:"#92a19b"})[scene]||"#8b97a1";
  const paint={tea:"teaFloor",garden:"gardenFloor"}[scene],surface=[];
  function floorTriangle(points){
   m.tri(...points.map(p=>[...p,0]),floor);
   if(paint)for(const [x,y] of points)surface.push([x,y,.16,x/1600,y/900])
  }
  if(scene==="garden"){
   const stream=layout.blocks[1],loops=[poly,stream];
   // Cut the surveyed stream out of the terrain. Each horizontal strip spans
   // only the dry intervals, so both crossings remain narrow, physical bridges.
   const levels=[...new Set(loops.flat().map(p=>p[1]))].sort((a,b)=>a-b);
   for(let row=1;row<levels.length;row++){
    const lo=levels[row-1],hi=levels[row],mid=(lo+hi)/2,hits=[];
    for(const loop of loops)for(let i=0;i<loop.length;i++){
     const a=loop[i],b=loop[(i+1)%loop.length];
     if((a[1]>mid)===(b[1]>mid))continue;
     const at=y=>a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]);
     hits.push([at(mid),at(lo),at(hi)])
    }
    hits.sort((a,b)=>a[0]-b[0]);
    for(let i=1;i<hits.length;i+=2){
     const l=hits[i-1],r=hits[i],a=[l[1],lo],b=[r[1],lo],c=[r[2],hi],d=[l[2],hi];
     floorTriangle([a,b,c]);floorTriangle([a,c,d])
    }
   }
   m.material=0;
   for(let i=0;i<stream.length;i++){const a=stream[i],b=stream[(i+1)%stream.length];m.quad([...a,low],[...b,low],[...b,0],[...a,0],"#4f6b65")}
  }else for(const face of faces)floorTriangle(face.map(i=>poly[i]));
  if(paint)m.panels.push({name:paint,surface});
  m.material=inland||surveyFields[scene]?35:0;m.foundation=true;
  const toe=i=>{
   const p=poly[i];
   if(scene==="eastWard")return [800+(p[0]-800)*1.13,500+(p[1]-500)*1.13,low];
   if(surveyFields[scene]){
    const before=poly[(i+poly.length-1)%poly.length],after=poly[(i+1)%poly.length];
    const dx=after[0]-before[0],dy=after[1]-before[1],len=Math.hypot(dx,dy)||1;
    return [p[0]+dy/len*26,p[1]-dx/len*19,low]
   }
   return [...p,low];
  };
  for(let i=0;i<poly.length;i++){
   const j=(i+1)%poly.length,a=poly[i],b=poly[j];
   m.quad(toe(i),toe(j),[...b,0],[...a,0],scene==="eastWard"?"#747855":scene==="northRidge"?"#939da0":scene==="southShoal"?"#ad9574":"#455665")
  }
  m.material=0;
  if(!buildCityModels(scene,layout,m))buildFieldModels(scene,layout,m);
  if(expedition)fieldMesh.sanctuarySet(m,expedition);
  if(postRoads[scene]){joinPostLandscape(m,scene);renderPostRoad(m,scene,postRoads[scene].origin)}
  }

  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,m.span(),gl.STATIC_DRAW);
  return {buffer,batches:(scene==="eclipse"||valleyViewOrigin(scene)||postRoads[scene])?valleyBatches(m):null,panels:painter.panels(m.panels),sections:m.stationSections,hidden:m.stationSections?new Set():null,lights:m.lights,count:m.length/10,propBuffer:gl.createBuffer(),propKey:null,propCount:0}
 }
 function drawArchitecture(model,offset,origin){
  if(model.batches){visibleArchitecture(model.batches,origin);return}
  if(!model.sections){gl.drawArrays(gl.TRIANGLES,0,model.count);return}
  stationCutaway(model.sections,shot,model.hidden,offset);
  let first=0;
  for(const [i,section] of model.sections.entries())if(model.hidden.has(i)){
   if(section.first>first)gl.drawArrays(gl.TRIANGLES,first,section.first-first);
   first=section.end
  }
  if(model.count>first)gl.drawArrays(gl.TRIANGLES,first,model.count-first)
 }
 function sunPass(model){
  gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.viewport(0,0,shadowSize,shadowSize);gl.clearColor(1,1,1,1);gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(depth.p);attributeReset();bind(depth,model.buffer,true);gl.drawArrays(gl.TRIANGLES,0,model.count);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 }
 function uniforms(p,haze){const a=shot;gl.uniform4f(p.orbit,a.c,a.s,a.sp,a.cp);gl.uniform4f(p.lens,2*a.f/a.w,2*a.f/a.h,a.dist,far);gl.uniform3fv(p.haze,haze)}

 function render({scene,expedition,layout,view,width,height,actors,focus,time,props}){
  if(!ready||!width||!height)return false;
  const ownerOrigin=valleyViewOrigin(scene)||postRoads[scene]?.origin||[0,0],wx=ownerOrigin[0]+focus.x;
  // Region ownership changes at the boundary. The scenery changes earlier, beyond the
  // common stretch, so crossing the boundary itself uses exactly the same GPU buffers.
  const tile=scene==="hill"?(wx>1190?"street":wx< -165?"northRidge":scene):scene;
  const baseOrigin=postRoads[tile]?.origin||[0,0];
  const origin=[ownerOrigin[0]-baseOrigin[0],ownerOrigin[1]-baseOrigin[1]];
  const horizon=postRoads[tile]?1-Math.min(1,Math.max(0,((wx-postRoads[tile].seam)*postRoads[tile].dir-25)/460)):0;
  const modelKey=expedition|| (valleyOrigins[tile]?"riverBasin/"+Number(winchNeeded()):scene==="den"?"den/"+saved.estate.built.join(","):tile);
  const s=cache.get(modelKey)||sceneMesh(tile,tile===scene?layout:valleyArea(tile),expedition);if(!cache.has(modelKey)){cache.set(modelKey,s);if(cache.size>3){const key=cache.keys().next().value;gl.deleteBuffer(cache.get(key).buffer);gl.deleteBuffer(cache.get(key).propBuffer);gl.deleteBuffer(cache.get(key).panels.buffer);cache.delete(key)}}
  if(!s.sceneArt){
   const valley=!!valleyViewOrigin(tile);
   s.sceneArt=[...new Set([worldImages.details,worldImages.floors,tile==="eclipse"?roomArt.eclipse:valley||postRoads[tile]?worldImages.valleyVista:worldImages.sky,
    valley||postRoads[tile]?worldImages.valleyMaterials:districtPlans[tile]?worldImages.districtStone:null,
    tile==="street"?worldImages.concept:null,...s.panels.ranges.map(range=>range.image)])]
  }
  if(!sceneArtReady(s.sceneArt,scene,actors.filter(a=>a.kind==="citizen").map(a=>a.raw)))return true;
  const ratio=Math.min(devicePixelRatio||1,1.35,Math.sqrt(1650000/(width*height)));const w=Math.round(width*ratio),h=Math.round(height*ratio);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  camera(scene,focus,width,height,view.s);const eye=projection(focus.x,focus.y,38);
  if(lastStatic!==s){sunPass(s);lastStatic=s;drawTime=-1}
  activeScene=scene;
  const haze=({eclipse:[.15,.19,.34],cottage:[.52,.68,.68],village:[.52,.68,.68],hill:[.52,.68,.68],reedbank:[.52,.68,.68],street:[.36,.42,.59],station:[.39,.55,.65],forest:[.48,.42,.55],garden:[.55,.64,.64],court:[.40,.48,.58],den:[.29,.31,.38],works:[.38,.37,.43],tea:[.43,.39,.39]})[tile]||[.52,.57,.70];
  if(horizon)for(let i=0;i<3;i++)haze[i]+=([.52,.68,.68][i]-haze[i])*horizon;
  lighting.begin(w,h);gl.viewport(0,0,w,h);gl.clearColor(...haze,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.DEPTH_TEST);gl.useProgram(main.p);attributeReset();uniforms(main,haze);gl.uniform3f(main.pivot,shot.x+origin[0],(shot.y+origin[1])/grid,shot.z);gl.uniform1f(main.tick,time%900);
  gl.uniform3f(main.actorScreen,eye[0]*ratio,(height-eye[1])*ratio,eye[2]);gl.uniform4f(main.veil,42*ratio*shot.scale,55*ratio*shot.scale,shot.dist,scene==="station"?1:0);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shadowTex);gl.uniform1i(main.sunMap,0);
  const propKey=props.map(p=>p.kind+":"+p.x+":"+p.y+":"+Number(!!p.opened)).join("|");
  if(s.propKey!==propKey){const mesh=new SolidMesh();for(const p of props)buildSiteModel(mesh,p.id,p.x,p.y,p.kind,time,p.opened);
   gl.bindBuffer(gl.ARRAY_BUFFER,s.propBuffer);gl.bufferData(gl.ARRAY_BUFFER,mesh.span(),gl.STATIC_DRAW);s.propCount=mesh.length/10;s.propKey=propKey}
  gl.activeTexture(gl.TEXTURE1);const atlas=painter.imageTexture(worldImages.details);gl.bindTexture(gl.TEXTURE_2D,atlas||neutral);gl.uniform1i(main.details,1);
  gl.activeTexture(gl.TEXTURE2);const floorTex=painter.imageTexture(worldImages.floors);gl.bindTexture(gl.TEXTURE_2D,floorTex||neutral);gl.uniform1i(main.floors,2);gl.uniform1f(main.havePaint,atlas&&floorTex?1:0);gl.uniform1f(main.floorId,paintedFloors.indexOf(tile));
  gl.activeTexture(gl.TEXTURE4);const cityInk=tile==="street"?painter.imageTexture(worldImages.concept):null;
  gl.bindTexture(gl.TEXTURE_2D,cityInk||neutral);gl.uniform1i(main.cityInk,4);
  const wardTex=(valleyViewOrigin(scene)||postRoads[scene])?painter.imageTexture(worldImages.valleyMaterials):districtPlans[scene]?painter.imageTexture(worldImages.districtStone):null;
  gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,wardTex||neutral);gl.uniform1i(main.wardStone,5);gl.uniform1f(main.haveWard,wardTex?1:0);
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,cityInk||neutral);
  const lp=new Float32Array(18),lc=new Float32Array(18);
  s.lights.slice().sort((a,b)=>Math.hypot(a[0]-focus.x,a[1]*grid-focus.y)-Math.hypot(b[0]-focus.x,b[1]*grid-focus.y)).slice(0,6).forEach((light,i)=>{lp.set(light.slice(0,3),i*3);lc.set(light.slice(3),i*3)});
  gl.uniform1i(main.lampCount,Math.min(6,s.lights.length));gl.uniform3fv(main.lampPos,lp);gl.uniform3fv(main.lampColor,lc);
  const rail=railService(),stop=railStops[scene],bore=stop?stop.x+railBoreDistance:0;
  const foxBase=scene==="market"?[984,369/grid,157]:[marketEntry.x,375/grid,154];
  gl.uniform4f(main.railPose,rail.offset,rail.doors,bore,0);gl.uniform3fv(main.foxBase,foxBase);gl.uniform1f(main.motionTime,time);
  gl.uniform1f(main.shadowPass,0);gl.uniform1f(main.dynamicPass,0);bind(main,s.buffer);drawArchitecture(s,rail.offset,origin);gl.uniform3f(main.pivot,shot.x,shot.y/grid,shot.z);
  // Opaque geometry has populated depth. Far-plane pixels alone need a sky shader.
  gl.depthMask(false);
  gl.useProgram(sky.p);attributeReset();gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);gl.enableVertexAttribArray(sky.position);gl.vertexAttribPointer(sky.position,2,gl.FLOAT,false,0,0);uniforms(sky,haze);gl.activeTexture(gl.TEXTURE3);const valleySky=!!valleyViewOrigin(tile)||!!postRoads[tile];const skyArt=painter.imageTexture(tile==="eclipse"?roomArt.eclipse:valleySky?worldImages.valleyVista:worldImages.sky);
  gl.bindTexture(gl.TEXTURE_2D,skyArt||neutral);gl.uniform1i(sky.skyPaint,3);
  gl.uniform1f(sky.riverBlend,horizon);gl.uniform1f(sky.skyId,skyArt?({eclipse:7,cottage:6,village:6,hill:6,reedbank:6,street:4,tea:1,southWard:4,eastWard:5,market:4,southShoal:5,northRidge:5,garden:3,forest:2,court:2})[tile]??-1:-1);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.depthMask(true);gl.useProgram(main.p);
  const key=scene+":"+actors.length+":"+props.length;
  if(drawTime<0||time-drawTime>=1/30||key!==paintKey){
   motion.length=0;
   if(typeof stageEffects==="function")stageEffects(motion);
   gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);gl.bufferData(gl.ARRAY_BUFFER,motion.span(),gl.DYNAMIC_DRAW);lastMotion=motion.length/10;drawTime=time;paintKey=key
  }
  gl.uniform1f(main.dynamicPass,1);
  function subjects(){if(s.propCount){bind(main,s.propBuffer);gl.drawArrays(gl.TRIANGLES,0,s.propCount)}bind(main,dynamic);gl.drawArrays(gl.TRIANGLES,0,lastMotion)}
  gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(main.shadowPass,1);subjects();
  gl.disable(gl.BLEND);gl.disable(gl.STENCIL_TEST);gl.depthMask(true);gl.uniform1f(main.shadowPass,0);subjects();painter.paint(s,actors,time,shot,haze,eye,ratio,rail,bore,foxBase,origin,horizon);
  lighting.end(focusBand(eye));return painter.uploadFailed()?selectRenderer(false):true
 }
 return {init,render,project:projection,unproject,ready:()=>ready,
  rotate:(dx,dy=0)=>{controls.yaw=(controls.yaw+dx)%(Math.PI*2);controls.pitch=Math.min(1.12,Math.max(.20,controls.pitch+dy));return controls.yaw},
  reset:()=>{Object.assign(controls,initialOrbit)},
  zoom:d=>{controls.zoom=Math.max(.58,Math.min(2.9,controls.zoom*Math.exp(d)))},
  axes:()=>ready&&shot?{c:shot.c,s:shot.s}:{c:1,s:0},
  inspect:()=>({scene:activeScene,focusMode:lighting?.focusMode()||"off",...controls,triangles:(lastStatic?.count||0)/3,effectTriangles:(lastMotion||0)/3,paintedFaces:lastStatic?.panels.faces||0})}
})();
function initDiorama(frame,world){return diorama.init(frame,world)}
function renderDiorama(data){return diorama.render(data)}
function projectDiorama(x,y,z=0){return diorama.project(x,y,z)}
function unprojectDiorama(x,y){return diorama.unproject(x,y)}
function setDioramaAngle(d){return diorama.rotate(d)}
function dioramaReady(){return diorama.ready()}
