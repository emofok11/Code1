"use strict";
let depthOfField=true;
try{depthOfField=localStorage.getItem("shanhai.graphics.depthOfField")!=="off"}catch{}
function openHelp(title,body){
 openPanel("help",title,body);
 const label=document.createElement("label"),toggle=document.createElement("input");
 label.className="lens-option";toggle.type="checkbox";toggle.id="depthOfFieldSetting";toggle.checked=depthOfField;
 toggle.onchange=()=>{
  depthOfField=toggle.checked;
  try{localStorage.setItem("shanhai.graphics.depthOfField",depthOfField?"on":"off")}catch{}
 };
 label.append(toggle,"场景景深");panel.querySelector("h2").after(label);worldAudio.controls(panel);
}
// The scene target feeds both the quarter-resolution bloom and the half-resolution lens blur.
function paintedLightPass(gl,program,triangle){
 const v="attribute vec2 position;varying vec2 st;void main(){st=.5+position*.5;gl_Position=vec4(position,0.,1.);}";
 const extract=program(v,`precision mediump float;varying vec2 st;uniform sampler2D scene;uniform vec2 pixel;
 vec3 light(vec2 uv){vec3 c=texture2D(scene,uv).rgb;float hi=max(max(c.r,c.g),c.b),lo=min(min(c.r,c.g),c.b);return c*smoothstep(.66,.98,hi)*(.38+.62*smoothstep(.10,.44,hi-lo));}
 void main(){vec3 c=light(st)*.24;for(int i=0;i<4;i++){float a=float(i)*1.5708+.45;vec2 d=vec2(cos(a),sin(a))*pixel;c+=light(st+d)*.19;}gl_FragColor=vec4(c,1.);}`,["position"],["scene","pixel"]);
 const lensCommon=`precision highp float;
 varying vec2 st;
 uniform sampler2D scene,sceneDepth;
 uniform vec2 focusRange;
 uniform vec2 screenBand;
 uniform bool useDepth;
 // Inverse eye distance from the perspective transform used by both mesh shaders.
 float defocus(vec2 uv){
  if(!useDepth){
   return smoothstep(screenBand.y,screenBand.y+.31,uv.y)-smoothstep(-screenBand.x,.30-screenBand.x,-uv.y);
  }
  float invZ=(1.000552-texture2D(sceneDepth,uv).r)/8.0045;
  return smoothstep(0.,.80,1.-focusRange.y*invZ)-smoothstep(0.,.66,focusRange.x*invZ-1.);
 }`;
 const blur=program(v,lensCommon+`
 uniform vec2 disc;
 void main(){
  float coc=defocus(st);
  vec3 sum=texture2D(scene,st).rgb;
  if(abs(coc)>.035){
   vec2 radius=disc*abs(coc)*(coc<0.?.77:1.);
   float weights=1.;
   for(int i=0;i<12;i++){
    float k=float(i)+.5,a=k*2.399963;
    vec2 uv=st+radius*sqrt(k/12.)*vec2(cos(a),sin(a));
    // Keep foreground silhouettes and in-focus pixels from streaking into distant scenery.
    float weight=1.-smoothstep(.10,.42,abs(defocus(uv)-coc));
    sum+=texture2D(scene,uv).rgb*weight;weights+=weight;
   }
   sum/=weights;
  }
  gl_FragColor=vec4(sum,.5+.5*coc);
 }`,["position"],["scene","sceneDepth","focusRange","useDepth","screenBand","disc"]);
 const finish=program(v,lensCommon+`
 uniform sampler2D glow,soft;uniform vec2 pixel;uniform bool enableLens;
 void main(){vec3 base=texture2D(scene,st).rgb,b=texture2D(glow,st).rgb*.18;
 if(enableLens){
  float coc=defocus(st);
  vec4 blurred=texture2D(soft,st);
  float matchDepth=1.-smoothstep(.10,.40,abs(coc-(2.*blurred.a-1.)));
  float strength=coc>0.?.70:.86;
  base=mix(base,blurred.rgb,strength*matchDepth*smoothstep(.06,.53,abs(coc)));
 }
 for(int i=0;i<6;i++){float a=float(i)*1.0472;vec2 d=vec2(cos(a),sin(a))*pixel;b+=texture2D(glow,st+d).rgb*.088+texture2D(glow,st+d*2.7).rgb*.048;}
 vec3 grade=mix(base,vec3(.037,.06,.12)+base*vec3(.87,.92,1.0),.52*(1.-smoothstep(.12,.68,max(max(base.r,base.g),base.b))));
 float edge=dot((st-.5)*vec2(1.,.85),(st-.5)*vec2(1.,.85));grade*=1.-.15*edge;
 gl_FragColor=vec4(grade+(1.-grade)*b*.32,1.);}
 `,["position"],["scene","glow","pixel","soft","enableLens","sceneDepth","focusRange","useDepth","screenBand"]);
 const first=gl.createFramebuffer(),small=gl.createFramebuffer(),half=gl.createFramebuffer(),z=gl.createRenderbuffer();
 const depthExt=gl.getExtension("WEBGL_depth_texture");let w=0,h=0,ok=false,readableDepth=false,haveSoft=false;
 function texture(){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return t}
 const scene=texture(),bloom=texture(),soft=texture(),zTexture=depthExt?texture():null;let sw,sh,bw,bh;
 if(zTexture){
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
 }
 function target(fbo,tex,x,y){gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,x,y,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)}
 function begin(x,y){
  if(w!==x||h!==y){w=x;h=y;sw=Math.max(1,Math.ceil(w/4));sh=Math.max(1,Math.ceil(h/4));target(small,bloom,sw,sh);
   bw=Math.ceil(w/2);bh=Math.ceil(h/2);target(half,soft,bw,bh);
   haveSoft=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
   target(first,scene,w,h);
   if(zTexture){
    gl.bindTexture(gl.TEXTURE_2D,zTexture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_STENCIL,w,h,0,gl.DEPTH_STENCIL,depthExt.UNSIGNED_INT_24_8_WEBGL,null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.TEXTURE_2D,zTexture,0);
    readableDepth=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
   }
   if(!readableDepth){
    gl.bindRenderbuffer(gl.RENDERBUFFER,z);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_STENCIL,w,h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,z);
   }
   ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE}
  gl.bindFramebuffer(gl.FRAMEBUFFER,ok?first:null)
 }
 function pass(p){gl.useProgram(p.p);for(let i=0;i<4;i++)gl.disableVertexAttribArray(i);gl.bindBuffer(gl.ARRAY_BUFFER,triangle);gl.enableVertexAttribArray(p.position);gl.vertexAttribPointer(p.position,2,gl.FLOAT,false,0,0);gl.uniform1i(p.scene,0)}
 function lensUniforms(p,focus){
  gl.uniform1i(p.sceneDepth,2);gl.uniform1i(p.useDepth,readableDepth);
  gl.uniform2f(p.focusRange,focus.near,focus.far);gl.uniform2f(p.screenBand,focus.bottom,focus.top);
 }
 function end(focus){
  if(!ok)return;gl.disable(gl.DEPTH_TEST);gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER,small);gl.viewport(0,0,sw,sh);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,scene);pass(extract);gl.uniform2f(extract.pixel,4/w,4/h);gl.drawArrays(gl.TRIANGLES,0,3);
  const enabled=depthOfField&&haveSoft;
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,readableDepth?zTexture:scene);
  if(enabled){
   gl.bindFramebuffer(gl.FRAMEBUFFER,half);gl.viewport(0,0,bw,bh);pass(blur);lensUniforms(blur,focus);
   const pixels=Math.min(3.4,focus.radius*h);
   gl.uniform2f(blur.disc,pixels/w,pixels/h);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,bloom);pass(finish);gl.uniform1i(finish.glow,1);
  gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,soft);gl.uniform1i(finish.soft,3);
  gl.uniform1i(finish.enableLens,enabled);lensUniforms(finish,focus);
  gl.uniform2f(finish.pixel,5/w,5/h);gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0)
 }
 return {begin,end,focusMode:()=>!ok||!depthOfField||!haveSoft?"off":readableDepth?"depth":"band"}
}
