"use strict";
const packTypes=[
 {name:"行脚布袋",cols:4,rows:3,art:"fieldpack",source:"雾溪村开局自带的渔家布包"},
 {name:"金丹袖囊",cols:4,rows:4,art:"fieldpack",source:"金丹渡劫成功后解锁"},
 {name:"巡渠背囊",cols:5,rows:4,art:"surveyPack",source:"九尾货栈购置，或搜索行脚背囊与散修行囊"},
 {name:"监造行箱",cols:6,rows:5,art:"vaultPack",source:"洞府锻炉制作，或在机造坊监造密库中寻找"}
];
const packGrade=id=>({surveyPack:2,vaultPack:3}[id]||0);
const packMasks=[["####","####","####"],[".###.","#####","#####",".###."],[".####.","######","######",".####."],[".#####.","#######","######.","#######",".#####."]];
packTypes.forEach((p,i)=>{p.mask=packMasks[i];p.cols=p.mask[0].length;p.rows=p.mask.length;p.cells=p.mask.join("").replaceAll(".","").length});
function ownsPack(i){return i===0||i===1&&saved.rank>0||(saved.kit?.registered?saved.kit.registered.includes(i):i>=2&&i<=saved.packLevel)}
function packLevel(){return run?.fieldPack||saved.kit.pack}
function pieceSize(p){const {w,h}=items[p.id];return p.rotated?{w:h,h:w}:{w,h}}
function sideGrid(side){return side==="bag"?currentPack():side==="case"?caseGrid():side==="gear"?{cols:1,rows:1}:run?.search?.grid}
function sideEntries(side){return side==="bag"?(run?.pieces||saved.kit.carry):side==="case"?saved.kit.secure:run?.search?.slots||[]}
function arrangePieces(list,grid){const placed=[];for(const p of list.slice().sort((a,b)=>items[b.id].bulk-items[a.id].bulk)){const pos=firstSpace(p,grid,placed);if(!pos)return null;placed.push({...p,...pos})}return placed}
function currentPack(){return packTypes[packLevel()]}
let nextPieceId=0;
function newPiece(id){return {id,qty:1,uid:++nextPieceId,taken:false,x:-1,y:-1}}
function fits(piece,x,y,grid,entries){
 const it=pieceSize(piece);
 if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x+it.w>grid.cols||y+it.h>grid.rows)return false;
 if(grid.mask)for(let j=y;j<y+it.h;j++)for(let i=x;i<x+it.w;i++)if(grid.mask[j][i]!== "#")return false;
 return !entries.some(p=>{
  if(p.uid===piece.uid||p.taken||p.x<0)return false;
  const other=pieceSize(p);return x<p.x+other.w&&x+it.w>p.x&&y<p.y+other.h&&y+it.h>p.y
 })
}
function firstSpace(piece,grid,entries){
 for(const rotated of [!!piece.rotated,!piece.rotated]){
  const probe={...piece,rotated};for(let y=0;y<grid.rows;y++)for(let x=0;x<grid.cols;x++)if(fits(probe,x,y,grid,entries))return {x,y,rotated};
 }
 return null
}
function prepareContainer(n){
 n.grid??={cols:5,rows:3};
 for(const p of n.slots){
  if(!p.uid)Object.assign(p,newPiece(p.id),{taken:!!p.taken});
  if(p.taken||p.x>=0)continue;
  let pos=firstSpace(p,n.grid,n.slots);
  while(!pos){n.grid.rows++;pos=firstSpace(p,n.grid,n.slots)}
  Object.assign(p,pos)
 }
}
function removeCarried(id,uid,count=1){
 if(!run||!run.bag[id])return false;
 const i=run.pieces.findIndex(p=>p.id===id&&(!uid||p.uid===uid));
 if(i>=0){const p=run.pieces[i];if(p.qty>count)p.qty-=count;else run.pieces.splice(i,1)}
 run.bag[id]=Math.max(0,run.bag[id]-count);return true
}
function findInventoryPiece(side,uid){
 if(side==="bag"||side==="case"&&caseGrid())return sideEntries(side).find(p=>p.uid===uid);
 if(side==="gear"){const charm=run?run.charm:saved.kit.charm;return charm?.uid===uid?charm:null}
 if(!run)return null;
 const n=run.search;if(side!=="chest"||!n||dist(run.p,n)>radius)return null;
 return n.slots.slice(0,n.seen).find(p=>!p.taken&&p.uid===uid)
}
function unlinkPiece(side,p,count=1){
 if(side==="stock"){saved[p.id]-=count;return}
 if(side==="case"||side==="bag"&&!run){const list=sideEntries(side);if(count<p.qty)p.qty-=count;else list.splice(list.indexOf(p),1)}
 else if(side==="bag")removeCarried(p.id,p.uid,count);
 if(side==="gear"){if(run)run.charm=null;else saved.kit.charm=null}
 if(side==="chest"){if(p.qty>count)p.qty-=count;else p.taken=true;run.search.taken=run.search.slots.every(s=>s.taken)}
}
function matchingStack(p,list,at,seen=list.length){
 return list.slice(0,seen).find(s=>!s.taken&&s.uid!==p.uid&&s.id===p.id&&s.qty<items[s.id].stack&&(!at||(at.x>=s.x&&at.x<s.x+pieceSize(s).w&&at.y>=s.y&&at.y<s.y+pieceSize(s).h)))
}
function insertPiece(target,p){
 if(target==="case"||target==="bag"){sideEntries(target).push(p);if(run&&target==="bag")run.bag[p.id]+=p.qty;return}
 const n=run.search,empty=n.slots.findIndex((s,i)=>i<n.seen&&s.taken);
 if(empty>=0)n.slots[empty]=p;else{n.slots.splice(n.seen,0,p);n.seen++}n.taken=false
}
function placePiece(side,p,target,at){
 if(target==="gear")return p.id==="charm"&&equipFieldItem(side,p);
 const n=run?.search,bag=target!=="chest",grid=sideGrid(target),entries=sideEntries(target);if(!grid||target==="case"&&forbiddenCase(p.id))return false;
 let left=p.qty||1,changed=false;
 // A pointed drop merges only at that cell. A quick pickup fills every partial stack first.
 if(at||side!==target){
  for(let dst=matchingStack(p,entries,at,bag?entries.length:n.seen);dst&&left;dst=matchingStack(p,entries,at,bag?entries.length:n.seen)){
   const amt=Math.min(left,items[p.id].stack-dst.qty);unlinkPiece(side,p,amt);dst.qty+=amt;if(run&&target==="bag")run.bag[p.id]+=amt;left-=amt;changed=true;
   if(at||!left)return true
  }
 }
 const pos=at||firstSpace(p,grid,entries);
 if(!pos||!fits({...p,...pos},pos.x,pos.y,grid,entries)){notify(changed?"已补齐现有叠组，其余物品留在原处。":pos?"此处已有物品或超出格线":"没有相连的空格容纳"+items[p.id].name);return changed}
 if(side===target){Object.assign(p,pos);return true}
 unlinkPiece(side,p,left);insertPiece(target,{...newPiece(p.id),qty:left,rotated:!!p.rotated,...pos});return true
}
function splitStack(side,p){
 if(side!=="bag"||p.qty<2)return false;
 const one=newPiece(p.id),pos=firstSpace(one,currentPack(),sideEntries("bag"));
 if(!pos){notify("拆分需要额外的连续空格");return false}
 p.qty--;sideEntries("bag").push({...one,...pos});return true
}
function equipFieldItem(side,p){
 if(side==="gear"||side==="stock"&&(!canAccessStock()||!saved[p.id]))return false;
 const level=packGrade(p.id);
 if(level){
  if(!run){
   if(ownsPack(level)){if(!canFitSwap(level))return false;return true}
   const rest=saved.kit.carry.filter(piece=>side!=="bag"||piece!==p||p.qty>1);
   const arranged=arrangePieces(rest,packTypes[level]);if(!arranged)return false;
   if(side==="bag"&&p.qty>1)arranged.find(piece=>piece.uid===p.uid).qty--;
   unlinkPiece(side,p);saved.kit.carry=arranged;saved.kit.pack=level;
   saved.kit.registered.push(level);saved.packLevel=Math.max(level,saved.packLevel);return true
  }
  if(level<=packLevel()){notify("当前背包的容量已达到这个等级");return false}
  const contents=arrangePieces(run.pieces.filter(v=>v!==p),packTypes[level]);if(!contents){notify("请先腾出适合新版型的连续格");return false}
  unlinkPiece(side,p);run.pieces=contents;run.fieldPack=level;notify("已展开"+packTypes[level].name+"，撤离后登记版型");return true
 }
 if(p.id!=="charm")return false;
 const wearer=run||saved.kit;if(wearer.charm){notify("护符位已有装备");return false}
 unlinkPiece(side,p);wearer.charm=newPiece(p.id);notify("避雷护符已佩戴 · 受击减伤 3");return true
}
function useFieldItem(side,p){
 if(p.id==="note"){
  if(run.clue){notify("本局药笺已辨读");return false}
  const cache=run.rooms.garden?.nodes.find(n=>n.concealed);if(!cache){notify("此地没有与药笺相应的药师藏匣");return false}
  cache.concealed=false;run.clue=cache.title;notify("药笺显字："+cache.title)
 }else{
  const gain={vial:40,moss:18,tonic:48}[p.id];if(!gain)return false;
  const spirit=p.id==="vial",stat=spirit?"qi":"hp",limit=spirit?qiMax():hpMax;
  if(run.p[stat]>=limit){notify(spirit?"灵力充盈":"气血充盈");return false}
  run.p[stat]=Math.min(limit,run.p[stat]+gain+(!spirit&&saved.origin.root==="wood"?6:0));if(!run.search)pose(run.p,"heal",.8);notify(items[p.id].name+"已使用")
 }
 unlinkPiece(side,p);return true
}
function dropPiece(side,p){
 if(side!=="bag")return false;
 let n=run.nodes.find(a=>a.dropped&&dist(a,run.p)<32);
 if(!n){n=createContainer("supply",run.p.x,run.p.y,[],"遗落包裹");n.slots=[];n.opened=true;n.dropped=true;run.nodes.push(n)}
 unlinkPiece(side,p);
 const pile=n.slots.find(s=>!s.taken&&s.id===p.id&&s.qty<items[p.id].stack);
 if(pile)pile.qty++;else n.slots.push(newPiece(p.id));
 n.seen=n.slots.length;n.taken=false;prepareContainer(n);return true
}
function inventoryAction(act,side,uid,target,at){
 const p=findInventoryPiece(side,uid);if(!p)return false;
 let done=false;
 if(act==="rotate"){
  const grid=sideGrid(side),list=sideEntries(side),probe={...p,rotated:!p.rotated};
  if(grid&&side!=="gear"){let pos=null;if(fits(probe,p.x,p.y,grid,list))pos={x:p.x,y:p.y};
   else for(let y=0;!pos&&y<grid.rows;y++)for(let x=0;x<grid.cols;x++)if(fits(probe,x,y,grid,list)){pos={x,y};break}
   if(pos){Object.assign(p,pos,{rotated:probe.rotated});done=true}else notify("转向后没有连续空格")}
 }
 if(act==="secure")done=placePiece(side,p,"case");
 if(act==="bank"&&!run)done=depositPiece(side,p);
 if(act==="split")done=splitStack(side,p);
 if(act==="take")done=placePiece(side,p,"bag");
 if(act==="move")done=placePiece(side,p,target,at);
 if(act==="equip")done=equipFieldItem(side,p);
 if(act==="use")done=useFieldItem(side,p);
 if(act==="drop")done=dropPiece(side,p);
 if(done){
  if(act==="use")worldAudio.foley(({note:"paper",moss:"leaves",vial:"ceramic",tonic:"paper"})[p.id]);
  else if(act==="equip")worldAudio.foley(p.id==="vaultPack"?"iron":p.id==="surveyPack"?"cloth":"crystal");
  else beep(640+items[p.id].tier*45,.07);if(!run||side==="case"||target==="case"||act==="secure")save();refreshInventory();if(run)updateHud()}
 return done
}
function upgradeRow(level,place){
 const p=packTypes[level],ready=ownsPack(level);
 const folded=level===2?"surveyPack":"vaultPack";
 const available=saved[folded]>0||(level===2?saved.coins>=100:saved.plate>=2&&saved.coil>=2&&saved.chip>=1);
 const price=saved[folded]>0?"展开库存折叠包":level===2?"购置 · 100 灵铢":"制作 · 铁板×2、线圈×2、算片×1";
 return row(p.art==="vaultPack"?"vault":"satchel",p.name+" · "+p.cells+" 格",p.source,btn(place+":"+level,ready?"已配发":price,ready||!available))
}
function obtainPack(level){
 if(![2,3].includes(level)||ownsPack(level))return false;
 const folded=level===2?"surveyPack":"vaultPack";
 if(saved[folded]>0)saved[folded]--;
 else if(level===2&&saved.coins>=100)saved.coins-=100;
 else if(level===3&&saved.plate>=2&&saved.coil>=2&&saved.chip>=1){saved.plate-=2;saved.coil-=2;saved.chip--}
 else return false;
 saved.packLevel=Math.max(saved.packLevel,level);if(!saved.kit.registered.includes(level))saved.kit.registered.push(level);save();return true
}

