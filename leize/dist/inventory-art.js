"use strict";

const fishIcons=picture("river-fish.webp");
const fishIconOrder=["saltfish","willowDace","emberPerch","mirrorCarp","frostTrout","moonVeil"];
const fishIconCache=new Map();
fishIcons.addEventListener("load",()=>mountInventoryArt());
function fishIcon(id){
 const i=fishIconOrder.indexOf(id);
 if(i<0)return null;
 loadPicture(fishIcons);if(!fishIcons.naturalWidth)return null;
 if(!fishIconCache.has(id)){
  const out=document.createElement("canvas");out.width=96;out.height=76;
  const w=fishIcons.naturalWidth/3,h=fishIcons.naturalHeight/2;
  out.getContext("2d").drawImage(fishIcons,i%3*w,Math.floor(i/3)*h+h*.084,w,h*.79,0,0,96,76);
  fishIconCache.set(id,out);
 }
 return fishIconCache.get(id);
}
// Native aspect ratios keep a steel plate long and a bottle upright inside the grid.
const inventorySprite = (() => {
 const cache = new Map();
 const wide = {plate:64,bone:52,lens:42};
 const ink="#18262c", shadow="#36404a", iron="#526472", steel="#899b9f", silver="#cddbd4";
 const bronze="#9e6240", brass="#d5a761", cream="#f6dda0", paper="#e3d8ae";
 const pine="#326454", jade="#63b89b", mint="#c3f1d0", green="#82a85f", lime="#cedc8f";
 const wine="#793c4f", red="#cb6b63", blush="#f1ab90", indigo="#504d77", lilac="#b9a6dd", frost="#e8daf4";
 function make(id) {
  const out=document.createElement("canvas");
  const w=wide[id]||32, h=32;out.width=w;out.height=h;
  const g=out.getContext("2d"),body=document.createElement("canvas");
  body.width=w;body.height=h;
  const c=body.getContext("2d",{willReadFrequently:true});
  function rect(col,x,y,width,height){c.fillStyle=col;c.fillRect(x,y,width,height)}
  // Run-length scan conversion avoids blurred edges at the icon's native resolution.
  function poly(col,...v){
   for(let y=0;y<h;y++){
    const crossings=[];
    for(let i=0,j=v.length-2;i<v.length;j=i,i+=2){
     if((v[i+1]>y+.5)!==(v[j+1]>y+.5))crossings.push(v[i]+(y+.5-v[i+1])*(v[j]-v[i])/(v[j+1]-v[i+1]));
    }
    crossings.sort((a,b)=>a-b);
    for(let i=0;i+1<crossings.length;i+=2){
     const left=Math.ceil(crossings[i]-.5);rect(col,left,y,Math.ceil(crossings[i+1]-.5)-left,1);
    }
   }
  }
  function line(col,...v){
   for(let i=2;i<v.length;i+=2){
    let x=v[i-2],y=v[i-1];const tx=v[i],ty=v[i+1];
    const dx=Math.abs(tx-x),dy=-Math.abs(ty-y),sx=x<tx?1:-1,sy=y<ty?1:-1;
    let err=dx+dy;
    for(;;){rect(col,x,y,1,1);if(x===tx&&y===ty)break;const e=err*2;if(e>=dy){err+=dy;x+=sx}if(e<=dx){err+=dx;y+=sy}}
   }
  }
  function band(col,x,y,len){rect(col,x,y,len,1)}
  function pin(x,y){rect(ink,x,y,3,3);rect(silver,x,y,2,1);rect(steel,x,y+1,1,1)}
  switch(id){
   case "note":
    poly(bronze,7,6,24,3,28,23,23,26,9,29,5,11);
    poly(paper,7,6,23,4,26,22,22,25,10,27);
    line(cream,8,7,21,5);line("#b2a483",10,22,20,20);line("#ac9872",11,24,18,23);
    poly(pine,13,18,12,12,15,14,17,8,18,13,21,11,19,16,16,18);
    line(green,11,20,18,13);rect(wine,20,19,4,4);rect(blush,21,20,1,2);break;
   case "ore":
    poly(pine,4,23,5,13,9,11,13,15,16,5,20,2,23,7,22,14,27,11,29,14,25,24,16,29,8,27);
    poly(jade,5,14,8,12,12,18,11,24);poly(mint,15,19,18,6,20,4,21,7,17,23);
    poly("#71c8c3",19,22,24,15,27,12,27,16,23,23);poly("#61a998",6,23,13,25,24,22,18,27,11,27);
    line(cream,7,14,9,16);break;
   case "bone":
    poly("#827462",3,20,7,17,10,19,18,19,31,14,38,10,40,6,44,3,47,4,44,9,49,9,47,13,41,15,33,19,19,24,11,25,8,28,4,27,5,23);
    poly("#c3b79a",4,20,7,18,10,20,18,20,31,15,39,10,41,6,45,4,42,11,47,10,44,13,39,14,30,18,18,23,10,24,7,26,5,25,7,22);
    line("#fff0c9",7,19,11,21,18,21,32,16,39,12);line("#8ccbc9",14,22,19,22,23,20);
    line(bronze,27,16,29,18,29,19);line(cream,28,15,30,17,30,18);line(shadow,39,12,41,12,43,10);break;
   case "core":
    poly(wine,5,18,8,12,12,10,15,4,16,9,23,3,22,10,27,8,25,14,28,17,27,24,21,28,12,29,6,25);
    poly(red,7,20,10,14,17,12,22,7,20,14,24,12,23,17,26,20,23,25,17,27,10,25);
    poly(brass,10,19,15,14,18,13,20,16,23,17,22,22,17,25,12,24);
    poly(cream,17,14,16,18,21,16,17,22,14,23,16,19,12,20);line(blush,8,21,9,24,12,25);break;
   case "herb":
    line(bronze,10,28,16,19,19,9);line(cream,11,27,17,18);
    poly(pine,15,22,8,19,4,13,5,10,11,13,16,20);poly(green,5,11,11,15,15,20,9,17);
    poly(pine,16,18,14,10,17,4,20,2,21,7,20,14);poly(lime,16,12,17,6,20,3,19,8);
    poly(jade,16,20,21,13,28,11,26,17,21,19);line(mint,19,18,25,14);
    rect(brass,11,23,4,2);rect(paper,12,23,2,1);break;
   case "moss":
    poly("#614b40",3,20,7,16,11,14,17,14,20,13,25,16,28,21,27,24,20,27,10,26,4,24);
    poly(pine,4,21,6,17,11,16,12,12,17,12,19,15,22,13,26,15,26,18,29,20,26,22,19,22,15,24,8,23);
    for(const [x,y,s] of [[6,18,3],[11,15,4],[15,13,3],[18,17,4],[22,15,3],[24,19,2],[9,20,4]]){
     rect(green,x,y,s,2);rect(lime,x,y,2,1)
    }
    line(bronze,8,24,13,25,16,24);rect(cream,21,24,2,1);break;
   case "silk":
    poly("#838e9f",5,21,7,12,14,7,21,7,26,11,27,16,24,22,16,26,9,26);
    poly("#bdcdd4",6,21,8,14,15,9,21,8,25,11,25,16,22,21,15,24,9,24);
    for(let j=0;j<4;j++)line(j%2?frost:silver,7+j*3,20+j%2,12+j*3,13+j%2,16+j*2,10+j%2);
    line("#efd4a1",15,10,17,15,20,19,22,20);line(paper,21,22,25,24,28,22,29,19);break;
   case "vial":
    rect(bronze,12,3,8,4);rect(cream,12,3,7,1);rect(silver,13,7,6,4);
    poly("#5f9995",12,9,20,9,20,13,24,18,25,24,22,28,10,28,7,25,8,18,12,13);
    poly(mint,13,10,18,10,18,14,22,18,22,22,10,23,10,18,13,14);
    poly("#489da1",9,20,12,19,16,21,22,19,24,21,22,26,19,27,12,27,9,25);
    line("#edf8df",11,20,11,24,12,25);band(brass,12,10,8);rect(cream,14,11,2,2);break;
   case "lotus":
    poly(pine,3,23,9,20,18,21,26,19,29,21,23,25,14,27,7,26);
    poly(jade,5,23,11,22,16,23,22,21,27,21,20,24,13,25);
    poly(indigo,4,14,11,15,10,8,15,12,17,5,21,11,21,14,26,10,24,16,29,15,25,21,18,23,10,21);
    poly(lilac,6,15,13,17,11,10,16,15,17,7,20,12,18,18,24,12,22,18,27,16,23,20,19,21,13,21,10,19);
    line(frost,12,13,16,17,18,12);line(blush,9,17,13,20,17,20);rect(cream,16,18,4,2);break;
   case "tonic":
    poly(bronze,11,5,15,6,19,4,22,5,19,11,20,13,25,20,25,25,21,28,10,28,6,24,8,17,13,12);
    poly(red,12,5,15,7,20,5,18,11,14,11);poly("#c2855d",14,13,18,13,23,19,24,24,20,26,10,26,8,23,10,18);
    rect(cream,11,16,10,8);rect(wine,15,17,2,6);rect(wine,13,19,6,2);
    band(wine,12,11,8);line(brass,18,11,22,12,23,15);break;
   case "bolt":
    poly(iron,4,23,7,19,8,19,18,9,20,7,24,7,28,12,27,16,23,18,20,17,11,25,8,27,5,27);
    poly(steel,5,24,18,11,21,15,9,26,6,26);poly(silver,18,10,21,7,25,8,27,11,24,14,20,14);
    line(shadow,21,9,24,12);for(let j=0;j<4;j++)line(iron,8+j*2,22-j*2,10+j*2,24-j*2);break;
   case "coil":
    line(brass,4,26,6,25,8,19);line(brass,23,11,26,8,28,8);
    for(let i=0;i<5;i++){
     const x=6+i*3,y=13-i;
     poly(bronze,x,y+3,x+3,y,x+7,y,x+10,y+5,x+11,y+11,x+8,y+14,x+4,y+13,x+1,y+9);
     line(brass,x+1,y+4,x+3,y+1,x+6,y+1,x+9,y+6,x+9,y+9);
     line(cream,x+2,y+3,x+4,y+1,x+6,y+1)
    }
    for(let i=0;i<4;i++){
     const x=8+i*3,y=16-i;
     line("#794f3a",x,y,x+2,y+6,x+4,y+8);
     line(brass,x+1,y,x+3,y+5,x+4,y+6)
    }
    poly(shadow,22,12,24,12,27,16,27,20,25,21,23,19);break;
   case "plate":
    poly(shadow,3,18,45,7,60,11,60,17,17,28,3,24);
    poly(iron,3,16,45,5,60,9,59,15,16,26,3,22);
    poly(steel,4,16,45,6,57,9,16,21);poly("#708591",6,18,46,8,53,9,16,19);
    line(silver,6,16,45,6,52,8);line("#afc4c3",17,21,57,11);
    for(const [x,y] of [[10,16],[17,18],[44,8],[52,10]])rect(iron,x,y,2,1);
    line(brass,27,12,32,14,32,16);line(bronze,29,12,34,14,34,15);break;
   case "fuse":
    poly(bronze,10,4,23,4,23,9,20,11,20,22,23,23,23,27,20,29,10,29,8,26,8,23,11,21,11,10,8,8,8,5);
    rect(brass,9,4,13,4);band(cream,10,4,11);rect("#548b89",11,10,9,12);rect(mint,12,10,2,10);rect(jade,17,10,2,12);
    line(cream,15,10,16,14,14,16,17,18,16,22);rect(brass,9,23,12,4);band(cream,10,23,10);break;
   case "chip":
    for(let i=0;i<5;i++){
     rect(brass,5+i*4,4,2,23);rect(brass,3,6+i*4,25,2);
     rect(cream,5+i*4,4,1,2);rect(silver,3,6+i*4,2,1)
    }
    rect(iron,6,6,19,19);rect(pine,8,8,15,15);rect(jade,9,9,14,1);
    line(mint,10,18,10,13,13,15,15,12,15,10);line(cream,12,18,15,17,18,19,20,16,20,12);rect(lime,16,15,2,2);break;
   case "key":
    poly(bronze,3,23,15,12,15,8,19,4,24,4,29,8,28,13,24,17,19,16,15,19,16,21,13,24,11,23,9,25,8,28,5,28,3,26);
    poly(brass,4,24,17,12,17,8,20,5,24,5,27,8,26,12,23,15,19,14,13,20,14,21,13,22,11,21,7,26,5,27);
    poly(shadow,19,9,21,7,24,7,25,9,23,12,20,12);
    line(cream,5,24,17,13);rect(mint,21,8,2,2);break;
   case "seal":
    poly("#886044",9,4,23,6,22,13,19,16,21,18,19,23,20,25,16,24,15,28,12,26,9,29,7,27);
    poly(brass,10,5,21,7,20,12,17,16,19,18,17,22,18,24,15,22,14,26,12,24,8,27);
    line(wine,12,9,18,10,15,12,12,11,12,15,17,16,13,19,11,19,11,23);
    line(cream,11,7,17,8);rect(red,15,20,2,2);break;
   case "jade":
    poly(pine,4,11,9,7,12,8,15,6,21,6,24,9,25,14,28,16,27,23,22,27,13,28,8,25,6,21,7,18,11,17,14,19,13,22,17,23,21,20,21,16,18,13,11,14,8,17,4,16);
    poly(jade,5,11,9,8,13,10,16,8,21,8,23,11,23,15,26,17,25,22,21,25,14,26,10,24,8,21,9,19,12,19,11,22,14,24,18,24,23,20,22,15,18,11,11,12,7,15,5,14);
    line(mint,6,11,9,9,12,10);line(mint,15,25,19,24,23,21);
    rect(cream,9,10,2,1);line(bronze,19,8,21,5,24,3,26,4);break;
   case "lens":
    poly(bronze,2,17,8,11,14,8,23,6,31,8,39,13,39,16,32,22,24,25,16,25,9,23);
    poly(brass,3,17,9,12,16,9,24,8,31,10,37,14,31,20,24,23,16,23,9,21);
    poly(wine,7,17,13,12,19,10,25,10,31,12,33,15,28,19,23,21,16,21,11,20);
    poly(red,14,16,16,12,21,10,24,11,27,15,25,19,21,21,16,20);
    poly(cream,20,11,22,11,24,15,23,18,20,20,18,17);poly(ink,21,12,22,12,22,17,20,19);
    line(silver,7,15,13,11,19,9);rect(frost,16,13,3,2);break;
   case "pearl":
    poly("#536583",7,13,10,9,15,7,21,8,25,12,26,19,23,23,17,25,10,23,7,19);
    poly("#94b8ce",8,14,11,10,16,8,21,10,24,13,24,18,21,22,16,23,11,21,8,18);
    poly("#cddbe1",10,13,13,10,18,10,19,12,17,15,11,16);
    rect("#f6f6e3",12,11,4,2);line(lilac,12,20,16,21,20,20);
    poly(brass,5,19,9,22,15,25,22,23,27,18,26,24,20,27,12,27,7,24);
    line(cream,6,20,10,23,14,24);rect(cream,24,4,1,5);rect(cream,22,6,5,1);break;
   case "charm":
    line(red,13,9,13,5,16,2,19,4,19,7,17,10);
    poly(bronze,15,8,18,8,25,14,24,19,16,25,7,18,8,14);
    poly(brass,15,10,18,10,23,15,22,18,16,23,9,18,10,14);
    poly(pine,16,11,21,15,20,18,16,21,11,17,12,14);
    poly(cream,17,12,15,16,19,15,15,20,16,17,13,17);
    line(red,15,24,14,28,12,29);line(brass,17,24,17,28);break;
   case "fieldpack":
    line(bronze,10,13,12,6,19,4,22,6,23,12);line(cream,11,12,13,7,18,5);
    poly("#705340",5,14,12,10,22,10,27,14,26,24,21,28,8,26,5,23);
    poly("#a68059",7,15,14,12,23,12,25,15,24,23,20,26,9,24);
    poly("#c3a074",6,15,12,11,24,12,21,18,15,20,7,18);
    rect(bronze,15,16,4,7);rect(cream,15,18,4,3);rect(iron,16,19,2,1);line(paper,8,16,12,14);break;
   case "surveyPack":
    rect(shadow,11,2,11,6);rect(silver,13,3,6,1);rect(ink,13,4,7,3);
    poly(iron,7,8,11,5,22,5,26,9,26,25,22,28,9,28,6,24);
    rect(pine,9,9,15,16);rect(jade,9,7,14,4);rect("#9cd2b0",10,7,11,1);
    rect(bronze,5,15,4,9);rect(brass,5,15,3,2);rect(bronze,23,15,4,9);rect(brass,24,15,3,2);
    rect("#557d76",11,16,11,8);band(mint,12,16,8);rect(bronze,12,8,2,10);rect(bronze,20,8,2,10);rect(cream,12,12,2,2);rect(cream,20,12,2,2);
    rect(steel,10,25,13,2);break;
   case "vaultPack":
    rect(bronze,11,3,11,5);rect(cream,12,3,9,1);rect(ink,13,5,7,3);
    poly(shadow,4,10,8,7,24,7,28,11,28,25,24,28,7,28,4,25);
    rect(iron,6,10,20,15);rect("#849299",8,9,16,3);rect(shadow,8,13,16,10);
    rect(bronze,7,9,3,17);rect(brass,7,9,2,17);rect(bronze,22,9,3,17);rect(brass,22,9,2,17);
    poly(brass,11,18,16,14,21,18,16,22);poly(pine,13,18,16,16,19,18,16,20);rect(mint,15,17,2,2);
    for(const [x,y] of [[5,9],[24,9],[5,23],[24,23]])pin(x,y);break;
   case "floatwood":
    poly(bronze,3,20,6,13,22,7,28,10,27,17,10,24,5,24);poly(brass,6,16,22,10,25,11,10,19);poly(paper,10,12,13,11,17,20,14,22);break;
   case "saltfish":
    poly(steel,3,8,10,13,17,9,24,11,29,16,24,21,15,23,10,19,3,25,5,17);poly(silver,10,16,20,14,27,16,20,20,13,20);rect(ink,23,13,2,2);break;
   case "rootPearl":
    poly(indigo,3,16,8,8,16,4,25,8,29,17,24,25,15,29,6,23);poly(lilac,7,16,12,9,20,8,25,15,21,22,13,24);poly(frost,10,14,15,9,19,10,13,16);rect(mint,19,19,4,3);break;
   case "reedBook": case "thunderCodex": case "mirrorCodex": case "furnacePass": case "shrinePass": case "folio": poly(paper,5,8,20,5,26,9,24,25,9,27);rect(red,7,10,4,15);for(let i=0;i<3;i++)rect(iron,14,11+i*4,7-i,1);break;
   case "nerve": poly(indigo,2,19,9,8,19,4,30,12,21,23,9,27);poly(lilac,6,18,12,10,23,9,18,19,10,22);rect(frost,12,12,7,2);break;
   case "hide": poly(wine,6,5,15,9,24,6,22,14,26,23,17,21,10,29,9,20,4,16);poly(blush,9,11,16,13,21,10,18,18,11,22);break;
   default: return null;
  }
  // One pixel of dark edging keeps pale and dark items readable over every rarity colour.
  for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]])g.drawImage(body,x,y);
  g.globalCompositeOperation="source-in";g.fillStyle=ink;g.fillRect(0,0,w,h);
  g.globalCompositeOperation="source-over";g.drawImage(body,0,0);
  return out;
 }
 return function get(id){const fish=fishIcon(id);if(fish)return fish;if(!cache.has(id))cache.set(id,make(id));return cache.get(id)};
})();

function mountInventoryArt(root=document){
 for(const node of root.querySelectorAll("canvas[data-item-art]")){
  const image=inventorySprite(node.dataset.itemArt);
  if(!image||node.dataset.paintedItem===node.dataset.itemArt)continue;
  node.width=image.width;node.height=image.height;
  node.getContext("2d").drawImage(image,0,0);
  node.dataset.paintedItem=node.dataset.itemArt;
 }
}
