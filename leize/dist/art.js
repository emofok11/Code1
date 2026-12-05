"use strict";
const Art=(()=>{
 const cache={},units={};
 for(const k of ["player","bull","hound","rival","fox","grazer","stalker"]){
  const img=picture("unit-"+k+".png");units[k]=img;img.addEventListener("load",()=>mount())
 }
 function make(kind){
  const c=document.createElement("canvas"); c.width=48;c.height=48;const g=c.getContext("2d");
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
  const poly=(color,...v)=>{g.fillStyle=color;g.beginPath();for(let i=0;i<v.length;i+=2)g[i?"lineTo":"moveTo"](v[i],v[i+1]);g.closePath();g.fill()};
  const line=(color,w,...v)=>{g.strokeStyle=color;g.lineWidth=w;g.beginPath();for(let i=0;i<v.length;i+=2)g[i?"lineTo":"moveTo"](v[i],v[i+1]);g.stroke()};
  const dark="#172827",jade="#62d8af",light="#c2f6dc",gold="#c99654",cream="#f9da94",steel="#718d88";
  if(kind==="gun"||kind==="sword"){
   g.translate(24,24);g.rotate(kind==="gun"?-.55:-.9);g.translate(-24,-24);
   if(kind==="gun"){
    poly(dark,2,23,9,20,16,21,18,17,32,17,32,20,45,20,45,25,29,28,26,32,19,31,19,37,15,37,14,28,2,31);
    poly(gold,3,24,14,21,16,24,11,26,3,28);rect(16,19,15,8,steel);rect(18,21,12,3,jade);rect(30,21,14,3,light);rect(29,19,4,7,gold);rect(39,19,3,7,gold);poly("#a98152",15,27,20,27,18,35,15,35);rect(16,17,8,2,cream);rect(23,26,5,3,gold)
   }else{
    poly(dark,4,19,11,18,15,16,39,17,45,22,39,28,11,29,5,26);
    poly("#68533b",5,21,11,19,36,18,42,22,36,26,10,28,5,25);rect(10,19,24,3,cream);rect(9,24,28,2,gold);rect(15,21,17,2,jade);rect(10,18,3,10,gold);rect(33,17,4,10,gold);poly(light,15,15,35,11,41,11,37,14,18,17);poly(steel,16,29,38,29,41,30,17,32)
   }
  }else if(kind==="pill"){
   rect(18,8,12,4,gold);rect(19,12,10,5,cream);poly(dark,17,15,31,15,32,20,38,26,38,36,32,41,16,41,10,36,10,27,16,20);poly("#476458",18,18,30,18,31,22,35,27,35,35,30,38,17,38,13,34,13,27);poly(jade,16,26,25,23,32,26,33,33,28,36,18,36,15,32);rect(18,17,12,3,gold);rect(22,23,6,13,cream);rect(18,27,14,4,cream);rect(15,25,2,7,light)
  }else if(kind==="crystal"||kind==="core"){
   const col=kind==="core"?gold:jade,gl=kind==="core"?cream:light;
   poly(dark,5,34,9,18,18,23,23,5,31,13,32,21,38,15,43,24,35,37,21,42);
   poly(col,9,32,11,20,20,26,18,36);poly(gl,19,31,24,8,29,14,27,34);poly(col,27,34,30,14,33,21,30,35);poly(gl,32,33,38,18,40,23,35,34);poly("#48796b",7,34,21,38,37,32,32,38,19,40)
  }else if(kind==="chest"){
   poly(dark,3,18,29,13,44,19,44,34,18,40,3,33);poly("#526955",5,19,29,15,41,20,17,26);poly("#395b52",5,21,17,27,17,36,5,31);poly("#25463d",19,27,41,21,41,32,19,37);line(gold,2,10,19,24,24,24,35);line(jade,2,20,29,39,24);rect(27,25,4,4,cream)
  }else if(kind==="bull"||kind==="hound"){
   const big=kind==="bull",metal=big?"#557d86":"#69757a",gl=big?"#83ffe9":"#ffb17d";
   poly("#101e23",3,15,8,15,12,20,18,15,30,15,36,19,40,15,46,15,44,25,39,28,37,34,37,40,31,40,31,33,24,35,18,33,16,40,10,40,9,33,5,31);
   poly(metal,7,21,13,22,18,17,29,17,36,21,41,18,40,26,34,31,24,32,12,30);poly("#2a434a",10,29,19,22,30,21,34,27,28,33,17,32,12,37);
   for(let i=0;i<5;i++){rect(15+i*4,19+(i%2),3,4,i%2?steel:gold);rect(16+i*4,23,2,2,gl)}
   poly(metal,4,24,9,20,17,23,18,29,12,32,6,30);poly(cream,8,23,4,19,3,12,6,15,10,19);poly(gold,13,22,15,17,16,11,19,13,18,20);rect(6,25,4,2,gl);rect(6,29,5,2,steel);rect(11,35,4,3,metal);rect(32,35,4,3,metal);line(gold,2,38,22,42,18,44,10);
   if(big){poly("#6fd7ca",18,18,17,11,21,14,22,7,25,14,29,9,29,16);rect(23,18,3,3,cream)}
  }else{
   const rival=kind==="rival",cloak=rival?"#8d4951":"#496d66",scarf=rival?"#e6a267":"#71e7bc";
   poly("#112022",9,42,12,29,16,24,14,15,19,10,28,9,33,15,33,22,37,26,40,39,33,37,31,46,25,46,24,36,21,46,14,46,15,38);
   poly(cloak,15,26,20,24,28,24,34,27,37,37,29,34,25,39,20,35,12,40);
   poly("#739287",16,25,22,22,20,30,16,34,12,36);poly("#294642",26,25,31,24,34,28,32,36,27,33);
   rect(18,34,5,6,"#36474a");rect(26,34,5,7,"#29363a");rect(16,40,6,4,"#5b5143");rect(26,40,6,4,"#625743");
   poly("#cfaa82",18,16,29,15,31,19,28,24,22,25,18,21);rect(19,18,3,2,dark);rect(26,18,3,2,dark);rect(21,22,6,2,"#895e4c");poly(scarf,16,23,24,25,31,22,30,26,23,28,19,27,11,32,4,31,13,28);
   poly("#192b2a",14,16,15,12,21,8,29,9,34,15,35,18,27,15,21,16,17,19);poly("#4b5c50",16,14,20,10,28,11,31,14,25,13,19,16);
   rect(22,7,7,4,dark);rect(23,5,5,3,steel);rect(22,9,8,2,gold);rect(24,27,3,7,gold);rect(19,33,11,2,"#9f8457");line(cream,2,28,32,39,25);line(jade,1,30,32,41,24);rect(30,29,3,4,steel)
  }
  return c;
 }
 function get(k){
  if(units[k]){
   const image=displayPicture(units[k]);if(pictureReady(image))return image;
   loadPicture(firstPicture(units[k]),"auto")
  }
  return cache[k]||(cache[k]=objectArt(k)||make(k))}
 function mount(root=document){root.querySelectorAll("canvas[data-art]").forEach(c=>{c.width=c.height=48;const im=get(c.dataset.art),g=c.getContext("2d"),scale=48/Math.max(im.width,im.height);g.drawImage(im,(48-im.width*scale)/2,(48-im.height*scale)/2,im.width*scale,im.height*scale)})}
 return{get,mount}
})();
