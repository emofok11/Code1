// Run in the loaded local game. The returned WebP uses the 1600 × 900 navigation grid.
async function bakeWardPlate(scene,built=[]){
 const valley=scene==="valley"||!!valleyViewOrigin(scene);
 const canvas=document.createElement("canvas");canvas.width=valley?4000:1600;canvas.height=valley?2200:900;
 const gl=canvas.getContext("webgl",{antialias:true,preserveDrawingBuffer:true});
 if(!gl)throw Error("A WebGL context is required to bake the compatibility artwork");
 function compile(vs,fs,attrs,uniforms){
  const p=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(p,shader)
  }
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  return Object.assign({p},Object.fromEntries(attrs.map(a=>[a,gl.getAttribLocation(p,a)])),Object.fromEntries(uniforms.map(a=>[a,gl.getUniformLocation(p,a)])));
 }
 const projection=valley?"vec4 ortho(vec3 a){float h=clamp((750.-a.x)/280.,0.,1.)*clamp((345.-a.y)/345.,0.,1.)*76.;return vec4((a.x+800.)/2000.-1.,1.-(a.y+800.-a.z+h)/1100.,-(a.y+.3721*a.z)/12000.,1.);}":"vec4 ortho(vec3 a){return vec4(a.x/800.-1.,1.-(a.y-a.z)/450.,-(a.y+.3721*a.z)/12000.,1.);}";
 const solid=compile("attribute vec3 pos,n,c;attribute float k;varying vec3 rgb,world,normal;varying float kind;"+projection+"void main(){gl_Position=ortho(pos);world=pos;normal=n;rgb=c*(.79+.23*abs(dot(normalize(n),vec3(-.38,-.54,.75))));kind=k;}",
 "precision highp float;varying vec3 rgb,world,normal;varying float kind;uniform sampler2D surface;void main(){vec3 o=rgb;if(kind>35.5&&kind<39.5){float i=floor(kind-35.5);vec2 uv=fract(vec2(world.x,world.y/.61)/vec2(137.,129.));o=texture2D(surface,(vec2(mod(i,2.),floor(i*.5))+.005+.99*uv)*.5).rgb*.91;}if(kind>=39.5){float i=floor(kind-39.5);vec3 a=abs(normal);vec2 p=a.z>.54?vec2(world.x,world.y/.61):vec2(a.x>a.y?world.y/.61:world.x,-world.z);if(i==0.)p=vec2(world.x,world.y/.61);float scale=i==0.?48.:i==2.?42.:i==11.?68.:i==3.?36.:83.;o=texture2D(surface,(vec2(mod(i,4.),floor(i*.25))+.008+.984*fract(p/scale))*.25).rgb;if(i==9.)o=mix(o,vec3(.37,.41,.25),.43)*.93;if(i==8.)o=mix(o,vec3(.55,.47,.34),.34);if(i==17.){vec3 stone=texture2D(surface,(vec2(3.,3.)+.008+.984*fract(p/57.))*.25).rgb;vec3 soil=texture2D(surface,(vec2(0.,2.)+.008+.984*fract(p/87.))*.25).rgb;o=mix(mix(stone,soil,.35),vec3(.51,.49,.38),.31);}if(i==16.){vec2 tile=p/vec2(27.,14.);tile.x+=mod(floor(tile.y),2.)*.5;vec2 edge=min(fract(tile),1.-fract(tile));o=mix(vec3(.40,.41,.33),vec3(.61,.60,.50),smoothstep(.015,.075,min(edge.x,edge.y)));}if(i==10.)o=mix(o,vec3(.18,.52,.48),.62);}gl_FragColor=vec4(o,1.);}",["pos","n","c","k"],["surface"]);
 const decals=compile("attribute vec3 pos;attribute vec2 uv;varying vec2 st;"+projection+"void main(){gl_Position=ortho(pos);gl_Position.z-=.000025;st=uv;}","precision mediump float;varying vec2 st;uniform sampler2D img;void main(){vec4 p=texture2D(img,st);if(p.a<.4)discard;gl_FragColor=p;}",["pos","uv"],["img"]);
 const m=new SolidMesh(),plan=districtPlans[scene],field=surveyFields[scene],layout=plan?roomsCity[scene]:field?roomLayout[scene]:denLayout;
 if(valley)buildRiverBasin(m,scene==="cottage");else{
  const water=scene==="southWard"||scene==="southShoal";m.material=35;m.box(800,450,-65,6000,4000,18,water?"#426d75":scene==="eastWard"?"#738267":scene==="northRidge"?"#9faeba":"#414854");
  m.material=plan?.ground||35;for(const tr of earTriangles(layout.edge))m.tri(...tr.map(i=>[...layout.edge[i],0]),field?.ground||"#67736b");
  m.material=0;m.foundation=true;const was=saved.estate.built;
  try{if(scene==="den")saved.estate.built=built;buildCityModels(scene,layout,m)}finally{saved.estate.built=was}
 }
 const textures=new Map();
 async function texture(img){if(textures.has(img))return textures.get(img);if(img instanceof HTMLImageElement)await img.decode();
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
  for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);textures.set(img,t);return t;
 }
 const painter=createPaintStage(gl,compile),panels=painter.panels(m.panels);gl.viewport(0,0,canvas.width,canvas.height);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.38,.47,.5,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.useProgram(solid.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,await texture(valley?worldImages.valleyMaterials:worldImages.districtStone));gl.uniform1i(solid.surface,0);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,m.span(),gl.STATIC_DRAW);
 for(const [attr,size,offset] of [[solid.pos,3,0],[solid.n,3,12],[solid.c,3,24],[solid.k,1,36]]){gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,size,gl.FLOAT,false,40,offset)}
 gl.drawArrays(gl.TRIANGLES,0,m.length/10);for(let i=0;i<4;i++)gl.disableVertexAttribArray(i);
 gl.useProgram(decals.p);gl.bindBuffer(gl.ARRAY_BUFFER,panels.buffer);gl.enableVertexAttribArray(decals.pos);gl.enableVertexAttribArray(decals.uv);gl.vertexAttribPointer(decals.pos,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(decals.uv,2,gl.FLOAT,false,20,12);
 for(const range of panels.ranges){gl.bindTexture(gl.TEXTURE_2D,await texture(range.image));gl.drawArrays(gl.TRIANGLES,range.first,range.count)}
 gl.finish();let output=canvas;
 if(scene==="cottage"){
  const [x,y,w,h]=cottagePlateRect;output=document.createElement("canvas");output.width=w;output.height=h;
  output.getContext("2d").drawImage(canvas,x+800,y+800,w,h,0,0,w,h)
 }
 const result=output.toDataURL("image/webp",.91).split(",")[1];gl.getExtension("WEBGL_lose_context")?.loseContext();return result;
}
