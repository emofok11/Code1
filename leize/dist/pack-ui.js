"use strict";
const artTile=id=>'<canvas data-item-art="'+id+'" aria-hidden="true"></canvas>';
function gridPiece(p,side,index=-1,seen=true,identifying=false){
 const it={...items[p.id],...pieceSize(p)},css='grid-column:'+(p.x+1)+' / span '+it.w+';grid-row:'+(p.y+1)+' / span '+it.h;
 if(!seen&&identifying)return '<div class="sealed-piece identifying" style="'+css+'" role="progressbar" aria-label="正在辨识此物品" aria-valuemin="0" aria-valuemax="100"><i class="scan-lens" aria-hidden="true"></i></div>';
 if(!seen)return '<div class="sealed-piece" style="'+css+'" aria-label="未辨识物品">◇</div>';
 const name=it.name,title=name+" · "+grades[it.tier]+" · "+it.w+"×"+it.h+" 格 · "+(p.qty||1)+"/"+it.stack+" · "+itemLore(p.id)+" "+it.use;
 const number=side==="chest"&&index<9?'<kbd>'+(index+1)+'</kbd>':'';
 return '<button type="button" class="cargo-piece" style="'+css+';--grade:'+gradeColors[it.tier]+'" data-piece="'+p.uid+'" data-side="'+side+'" aria-label="'+title+'" data-item="'+p.id+'">'+number+(p.qty>1?'<i class="stack-badge">×'+p.qty+'</i>':"")+'<i class="piece-art'+(p.rotated?' turned':'')+'">'+artTile(p.id)+'</i><span>'+name+'</span></button>'
}
function gridHtml(side,grid,entries,seen=entries.length){
 return '<div class="cargo-grid" data-grid="'+side+'" style="--cols:'+grid.cols+';--rows:'+grid.rows+'">'+(grid.mask||[]).flatMap((line,y)=>[...line].map((v,x)=>v==="."?'<i class="cargo-void" aria-hidden="true" style="grid-column:'+(x+1)+';grid-row:'+(y+1)+'"></i>':"")).join("")+entries.map((p,i)=>p.taken?'':gridPiece(p,side,i,i<seen,side==="chest"&&i===seen)).join("")+'</div>'
}
function bagHtml(filter="all"){
 const pack=currentPack(),gear=run?run.charm:saved.kit.charm;
 const slot=gear?gridPiece({...gear,x:0,y:0},"gear"):'<span class="empty-gear">护符位</span>';
 const entries=sideEntries("bag"),matches=entries.filter(p=>itemCategory(p.id)===filter);
 const grid=filter==="all"?gridHtml("bag",pack,entries):matches.length?'<div class="filtered-bag">'+matches.map(p=>gridPiece(p,"bag")).join("")+'</div>':'<small class="stash-empty">行囊中暂无此类物品</small>';
 return '<div class="cargo-heading"><span class="cargo-emblem">'+kitArt(packLevel())+'</span><div><small>随身装具</small><h3>'+pack.name+'</h3></div><strong>'+sideEntries("bag").reduce((n,p)=>n+items[p.id].bulk,0)+'<i> / '+capacity()+' 格</i></strong></div>'+
 grid+('<div class="cargo-gear"><div class="gear-slot" data-grid="gear">'+slot+'</div><div><b>'+(gear?'避雷护符':'护符未佩戴')+'</b><small>'+(gear?'每次受击减伤 3 点':'可将护符拖入装备位')+'</small></div><div class="cargo-meds">回春丹 ×'+(run?run.meds:saved.meds)+'</div></div>')+secureHtml()
}
function cargoHint(){return '<p class="cargo-hint">点选战利品快速装包 · 拖动摆放 · 拖动时 R 旋转 · 右键或长按查看操作</p>'}
function drawSearch(){
 const n=run?.search;if(!n)return;
 if(inventoryPointer?.dragging){inventoryPaintPending=true;return}
 const tray=$("#searchTray");tray.hidden=false;
 tray.style.setProperty("--tray-cols",n.grid.cols+currentPack().cols);
 tray.style.setProperty("--wide-cols",Math.max(n.grid.cols,currentPack().cols));
 $("#searchName").textContent=n.title;
 $("#searchSlots").innerHTML=gridHtml("chest",n.grid,n.slots,n.seen);
 $("#linkedBag").innerHTML=bagHtml();mountInventoryArt(tray);
 const tip=inventoryMenu,old=tip?.anchor;
 if(old&&!old.isConnected){
  const current=[...tray.querySelectorAll(".cargo-piece")].find(b=>b.dataset.side===old.dataset.side&&b.dataset.piece===old.dataset.piece);
  if(current){tip.anchor=current;current.setAttribute("aria-describedby",tip.id);tip.reposition()}
  else clearInventoryMenu()
 }
 updateIdentification(n)
}
function updateIdentification(n){
 const next=n.slots[n.seen],delay=next?identifySeconds[items[next.id].tier]:0;
 const progress=next?Math.min(1,n.elapsed/delay):1;
 const tile=$("#searchSlots .identifying");
 if(tile){
  const pct=Math.round(progress*100);
  tile.style.setProperty("--progress",pct+"%");tile.setAttribute("aria-valuenow",pct)
 }
 $("#searchCount").textContent=next?"":n.taken?"容器已搜空":"辨识完成";
 $("#searchSpace").textContent=n.seen+" / "+n.slots.length
}
function drawBagPanel(){
 const root=$("#packView");if(!root||!run)return;
 root.innerHTML=folioTitle("人物行装","行动中 · 穿戴锁定")+characterColumns(bagHtml(cargoFilter),true)+cargoHint()+'<p class="cargo-worth">战利品估值 '+totals(run.bag,"value")+' 灵铢　·　灵压 '+pressure()+'</p>'+
 '<details class="pack-path"><summary>背包装具 · 获取途径</summary>'+packTypes.map(p=>'<p><b>'+p.name+'　'+p.cells+' 格</b><br>'+p.source+'</p>').join("")+'</details>';
 mountInventoryArt(root);paintGearIcons(root)
}
function refreshInventory(){if(run?.search)drawSearch();if(!run&&["safeBag","cottageStock"].includes(panelName))drawKitPanel();if(modal.open&&panelName==="pack")drawBagPanel()}
let inventoryPointer=null,inventoryPaintPending=false,inventoryMenu=null;
function clearInventoryMenu(){inventoryMenu?.anchor?.removeAttribute("aria-describedby");inventoryMenu?.remove();inventoryMenu=null}
function cancelInventoryPointer(){
 const p=inventoryPointer;if(!p)return;
 clearTimeout(p.hold);p.ghost?.remove();document.querySelector(".cargo-preview")?.remove();
 inventoryPointer=null;document.body.classList.remove("sorting-cargo")
}
function dismissInventoryControls(){clearInventoryMenu();cancelInventoryPointer();inventoryPaintPending=false}
const tipKeys={rotate:"R",use:"U",equip:"U",split:"S",drop:"X",bank:"F",return:"F",take:"F",secure:"H"};
function itemActions(side,p){
 const it=items[p.id],acts=[];
 if(side==="stock"){
  if(!canAccessStock())return [];
  const result=[["withdraw","取出一叠","F"]];
  if(p.id==="charm"&&!saved.kit.charm||packGrade(p.id))result.push(["equipStock","装配","U"]);
  return result
 }
 if(side!=="bag")acts.push(["take",side==="gear"?"卸下收回":"放入背包"]);
 if(canAccessStock()&&side!=="gear")acts.push(["bank","存入"+(panelName==="cottageStock"?"旧木箱":storeStage().name)]);
 if(side==="bag"&&run?.search)acts.push(["return","放回容器"]);
 if(run&&["moss","tonic","vial","note"].includes(p.id))acts.push(["use",p.id==="note"?"辨读药笺":"使用一份"]);
 if((p.id==="charm"||packGrade(p.id))&&side!=="gear")acts.push(["equip","装备"]);
 if(it.w!==it.h&&side!=="gear")acts.push(["rotate","旋转"]);
 if(side!=="case"&&caseGrid()&&!forbiddenCase(p.id))acts.push(["secure","放入藏契匣"]);
 if(side==="bag"&&p.qty>1)acts.push(["split","拆出一份"]);
 if(run&&side==="bag")acts.push(["drop","放下一份"]);
 const taken=new Set();
 return acts.map(([act,label])=>{let k=tipKeys[act];if(taken.has(k))k="";taken.add(k);return [act,label,k]})
}
function itemMenu(side,uid,x,y,preview=false,anchor=null){
 const p=side==="stock"?{id:uid,qty:saved[uid]}:findInventoryPiece(side,uid);
 if(!p?.qty||!items[p.id])return;
 clearInventoryMenu();const it=items[p.id],menu=document.createElement("div"),size=pieceSize(p);
 menu.className="cargo-menu relic-tip";menu.id="itemDescription";menu.dataset.preview=String(preview);
 menu.setAttribute("role",preview?"tooltip":"dialog");menu.setAttribute("aria-label",it.name);menu.style.setProperty("--rarity",gradeColors[it.tier]);
 inventoryMenu=menu;menu.anchor=anchor;
 if(anchor)anchor.setAttribute("aria-describedby",menu.id);
 const actions=itemActions(side,p),pack=packGrade(p.id),gear=run?run.charm:saved.kit.charm;
 const lore=itemLore(p.id);
 menu.innerHTML='<div class="tip-head"><div><small>'+grades[it.tier]+' · '+({bag:"行囊",case:"藏契匣",gear:"已佩戴",chest:"战利品",stock:"仓库"}[side])+'</small><h3>'+it.name+'</h3></div>'+artTile(p.id)+'</div><div class="tip-stats"><span>估值 <b>'+it.value+' 灵铢 / 件</b></span><span>占格 <b>'+size.w+' × '+size.h+'</b></span><span>数量 <b>'+p.qty+(side==="stock"?"":" / "+it.stack)+'</b></span></div><p class="tip-use">'+it.use+'</p>'+(lore!==it.use?'<p class="tip-lore">'+lore+'</p>':'');
 if(pack||p.id==="charm")menu.insertAdjacentHTML("beforeend",'<details class="tip-compare"><summary>对比当前装备 <kbd>Alt</kbd></summary><p>'+(pack?currentPack().name+' '+currentPack().cells+' 格 → '+packTypes[pack].name+' '+packTypes[pack].cells+' 格':(gear?'已佩戴避雷护符 · 减伤 3':'当前无护符 · 装备后每次受击减伤 3 点'))+'</p></details>');
 const rail=document.createElement("div");rail.className="tip-actions";
 for(const [act,label,key] of actions){
  const node=document.createElement(preview?"span":"button");node.innerHTML=(key?"<kbd>"+key+"</kbd>":"")+label;
  if(!preview)node.type="button";
  node.dataset.tipKey=key;
  node.onclick=()=>{clearInventoryMenu();if(act==="withdraw"||act==="equipStock")kitAction(act+":"+uid);else if(act==="return")inventoryAction("move",side,uid,"chest");else inventoryAction(act,side,uid)};
  rail.append(node)
 }
 menu.append(rail);
 if(!preview){const done=document.createElement("button");done.className="tip-close";done.textContent="×";done.setAttribute("aria-label","关闭物品说明");done.onclick=clearInventoryMenu;menu.append(done)}
 (modal.open?modal:document.body).append(menu);mountInventoryArt(menu);
 const position=()=>{const r=menu.getBoundingClientRect(),a=menu.anchor?.getBoundingClientRect();
  const right=a?a.right+8:x+12,left=a?a.left-r.width-8:x-r.width-12;
  menu.style.left=Math.max(5,Math.min(innerWidth-r.width-5,right+r.width<innerWidth?right:left))+"px";
  menu.style.top=Math.max(5,Math.min(preview&&a?a.top:y,innerHeight-r.height-5))+"px"};
 position();menu.reposition=position;menu.addEventListener("toggle",position,true);
 if(!preview)menu.querySelector("button")?.focus({preventScroll:true})
}
window.addEventListener("resize",()=>inventoryMenu?.reposition());
function previewItem(e){
 if(inventoryPointer||inventoryMenu?.dataset.preview==="false"||e.pointerType==="touch")return;
 const anchor=e.target.closest?.(".cargo-piece,.kit-stockitem");if(!anchor||inventoryMenu?.anchor===anchor)return;
 const r=anchor.getBoundingClientRect();
 itemMenu(anchor.dataset.side||"stock",anchor.dataset.piece?Number(anchor.dataset.piece):anchor.dataset.stock||anchor.dataset.act.slice(9),r.right,r.top,true,anchor)
}
document.addEventListener("pointerover",previewItem);document.addEventListener("focusin",previewItem);
function leavePreview(e){if(inventoryMenu?.dataset.preview==="true"&&inventoryMenu.anchor?.contains(e.target)&&!inventoryMenu.anchor.contains(e.relatedTarget))clearInventoryMenu()}
document.addEventListener("pointerout",leavePreview);document.addEventListener("focusout",leavePreview);
function openBagPiece(b,x,y){
 if(panelName==="cottageStock"&&b.dataset.side==="bag"){
  inventoryAction("bank","bag",Number(b.dataset.piece));return;
 }
 menuFor(b,x,y)
}
function menuFor(button,x,y){itemMenu(button.dataset.side,Number(button.dataset.piece),x,y,false,button)}
document.addEventListener("contextmenu",e=>{
 const b=e.target.closest(".cargo-piece");if(!b)return;e.preventDefault();cancelInventoryPointer();menuFor(b,e.clientX,e.clientY)
});
document.addEventListener("pointerdown",e=>{
 if(inventoryMenu&&!inventoryMenu.contains(e.target))clearInventoryMenu();
 const b=e.target.closest(".cargo-piece");if(e.button!==0||!b)return;
 cancelInventoryPointer();const rect=b.getBoundingClientRect(),root=b.closest("[data-grid]");
 const cell=root.clientWidth/(sideGrid(root.dataset.grid).cols);
 const p=inventoryPointer={pointer:e.pointerId,side:b.dataset.side,uid:Number(b.dataset.piece),x:e.clientX,y:e.clientY,ox:Math.floor((e.clientX-rect.left)/cell),oy:Math.floor((e.clientY-rect.top)/cell),button:b,dragging:false};
 if(e.pointerType!=="mouse")p.hold=setTimeout(()=>{if(p===inventoryPointer&&!p.dragging){p.longPress=true;menuFor(b,p.x,p.y)}},480)
});
function destinationAt(p,x,y){
 const root=document.elementFromPoint(x,y)?.closest("[data-grid]");if(!root)return null;
 const target=root.dataset.grid,rect=root.getBoundingClientRect();
 if(target==="gear")return {target,root,pos:{x:0,y:0},valid:p.side!=="gear"&&!(run?run.charm:saved.kit.charm)&&findInventoryPiece(p.side,p.uid)?.id==="charm"};
 const grid=sideGrid(target);
 if(!grid)return null;
 const cellX=root.clientWidth/grid.cols,cellY=root.clientHeight/grid.rows;
 const pos={x:Math.floor((x-rect.left-root.clientLeft)/cellX)-p.ox,y:Math.floor((y-rect.top-root.clientTop)/cellY)-p.oy};
 const source=findInventoryPiece(p.side,p.uid);if(!source)return null;const item={...source,rotated:p.turn?!source.rotated:source.rotated};pos.rotated=!!item.rotated;
 return {target,root,pos,valid:!(target==="case"&&forbiddenCase(item.id))&&(fits(item,pos.x,pos.y,grid,sideEntries(target))||!!matchingStack(item,sideEntries(target),pos,target==="chest"?run.search.seen:sideEntries(target).length))}
}
document.addEventListener("pointermove",e=>{
 const p=inventoryPointer;if(!p||p.longPress||p.pointer!==e.pointerId)return;
 if(!p.dragging&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<5)return;
 if(!p.dragging){
  clearTimeout(p.hold);p.dragging=true;document.body.classList.add("sorting-cargo");
  p.ghost=document.createElement("div");p.ghost.className="cargo-ghost";p.ghost.textContent=items[findInventoryPiece(p.side,p.uid).id].name;(modal.open?modal:document.body).append(p.ghost)
 }
 p.ghost.style.transform="translate("+e.clientX+"px,"+e.clientY+"px)";
 p.clientX=e.clientX;p.clientY=e.clientY;document.querySelector(".cargo-preview")?.remove();
 const dest=destinationAt(p,e.clientX,e.clientY);if(!dest)return;
 const original=findInventoryPiece(p.side,p.uid),item=pieceSize({...original,rotated:p.turn?!original.rotated:original.rotated}),preview=document.createElement("div");
 if(dest.pos.x<0||dest.pos.y<0||dest.pos.x+item.w>(sideGrid(dest.target).cols)||dest.pos.y+item.h>(sideGrid(dest.target).rows))return;
 preview.className="cargo-preview"+(dest.valid?"":" blocked");preview.style.gridColumn=(dest.pos.x+1)+" / span "+item.w;preview.style.gridRow=(dest.pos.y+1)+" / span "+item.h;dest.root.append(preview)
});
document.addEventListener("pointerup",e=>{
 const p=inventoryPointer;if(!p||p.pointer!==e.pointerId)return;
 const dest=p.dragging?destinationAt(p,e.clientX,e.clientY):null;
 cancelInventoryPointer();
 if(p.dragging&&dest?.valid)inventoryAction("move",p.side,p.uid,dest.target,dest.pos);
 if(!p.dragging&&!p.longPress){
  if(p.side==="chest")inventoryAction("take",p.side,p.uid);
  else openBagPiece(p.button,e.clientX,e.clientY)
 }
 if(inventoryPaintPending){inventoryPaintPending=false;if(run?.search)drawSearch()}
});
document.addEventListener("pointercancel",()=>{cancelInventoryPointer();if(inventoryPaintPending){inventoryPaintPending=false;if(run?.search)drawSearch()}});
document.addEventListener("click",e=>{
 const b=e.target.closest(".cargo-piece");if(!b||e.detail!==0)return;
 const r=b.getBoundingClientRect();if(b.dataset.side==="chest")inventoryAction("take","chest",Number(b.dataset.piece));else openBagPiece(b,r.left,r.bottom)
});
window.addEventListener("keydown",e=>{
 if(e.key.toLowerCase()==="r"&&inventoryPointer?.dragging){
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  const p=inventoryPointer;p.turn=!p.turn;[p.ox,p.oy]=[p.oy,p.ox];
  document.dispatchEvent(new PointerEvent("pointermove",{pointerId:p.pointer,clientX:p.clientX,clientY:p.clientY}));return
 }
 if(inventoryMenu){
  const tip=inventoryMenu;
  if(tip.anchor&&!tip.anchor.isConnected){clearInventoryMenu();return}
  if(e.key==="Alt"&&tip.querySelector("details")){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){const d=tip.querySelector("details");d.open=!d.open;tip.reposition()}return}
  const btn=[...tip.querySelectorAll("[data-tip-key]")].find(a=>a.dataset.tipKey&&a.dataset.tipKey===e.key.toUpperCase());
  if(btn&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)btn.click();return}
 }
 if(inventoryMenu&&e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();clearInventoryMenu();return}
 if(!e.target.closest?.(".cargo-piece"))return;
 if(e.key==="ContextMenu"||(e.shiftKey&&e.key==="F10")){e.preventDefault();const r=e.target.getBoundingClientRect();menuFor(e.target,r.left,r.bottom)}
},true);

