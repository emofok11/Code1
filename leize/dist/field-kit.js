"use strict";
const kitArmor=[{name:"旧蓑衣",def:0},{name:"青岚护心衣",def:2},{name:"巡渠鳞甲",def:5}];
const caseTypes=[null,{name:"青鳞藏契匣",cols:2,rows:1},{name:"监造藏契匣",cols:2,rows:2}];
const kitArt=id=>'<i aria-hidden="true" class="kit-art kit-art-'+id+'"></i>';
function restoreKit(raw){
 const read=list=>Array.isArray(list)?list.filter(p=>p&&Object.hasOwn(items,p.id)&&Number.isInteger(p.qty)&&p.qty>0).map(p=>({...newPiece(p.id),qty:p.qty,x:p.x,y:p.y,rotated:!!p.rotated})): [];
 const registered=Array.isArray(raw?.registered)?raw.registered.filter(v=>v===2||v===3):[2,3].filter(v=>saved.packLevel>=v);
 const pack=raw?.pack===0||raw?.pack===1&&saved.rank||registered.includes(raw?.pack)?raw.pack:Math.min(3,Math.max(saved.packLevel,saved.rank?1:0));
 return {registered,charm:raw?.charm?.id==="charm"?newPiece("charm"):null,carry:read(raw?.carry),secure:read(raw?.secure),pack,armor:Math.min(2,raw?.armor||0),plate:!!raw?.plate,caseType:Math.min(2,raw?.caseType||0),caseForged:!!raw?.caseForged}
}
function storeStage(){return stationBuilt("store")?{name:"洞府库房",cap:144}:licensed()?{name:"云川寄库",cap:80}:saved.origin.phase?{name:"山门寄存柜",cap:48}:{name:"渔家旧木箱",cap:24}}
function canAccessStock(){
 return !run&&(atCounter("cottageChest")||saved.origin.phase>0&&(mode==="city"||mode==="den"||mode==="home"));
}
function warehouseSpace(){return kinds.reduce((n,id)=>n+Math.ceil(saved[id]/items[id].stack)*items[id].bulk,0)}
function caseGrid(){return caseTypes[saved.kit.caseType]||null}
function forbiddenCase(id){return !!packGrade(id)||["furnacePass","shrinePass"].includes(id)}
function secureHtml(){const c=caseGrid();return c?'<section class="kit-safe"><div>'+kitArt(3+saved.kit.caseType)+'<b>'+c.name+'</b><small>归魂留存</small></div>'+gridHtml("case",c,saved.kit.secure)+'</section>':""}
function depositPiece(side,p){
 if(!canAccessStock()||!p||!["bag","case","gear"].includes(side))return false;
 const it=items[p.id],used=saved[p.id],loose=Math.ceil(used/it.stack)*it.stack-used;
 const amount=Math.min(p.qty,loose+Math.max(0,Math.floor((storeStage().cap-warehouseSpace())/it.bulk))*it.stack);
 if(!amount){notify("寄存格已满，请先取出物品");return false}
 saved[p.id]+=amount;unlinkPiece(side,p,amount);return true
}
function withdraw(id){
 if(!canAccessStock()||!Object.hasOwn(items,id)||!saved[id])return false;
 let left=Math.min(items[id].stack,saved[id]);const wanted=left,list=saved.kit.carry;
 for(const p of list){if(id!==p.id)continue;const amt=Math.min(left,items[id].stack-p.qty);p.qty+=amt;left-=amt;if(!left)break}
 if(left){const p=newPiece(id),pos=firstSpace(p,currentPack(),list);if(pos){list.push({...p,...pos,qty:left});left=0}}
 saved[id]-=wanted-left;return wanted>left
}
function canFitSwap(level){
 const next=arrangePieces(saved.kit.carry,packTypes[level]);if(!next)return false;
 saved.kit.carry=next;saved.kit.pack=level;return true
}
function caseOwned(level){return level===0||(level===1?(licensed()||stage("net")==="done"):saved.kit.caseForged)}
let selectedGear="",cargoView="bag",cargoFilter="all";
const cargoTypes={all:"全部",gear:"装备",medicine:"丹药符箓",book:"功法",fish:"鱼获",pass:"凭证",material:"材料"};
function itemCategory(id){
 if(fishIconOrder.includes(id))return "fish";
 if(packGrade(id)||["charm","starDial"].includes(id))return "gear";
 if(["moss","tonic","vial","spiritMilk","vajraTalisman","earthTalisman"].includes(id))return "medicine";
 if(id==="folio"||id.endsWith("Codex"))return "book";
 if(id.endsWith("Pass")||["key","seal","note"].includes(id))return "pass";
 return "material"
}
function kitOptions(label,[field,options],value){return {label,field,options,value:String(value)}}
function gearToken(field,value){
 const icon={armor:"gear-armor",main:"book",sub:"book",artifact:"sigil",seal:"bolt",caseType:"bag",pack:"bag"};
 const art=field==="arm"?'<canvas width="70" height="50" data-arm-icon="'+value+'"></canvas>':field==="pack"?kitArt(value):inkIcon(icon[field]||"bag");
 return '<i class="gear-token" aria-hidden="true">'+art+'</i>'
}
function gearTile(slot,locked){
 const selected=slot.options.find(o=>String(o[0])===slot.value)||slot.options[0]||["","空位"];
 const caption=selected[1].split(" · ")[0];
 const inside='<small>'+slot.label+'</small>'+gearToken(slot.field,selected[0])+'<b>'+caption+'</b>';
 if(locked)return '<div class="gear-slot-card">'+inside+'</div>';
 return '<button class="gear-slot-card" data-act="gearSlot:'+slot.field+'" aria-expanded="'+(slot.field===selectedGear)+'" aria-label="更换'+slot.label+'，当前'+caption+'">'+inside+'</button>'
}
function renderGear(locked=false){
 const slots=loadoutSlots(),selected=locked?null:slots.find(s=>s.field===selectedGear);
 const options=selected?'<div class="gear-choices"><strong>选择'+selected.label+'</strong><div>'+selected.options.map(([id,label,unavailable])=>'<button class="gear-choice" data-act="wear:'+selected.field+':'+id+'" aria-pressed="'+(String(id)===selected.value)+'" '+(unavailable?"disabled":"")+'>'+gearToken(selected.field,id)+'<b>'+label+'</b><small>'+(unavailable?"未解锁":String(id)===selected.value?"已装配":"装配")+'</small></button>').join("")+'</div></div>':"";
 return '<div class="gear-tiles">'+slots.map(s=>gearTile(s,locked)).join("")+'</div>'+options+'<small>经脉承载 '+loadCost()+' / '+realm().load+'</small>'
}
function paintGearIcons(root){
 for(const c of root.querySelectorAll("[data-arm-icon]")){
  const g=c.getContext("2d");g.clearRect(0,0,c.width,c.height);
  paintHeldWeapon(g,12,31,c.dataset.armIcon==="whip"?-.76:-.28,c.dataset.armIcon,1,0)
 }
}
function loadoutSlots(){
 const k=saved.kit,p=saved.practice,licensedNow=licensed(),available=(table,ids)=>ids.map(id=>[id,table[id].name]);
 const fields=[kitOptions("兵器",["arm",licensedNow?available(arms,p.forged):[["edge","补网短刀"]]],p.arm),
 kitOptions("护具",["armor",kitArmor.map((a,i)=>[i,a.name+" · 减伤 "+a.def,i===1&&!saved.origin.phase||i===2&&!k.plate])],k.armor),
 kitOptions("主功",["main",saved.origin.phase?available(manuals,p.known):[["none","尚未引气"]]],saved.origin.phase?p.main:"none")];
 if(licensedNow){
 if(realm().slots>1)fields.push(kitOptions("副功",["sub",[["","空功位"],...available(manuals,p.known.filter(id=>id!==p.main))]],p.sub));
 fields.push(kitOptions("命器",["artifact",available(artifacts,Object.keys(artifacts)).map(([id,label])=>[id,label,id==="astrolabe"&&!p.attunedStars&&!questItems("starDial")])],p.artifact),kitOptions("符箓",["seal",Object.entries(seals).map(([id,s])=>[id,s.name+" ×"+Math.min(realm().seals,p.stock[id])])],p.seal));
 }
 fields.push(kitOptions("背包版型",["pack",packTypes.map((b,i)=>[i,b.name+" · "+b.cells+"格",!ownsPack(i)])],packLevel()),kitOptions("藏契匣",["caseType",[[0,"空匣位"],...caseTypes.slice(1).map((c,i)=>[i+1,c.name+" · "+c.cols*c.rows+"格",!caseOwned(i+1)])]],k.caseType));
 return fields
}
function openKit(){
 if(run){bagPanel();return}
 if(panelName!=="safeBag")worldAudio.foley("cloth");
 openPanel("safeBag","人物 / 随身行装",'<div id="kitRoot"></div>');drawKitPanel()
}
function openCottageChest(){
 if(!atCounter("cottageChest"))return;
 if(panelName!=="cottageStock")worldAudio.foley("wood");
 openPanel("cottageStock","渔家老屋 / 木箱",'<div id="kitRoot"></div>');drawKitPanel()
}
function stockItemsHtml(filter="all",browse=false){
 return kinds.filter(id=>saved[id]>0&&(filter==="all"||itemCategory(id)===filter)).map(id=>'<button class="kit-stockitem" data-stock="'+id+'" data-act="'+(browse?'inspectStock:':'withdraw:')+id+'">'+artTile(id)+'<b>'+artName(id)+'</b><small>×'+saved[id]+'</small></button>').join("")||'<small class="stash-empty">'+(filter==="all"?"仓库暂无物品":"此类暂无物品")+'</small>'

}
function drawKitPanel(msg=""){
 const root=$("#kitRoot");if(!root||run)return;
 if(panelName==="safeBag"){characterKit(root,msg);return}
 if(panelName!=="cottageStock"||!atCounter("cottageChest"))return;
 const k=saved.kit,used=warehouseSpace(),cap=storeStage().cap;
 const stock='<section class="cottage-stock"><div class="stock-heading"><h3>已存物资</h3><strong>'+used+' / '+cap+' 格</strong></div><meter min="0" max="'+cap+'" value="'+Math.min(cap,used)+'" aria-label="已用仓位"></meter><div class="kit-stock">'+stockItemsHtml()+'</div></section>';
 root.innerHTML='<div class="cottage-lid"><h2>渔家旧木箱</h2></div><div class="kit-cols"><section>'+bagHtml()+'</section>'+stock+'</div><p class="kit-msg" role="status">'+(msg||"点背包物品存入一叠，点箱中物品取出一叠。")+'</p><div class="modalactions">'+btn("bankAll","背包一键存入",!k.carry.length)+btn("close","合上木箱")+'</div>';
 mountInventoryArt(root)
}
function wearGear(field,v){
 const slot=loadoutSlots().find(s=>s.field===field);
 const option=slot?.options.find(o=>String(o[0])===v);
 if(!option||option[2]||run||panelName!=="safeBag")return;
 const k=saved.kit,p=saved.practice;let msg="";
 if(field==="pack"){if(!ownsPack(+v)||!canFitSwap(+v))msg="新包放不下现有物品，请先寄存。"}
 else if(field==="caseType"){if(caseOwned(+v)){const packed=+v?arrangePieces(k.secure,caseTypes[+v]):k.secure.length?null:[];if(packed){k.secure=packed;k.caseType=+v}else msg="请先清空藏契匣，再卸下或换小匣。"}}
 else if(field==="armor"){if(+v===0||+v===1&&saved.origin.phase||+v===2&&k.plate)k.armor=+v}
 else if((licensed()||field==="main"&&saved.origin.phase)&&["arm","main","sub","artifact","seal"].includes(field)){
 const trial={...p,[field]:v};if(field==="main"&&trial.main===trial.sub)trial.sub="";
 if(loadCost(trial)<=realm().load){if(field==="artifact"&&v==="astrolabe"&&!p.attunedStars){handOverItem("starDial",1);trial.attunedStars=true}Object.assign(p,trial)}else msg="经脉承载不足，已保留原配置。"
 }save();drawKitPanel(msg||"已装配 · "+option[1]);
 panel.querySelector('[data-act="gearSlot:'+field+'"]')?.focus({preventScroll:true})
}
function kitAction(a){
 if(a==="safeBag"){openKit();return true}
 const [op,id,v]=a.split(":");
 if(["safeBag","pack"].includes(panelName)){
  if(op==="cargoView"&&["bag","stock"].includes(id)||op==="cargoFilter"&&Object.hasOwn(cargoTypes,id)){
   if(op==="cargoView")cargoView=id;else cargoFilter=id;
   clearInventoryMenu();refreshInventory();return true
  }
  if(op==="inspectStock"&&saved[id]>0){
   const anchor=panel.querySelector('[data-stock="'+id+'"]');if(anchor){const r=anchor.getBoundingClientRect();itemMenu("stock",id,r.right,r.top,false,anchor)}return true
  }
 }
 if(run||!["cottageStock","safeBag"].includes(panelName))return false;
 if(panelName==="safeBag"&&op==="gearSlot"){
  selectedGear=selectedGear===id?"":id;drawKitPanel();panel.querySelector('[data-act="gearSlot:'+id+'"]')?.focus({preventScroll:true});return true
 }
 if(op==="wear"){wearGear(id,v);return true}
 if(op==="equipStock"&&canAccessStock()&&saved[id]>0){
  if(equipFieldItem("stock",{id,qty:saved[id]})){worldAudio.foley("cloth");save();drawKitPanel("已装配 · "+items[id].name)}return true
 }
 if((a==="bankAll"||a.startsWith("withdraw:"))&&!canAccessStock())return true;
 let msg="";
 if(a==="bankAll"){const before=saved.kit.carry.reduce((n,p)=>n+p.qty,0);for(const p of [...saved.kit.carry])depositPiece("bag",p);const left=saved.kit.carry.reduce((n,p)=>n+p.qty,0);msg="已存入 "+(before-left)+" 件。"+(left?"余下 "+left+" 件仍在行囊。":"")}
 else if(a.startsWith("withdraw:"))msg=withdraw(a.slice(9))?"物品已放入行囊":"行囊没有连续空格。";
 else if(a==="forgeCase"&&stationBuilt("forge")&&!saved.kit.caseForged&&saved.coins>=20&&saved.coil){saved.coins-=20;saved.coil--;saved.kit.caseForged=true;msg="监造匣铸成，可在匣位佩戴。"}
 else if(a==="forgeArmor"&&stationBuilt("forge")&&!saved.kit.plate&&saved.plate>=2&&saved.bone){saved.plate-=2;saved.bone--;saved.kit.plate=true;msg="鳞甲制成。"}
 else return false;save();drawKitPanel(msg);return true
}
