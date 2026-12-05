"use strict";
// Positions are foot-centres on the survey's 1600 × 900 contact plane. Width,
// ground depth and architectural height are independent. All supports sit on
// already-excluded plinths, counters, banks or quay margins.
const dioramaPropSets=(()=>{
 const p=(kind,x,y,w,d,h,tint)=>({kind,x,y,w,d,h,tint});
 return {
  street:[
   p("gate",867,270,140,54,110,"vermilion"), p("stall",1450,465,121,49,82,"plum"),
   p("lamp",526,859,39,27,75), p("lamp",396,607,26,18,48),
   p("sign",1232,737,23,13,85,"cyan")
  ],
  court:[
   p("gate",966,240,203,70,121,"oxide"), p("lamp",122,776,60,42,149),
   p("lamp",1068,823,36,27,80), p("rail",899,806,196,16,48,"oxide")
  ],
  garden:[
   p("lamp",505,803,50,36,120), p("lamp",844,814,54,38,130),
   p("stone",776,439,40,26,53,"moss"), p("stall",456,253,121,62,82,"moss")
  ],
  works:[
   p("cargo",552,394,58,37,54), p("cargo",508,693,65,27,65),
   p("cargo",1090,673,82,38,57), p("lamp",498,883,62,38,126,"oxide"),
   p("sign",1246,460,22,17,89,"cyan")
  ],
  forest:[
   p("lamp",610,795,59,41,125), p("lamp",1016,792,59,41,125),
   p("stone",287,476,38,32,68,"moss"), p("stone",341,504,33,22,42,"moss"),
   p("lamp",1495,435,43,31,87)
  ],
  den:[
   p("cargo",269,703,89,50,72), p("cargo",463,737,60,39,45),
   p("lamp",123,616,43,27,93), p("stone",1247,312,45,34,57,"jade")
  ],
  bureau:[
   p("lamp",499,812,46,30,92), p("lamp",1104,811,46,30,92),
   p("rail",215,795,310,13,43), p("sign",1360,318,32,21,78,"cyan")
  ],
  market:[
   p("lamp",498,872,55,36,118), p("lamp",1100,872,55,36,118),
   p("stall",1391,425,128,56,94,"plum"), p("rail",247,831,286,15,51,"vermilion")
  ],
  station:[
   p("lamp",427,814,49,34,93), p("lamp",1196,813,49,34,93),
   p("rail",191,829,280,14,47,"oxide"), p("sign",1160,343,30,16,67,"cyan")
  ]
 };
})();
function dioramaProps(scene){return dioramaPropSets[scene]||[]}

// add(a,b,c,rgb) receives complete CCW triangles in ground-x,ground-y,height
// coordinates. Colours include ambient light, directional shading and patina.
function buildPropTriangles(prop,add){
 const {x,y,w,d,h}=prop;
 const tint={vermilion:[.53,.17,.17],plum:[.55,.24,.37],moss:[.25,.43,.33],oxide:[.31,.40,.39],jade:[.18,.53,.48],cyan:[.36,.83,.82]}[prop.tint]||[.56,.35,.24];
 const metal=[.28,.35,.35],slate=[.24,.32,.36],stone=[.44,.47,.43],brass=[.73,.56,.32],wood=[.39,.23,.18],tile=[.17,.27,.30],cream=[.98,.83,.53],amber=[1,.66,.29],teal=[.49,.90,.81];
 function shade(c,f){return c.map(n=>Math.min(1,n*f))}
 function pt(v){return [x+v[0]*w,y+v[1]*d,v[2]*h]}
 function triangle(a,b,c,col){add(pt(a),pt(b),pt(c),col)}
 function quad(a,b,c,e,col){triangle(a,b,c,col);triangle(a,c,e,col)}
 function box(cx,cy,z,width,depth,height,col){
  const l=cx-width/2,r=cx+width/2,n=cy-depth/2,s=cy+depth/2,t=z+height;
  const base=[[l,n,z],[r,n,z],[r,s,z],[l,s,z]],top=base.map(v=>[v[0],v[1],t]);
  quad(...top,shade(col,1.13));
  const sideLight=[.71,.78,1,.88];
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(base[i],base[j],top[j],top[i],shade(col,sideLight[i]))}
 }
 // A faceted forged or cast body with machined bands of changing diameter.
 function turned(cx,cy,sections,col,sides=8){
  const rings=sections.map(([z,r,depth])=>Array.from({length:sides},(_,i)=>{
   const a=(i+.5)*Math.PI*2/sides;return [cx+Math.cos(a)*r,cy+Math.sin(a)*depth,z]
  }));
  for(let k=1;k<rings.length;k++){
   for(let i=0;i<sides;i++){
    const j=(i+1)%sides,light=.87+.17*Math.sin((i+1)*Math.PI*2/sides);
    quad(rings[k-1][i],rings[k-1][j],rings[k][j],rings[k][i],shade(col,light*(k%2?.95:1.08)))
   }
  }
  const cap=rings.at(-1);for(let i=1;i<sides-1;i++)triangle(cap[0],cap[i],cap[i+1],shade(col,1.15))
 }
 function roof(z,rise){
  const xs=[-.5,-.39,-.22,0,.22,.39,.5];
  function sample(px,depth){
   const curl=Math.pow(Math.abs(px)*2,4)*.22;
   return [px,depth,z+(1-Math.pow(Math.abs(depth)*2,.59)+curl*Math.abs(depth)*2)*rise]
  }
  for(const sign of [-1,1]){
   for(let i=0;i<xs.length-1;i++){
    const depths=sign===1?[0,.11,.28,.5]:[-.5,-.28,-.11,0];
    for(let j=0;j<3;j++){
     const near=depths[j],far=depths[j+1],l=xs[i],r=xs[i+1];
     quad(sample(l,near),sample(r,near),sample(r,far),sample(l,far),shade(tile,(sign===1?1.12:.86)*(1+(i%3)*.035+j*.04)))
    }
    const a=sample(xs[i],sign*.5),b=sample(xs[i+1],sign*.5);
    const A=[a[0],a[1],a[2]-.025],B=[b[0],b[1],b[2]-.025];
    if(sign>0)quad(b,a,A,B,brass);else quad(a,b,B,A,brass)
   }
   // Raised glazed ribs break the reflected sky into individual rows of tile.
   // Move each rib off the roof skin to keep depth testing stable at a distance.
   const heights=sign>0?[.06,.28,.49]:[-.49,-.28,-.06];
   for(let rib=0;rib<15;rib++){
    const l=-.47+rib*.067,r=l+.009;
    for(let j=0;j<2;j++){
     const band=[sample(l,heights[j]),sample(r,heights[j]),sample(r,heights[j+1]),sample(l,heights[j+1])];
     for(const v of band)v[2]+=.008;
     quad(...band,shade(tile,1.33+.09*(rib%3)))
    }
   }
  }
  box(0,0,z+rise-.005,.91,.073,.015,brass);
  for(const ex of [-.44,.44])box(ex,0,z+rise,.026,.064,.02,brass);
 }
 function post(cx,cy,top,width,depth){
  box(cx,cy,0,width*1.6,depth*1.5,.075,stone);
  box(cx,cy,.075,width,depth,top-.075,wood);
  box(cx-width*.20,cy+depth*.509,.14,width*.11,depth*.035,top*.48,shade(wood,1.24));
  box(cx,cy,top-.08,width*1.30,depth*1.3,.04,brass);
 }
 if(prop.kind==="gate"||prop.kind==="stall"){
  const stall=prop.kind==="stall",eave=stall?.75:.68;
  for(const px of [-.34,.34])for(const py of [-.25,.25])post(px,py,eave,.045,.085);
  box(0,0,eave-.08,.83,.81,.08,tint);
  for(const px of [-.34,.34])box(px,0,eave-.11,.14,.77,.035,brass);
  roof(eave,stall?.21:.3);
  if(stall){
   box(0,0,.08,.74,.65,.27,tint);box(0,0,.35,.80,.71,.045,wood);
   for(let i=0;i<7;i++)box(-.34+i*.111,.355,.52,.101,.035,.14,shade(tint,i%2?.83:1.13));
   for(const px of [-.22,.02,.24])turned(px,.07,[[.395,.056,.10],[.465,.065,.11],[.48,.039,.065]],brass,6)
  }else{
   box(0,.26,eave-.15,.34,.08,.09,slate);box(0,.306,eave-.115,.245,.018,.017,cream)
   for(const col of [-.24,.24]){
    box(col,.278,eave-.10,.071,.12,.035,wood);
    box(col,.312,eave-.073,.12,.12,.021,brass)
   }
  }
 }else if(prop.kind==="lamp"){
  box(0,0,0,.83,.82,.055,slate);
  turned(0,0,[[.053,.40,.40],[.105,.47,.47],[.17,.30,.30],[.22,.26,.26],[.45,.23,.23],[.50,.36,.36]],stone);
  turned(0,0,[[.50,.38,.38],[.535,.42,.42],[.55,.35,.35]],metal);
  box(0,0,.55,.52,.52,.23,amber);
  for(const sx of [-.27,.27])for(const sy of [-.27,.27])box(sx,sy,.55,.046,.046,.25,wood);
  box(0,.285,.63,.55,.027,.025,brass);box(0,.285,.72,.55,.027,.018,brass);
  box(0,0,.78,.68,.67,.025,wood);roof(.81,.125);
  turned(0,0,[[.937,.05,.06],[.958,.073,.073],[1,.014,.014]],brass)
 }else if(prop.kind==="cargo"){
  function chest(cx,cy,z,width,depth,height){
   box(cx,cy,z,width,depth,height,metal);
   box(cx,cy,z+.07*height,width*1.025,depth*1.025,.067*height,slate);
   box(cx,cy,z+.86*height,width*1.025,depth*1.025,.13*height,slate);
   for(const dir of [-1,1])box(cx+dir*.29*width,cy,z+.035*height,.063*width,depth*1.06,height*.97,brass);
   box(cx,cy+depth*.508,z+height*.46,width*.23,.015,height*.19,wood);
   box(cx,cy+depth*.521,z+height*.50,width*.14,.014,height*.047,teal)
   for(const stripe of [-.15,-.03,.09])
    box(cx+width*stripe,cy+depth*.507,z+height*.20,width*.063,.013,height*.046,shade(metal,1.34))
  }
  chest(-.14,.02,0,.70,.84,.45);chest(.31,-.15,0,.32,.62,.40);chest(-.20,.02,.45,.51,.61,.48)
 }else if(prop.kind==="rail"){
  for(const px of [-.475,0,.475]){
   box(px,0,0,.05,.97,.12,stone);box(px,0,.12,.033,.64,.77,wood);
   box(px,0,.86,.046,.82,.10,brass)
  }
  box(0,0,.34,.97,.54,.12,metal);box(0,0,.68,.98,.70,.105,wood);
  box(0,0,.785,.98,.63,.031,brass)
 }else if(prop.kind==="sign"){
  box(0,0,0,.88,.89,.1,stone);box(0,0,.1,.23,.34,.39,metal);
  box(0,0,.42,.87,.86,.51,slate);box(0,.442,.46,.67,.034,.42,tint);
  for(let i=0;i<3;i++){box(-.03+i%2*.06,.466,.51+i*.12,.36-i*.065,.02,.022,cream);box(.055,.467,.54+i*.12,.064,.02,.036,cream)}
  box(0,0,.93,.97,.95,.054,brass)
 }else if(prop.kind==="stone"){
  turned(0,0,[[0,.46,.48],[.07,.49,.5],[.15,.37,.39],[.21,.33,.33]],stone,6);
  const points=[[-.26,.12,.22],[-.11,-.27,.22],[.24,-.15,.22],[.30,.16,.22],[.06,.32,.22]];
  const facets=[metal,slate,shade(tint,1.2),tint,shade(tint,.79)];
  for(let i=0;i<points.length;i++)triangle(points[i],points[(i+1)%points.length],[.04,.01,1],facets[i]);
  box(0,.18,.4,.18,.05,.031,teal)
 }
}
