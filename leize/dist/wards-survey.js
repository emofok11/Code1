"use strict";
// Foot contacts sampled on the full-resolution plates; runtime coordinates share the city's 1600 × 900 plane.
const wardX=x=>Math.round(x*1600/1672);
const wardY=y=>Math.round(y*900/941);
const wardXY=(x,y)=>[wardX(x),wardY(y)];
const wardPoly=points=>points.map(([x,y])=>wardXY(x,y));
function wardDoor(id,name,x,y,dest,kind="door"){return citySpot(id,name,...wardXY(x,y),kind,dest)}
function wardCitizen(id,name,frame,walkRow,route,line){
 const local={id,name,frame,walkRow,route:wardPoly(route),line};
 return {...citySpot(id,name,...local.route[0],"local"),local,index:1,pause:1,face:1}
}
const extraWards={
 southWard:{
  name:"南关渡市",sub:"外港与南关桥",art:"south-ward.webp",spawn:wardXY(850,805),
  edge:wardPoly([[596,940],[637,785],[658,723],[607,707],[417,700],[371,680],[322,662],[275,639],[198,611],[168,602],[176,578],[194,552],[229,549],[252,544],[280,539],[295,534],[330,531],[336,524],[377,522],[389,511],[395,498],[399,466],[468,463],[472,479],[505,479],[521,476],[540,476],[557,467],[589,466],[594,452],[613,455],[628,445],[638,435],[645,421],[689,414],[719,411],[745,403],[755,384],[755,349],[915,349],[918,387],[930,403],[949,411],[983,411],[990,420],[1032,415],[1043,417],[1065,415],[1078,418],[1125,422],[1132,417],[1166,423],[1183,425],[1220,431],[1259,431],[1301,427],[1349,389],[1376,362],[1419,345],[1465,308],[1481,282],[1493,268],[1557,269],[1577,289],[1559,332],[1552,366],[1564,379],[1562,392],[1533,404],[1517,426],[1479,438],[1481,455],[1452,465],[1438,487],[1432,507],[1409,526],[1417,550],[1450,561],[1494,566],[1511,578],[1558,594],[1593,602],[1569,614],[1510,618],[1450,625],[1401,640],[1357,659],[1323,685],[1290,703],[1096,700],[1057,708],[1043,721],[1086,940]]),blocks:[],
  spots:[
   wardDoor("southToSquare","南渠广场",849,868,"street"),
   wardDoor("southToEast","东堤药街",1509,309,"eastWard"),
   wardDoor("southWild","南关 · 雷泽前庭",833,374,"court","field"),
   wardDoor("southToTea","听潮茶寮",443,483,"tea"),
   wardCitizen("ferryKeeper","渡头缆工",2,4,[[1240,573],[1134,615],[955,621],[840,611]],"这道桥从前只走盐车。如今船只在灯转青时靠岸，岸上的人从北门入雷泽，沿红廊去药街。")
  ]
 },
 eastWard:{
  name:"东堤药街",sub:"百草行栈与青渠堤",art:"east-ward.webp",spawn:wardXY(735,817),
  edge:wardPoly([[543,940],[550,846],[535,834],[469,822],[249,823],[217,815],[224,775],[225,707],[237,682],[234,639],[251,608],[244,587],[215,568],[190,552],[160,530],[132,507],[162,500],[160,485],[203,484],[219,478],[246,472],[270,480],[290,471],[323,462],[341,463],[359,460],[372,435],[380,419],[368,412],[367,384],[453,380],[464,396],[481,409],[497,410],[510,414],[548,421],[578,415],[621,409],[659,403],[718,398],[752,389],[792,382],[805,365],[832,351],[868,345],[917,336],[1001,330],[1023,320],[1083,312],[1121,307],[1187,299],[1238,295],[1282,288],[1343,289],[1400,283],[1427,268],[1427,242],[1605,236],[1606,274],[1639,284],[1641,317],[1630,349],[1597,380],[1564,414],[1521,453],[1465,505],[1385,569],[1296,629],[1224,686],[1148,748],[1082,795],[1046,821],[1001,831],[956,833],[939,846],[963,940]]),
  blocks:[wardPoly([[582,554],[625,515],[696,473],[735,450],[823,413],[877,397],[950,379],[1077,355],[1128,341],[1155,330],[1230,326],[1257,324],[1269,328],[1318,324],[1325,347],[1334,360],[1284,390],[1231,414],[1175,439],[1115,467],[1053,496],[993,530],[971,555],[928,558],[746,558]])],
  spots:[
   wardDoor("eastToSouth","南关渡市",730,869,"southWard"),
   wardDoor("eastWild","东堤 · 百草药圃",1509,268,"garden","field"),
   wardDoor("eastToMarket","九尾商街后堂",423,400,"market"),
   wardCitizen("herbPorter","验草师阿簇",3,5,[[543,444],[440,486],[356,521],[324,570]],"采篮底部常夹着师父的水印药笺。带在身上辨读，有时能认出药屉后面那株未挂牌的药。")
  ]
 },
 tea:{
  name:"听潮茶寮",sub:"南关内堂",art:"tea-ward.webp",spawn:wardXY(825,779),
  edge:wardPoly([[592,940],[625,846],[522,835],[331,831],[167,831],[94,829],[103,765],[113,701],[137,690],[149,653],[155,590],[171,556],[184,522],[206,497],[240,475],[259,453],[295,432],[321,434],[352,439],[374,449],[1116,449],[1156,445],[1167,429],[1202,418],[1227,431],[1254,438],[1277,425],[1281,365],[1297,354],[1337,361],[1365,367],[1397,374],[1442,381],[1481,390],[1514,398],[1510,424],[1523,451],[1569,452],[1576,466],[1568,526],[1574,582],[1584,633],[1587,682],[1615,704],[1618,764],[1616,826],[1182,832],[1044,845],[1084,940]]),
  blocks:[
   wardPoly([[176,560],[187,545],[329,546],[343,552],[346,570],[329,577],[308,579],[306,602],[295,607],[291,627],[276,641],[207,648],[176,630],[174,610],[142,625],[139,608],[160,592],[174,589]]),
   wardPoly([[187,649],[216,643],[235,646],[236,670],[225,681],[189,683],[182,672]]),
   wardPoly([[306,614],[322,609],[343,610],[342,636],[328,648],[310,645]]),
   wardPoly([[1316,495],[1322,480],[1571,480],[1573,569],[1527,574],[1530,604],[1544,612],[1547,640],[1521,651],[1509,636],[1487,638],[1480,650],[1460,660],[1407,648],[1395,643],[1383,626],[1380,603],[1375,588],[1355,588],[1348,575],[1314,574]]),
   wardPoly([[1444,651],[1475,646],[1496,649],[1495,678],[1468,685],[1448,682]]),
   wardPoly([[1349,619],[1378,613],[1394,617],[1394,642],[1369,650],[1354,645]])
  ],
  spots:[
   wardDoor("teaToSouth","南关渡市",822,848,"southWard"),
   wardCitizen("teaMistress","掌茶人陆婆",6,null,[[802,475],[904,477],[1005,476]],"今儿的茶用铜釜余热烘香。你若要出城，北门去雷泽，东堤去百草药圃，别把两家的回程灯色记混了。")
  ]
 }
};
const extraWardForeground=(()=>{
 const lantern=(x,y,w,h)=>lamp(x*1200/1672,y*675/941,w*1200/1672,h*675/941);
 const fence=(x1,y1,x2,y2,h)=>rail(x1*1200/1672,y1*675/941,x2*1200/1672,y2*675/941,h*675/941);
 const mask=(y,points)=>foreground(y*675/941,points.map(([x,v])=>[x*1200/1672,v*675/941]));
 return {
  southWard:[lantern(632,727,54,91),lantern(1045,727,55,91),lantern(570,859,67,96),lantern(1116,858,67,93),
   ...fence(325,752,606,752,50),...fence(1066,751,1341,748,48)],
  eastWard:[lantern(514,866,61,121),lantern(943,865,61,121),lantern(687,545,53,94),lantern(946,547,52,94),
   mask(430,[[824,371],[835,347],[848,333],[861,329],[873,309],[881,289],[862,317],[881,253],[901,226],[918,222],[927,207],[945,207],[961,192],[978,197],[999,185],[1030,198],[1042,207],[1053,223],[1070,233],[1084,265],[1080,286],[1091,306],[1076,341],[1064,355],[1068,329],[1044,366],[1047,330],[1036,341],[1031,317],[1000,346],[985,365],[981,399],[992,408],[982,424],[951,427],[936,411],[939,384],[952,360],[947,353],[932,359],[928,342],[915,350],[903,346],[897,365],[895,351],[875,373],[876,353],[853,375]]),
   ...fence(218,858,485,858,43),...fence(963,857,1203,853,44)],
  tea:[lantern(572,886,62,141),lantern(1108,885,60,138),
   ...fence(85,835,521,835,86),...fence(1160,835,1611,835,86),...fence(185,562,338,562,64),...fence(1324,565,1572,563,109)]
 };
})();
function registerExtraWards(){
 for(const [id,room] of Object.entries(extraWards)){
  roomsCity[id]=room;cityArt[id]??=picture(room.art);scenery[id]=extraWardForeground[id];
  for(const spot of room.spots)locationIndex[spot.id]={area:id,spot}
 }
}
for(const x of [466,1108]){
 for(const [cx,cy,w,h] of [[x,586,87,43],[x-12,628,27,20],[x+16,544,27,20]]){
  extraWards.tea.blocks.push([[cx-w/2,cy-h/2],[cx+w/2,cy-h/2],[cx+w/2,cy+h/2],[cx-w/2,cy+h/2]])
 }
}
registerExtraWards();

// Each facade is built up from its measured front sill. The renderer samples
// the original wall/roof pixels at (x, y-z), including the spandrels of the
// city arches. The space beneath an arch and between a shop's jambs stays open.
function buildWardTriangles(area,add){
 if(!Object.hasOwn(extraWards,area))return;
 const white=[1,1,1,1],skin={texture:true};
 const xyz=(x,y,z)=>[x*1600/1672,y*900/941,z*900/941];
 function face(a,b,c,d){
  add(xyz(...a),xyz(...b),xyz(...c),white,skin);
  add(xyz(...a),xyz(...c),xyz(...d),white,skin)
 }
 function solid(l,r,y,depth,base,top){
  const n=y-depth;
  face([l,n,top],[r,n,top],[r,y,top],[l,y,top]);
  face([l,y,base],[l,y,top],[r,y,top],[r,y,base]);
  face([l,n,base],[l,n,top],[l,y,top],[l,y,base]);
  face([r,y,base],[r,y,top],[r,n,top],[r,n,base]);
  face([r,n,base],[r,n,top],[l,n,top],[l,n,base])
 }
 function slab(left,right,front,shelfWidth,depth,eaves,ridge){
  const l=left-shelfWidth,r=right+shelfWidth,n=front-depth,pitch=front-depth*.52;
  face([l,front,eaves],[left,pitch,ridge],[right,pitch,ridge],[r,front,eaves]);
  face([left,pitch,ridge],[l,n,eaves],[r,n,eaves],[right,pitch,ridge]);
  add(xyz(l,n,eaves),xyz(left,pitch,ridge),xyz(l,front,eaves),white,skin);
  add(xyz(r,front,eaves),xyz(right,pitch,ridge),xyz(r,n,eaves),white,skin);
  solid(l,r,front,depth,eaves-3,eaves)
 }
 function arch(l,r,front,depth,side,sideH,rise,topH){
  solid(l,l+side,front,depth,0,topH);solid(r-side,r,front,depth,0,topH);
  const middle=(l+r)*.5,radius=(r-l)*.5-side;
  const arc=Array.from({length:13},(_,i)=>{
   const angle=Math.PI*(1-i/12);return [middle+radius*Math.cos(angle),sideH+rise*Math.sin(angle)]
  });
  for(let i=1;i<arc.length;i++){
   const [x1,z1]=arc[i-1],[x2,z2]=arc[i];
   face([x1,front,z1],[x1,front,topH],[x2,front,topH],[x2,front,z2]);
   face([x2,front-depth,z2],[x2,front-depth,topH],[x1,front-depth,topH],[x1,front-depth,z1]);
   face([x1,front-depth,z1],[x1,front,z1],[x2,front,z2],[x2,front-depth,z2]);
   face([x1,front-depth,topH],[x2,front-depth,topH],[x2,front,topH],[x1,front,topH])
  }
 }
 if(area==="southWard"){
  arch(648,1036,393,58,101,92,113,240);
  solid(654,1031,385,61,238,260);solid(695,973,364,45,260,278);
  slab(679,1006,386,21,75,269,300);slab(721,953,351,22,66,282,308);
  // Tea-house storefront: unobstructed 82 px entrance and a two-tier tiled roof.
  solid(83,374,515,95,0,117);solid(493,520,480,65,0,100);
  solid(376,391,492,26,0,113);solid(465,487,480,26,0,111);
  slab(91,529,487,20,91,115,148);
  solid(110,521,472,97,125,207);slab(103,534,475,35,103,212,245);
  for(const [x,y] of [[1207,422],[1276,429],[1336,383],[1386,359],[1432,333]]){
   solid(x-12,x+13,y,17,0,16);solid(x-7,x+8,y-1,12,16,99)
  }
  slab(1167,1304,427,15,47,159,175);
  for(const [x,y] of [[637,725],[1048,725],[568,859],[1113,859]])solid(x-18,x+18,y,24,0,28)
 }else if(area==="eastWard"){
  arch(1329,1672,282,55,79,94,92,219);solid(1348,1670,265,43,212,238);
  solid(95,325,461,81,0,151);solid(488,726,406,84,0,109);
  solid(324,345,414,29,0,134);solid(472,492,408,24,0,133);
  solid(332,485,390,67,128,169);slab(152,640,407,28,92,229,270);
  // The terraced planting bed has a low facing wall. Its upper surface stays
  // on the ground plate so the willow and flowers are preserved at their own depth.
  face([678,549,0],[678,549,42],[966,549,42],[966,549,0]);
  face([966,549,0],[966,549,42],[1321,360,15],[1321,360,0]);
  solid(668,711,548,29,0,58);solid(924,966,548,28,0,58);
  for(const [x,y] of [[515,857],[942,857],[1199,725],[1320,603]])solid(x-13,x+15,y,22,0,32)
 }else{
  solid(356,1158,444,54,0,86);solid(354,1161,444,60,85,97);
  solid(307,351,435,39,0,314);solid(1221,1268,434,38,0,322);
  solid(349,1230,402,25,306,325);
  for(const [x,y] of [[178,650],[289,653],[1384,646],[1506,646]]){
   solid(x,x+8,y,7,0,61)
  }
  solid(174,307,646,64,56,66);solid(1380,1514,646,64,56,66);
  for(const [x,y] of [[186,677],[309,638],[1353,640],[1449,675]]){
   solid(x,x+33,y,27,31,38);solid(x,x+5,y,7,0,31);solid(x+28,x+33,y,7,0,31)
  }
  solid(184,344,566,9,43,54);solid(1318,1573,565,11,86,100);
  for(const x of [190,337,1324,1567])solid(x-4,x+4,566,9,0,x>1000?105:62)
 }
}
