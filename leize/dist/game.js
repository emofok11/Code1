"use strict";
const $=s=>document.querySelector(s);
const frame=$("#frame"),world=$("#world"),radar=$("#radar"),rg=radar.getContext("2d");
let ctx=world.getContext("2d");
 const modal=$("#modal"),panel=$("#panel"),terrain=picture("ruins.webp");
const W=1600,H=900;
const gate={x:444,y:785},altar={x:798,y:474};
const pools=[{x:648,y:553,w:85,h:29},{x:1046,y:517,w:97,h:31}];
function wet(a){return run?.room==="court"&&pools.some(v=>((a.x-v.x)/v.w)**2+((a.y-v.y)/v.h)**2<1)}
const sects=[["雷泽武修","磁轨剑阵","剑阵重击周围目标，并打断其攻势。"],["昆仑正宗","应龙鳞盾","展开四秒鳞盾，抵挡攻击与落雷。"],["青丘秘脉","九尾幻形","隐形四秒并加速，可脱离追猎。"]];
const names=Object.fromEntries(Object.entries(items).map(([k,it])=>[k,it.name])),kinds=Object.keys(items);
const launchParams=new URLSearchParams(location.search);
const requestedSlot=history.state?.journeySlot||launchParams.get("slot");
const startData=readStorySlot(requestedSlot);
const loadingManual=!!startData&&requestedSlot.startsWith("manual-");
let key=startData&&!loadingManual?storyKey(requestedSlot):"";
let savingEnabled=false,lastSnapshot="",lastSaveAt=startData?.savedAt;
const defaults={...emptyBag(),coins:0,rank:0,weapon:0,injury:0,wear:0,meds:0,sect:0,packLevel:0,carryCharm:false,runs:0,wins:0,bosses:0,trial:false,pending:false,prologuePending:false,sound:true};
let saved={...defaults,origin:readOrigin(null,false),practice:readPractice(null),story:readStory(null)},saveOK=true;
{
 const raw=startData||{};
 saved.estate=readEstate(raw);
 saved.origin=storyOrigin(raw);
 saved.story=readStory(raw.story);
 saved.practice=readPractice(raw.practice);
 for(const k in defaults){
  if(typeof defaults[k]==="boolean")saved[k]=typeof raw[k]==="boolean"?raw[k]:defaults[k];
  else if(Number.isSafeInteger(raw[k])&&raw[k]>=0)saved[k]=raw[k];
 }
 saved.sect%=3;saved.rank=Math.min(2,saved.rank);saved.weapon=Math.min(3,saved.weapon);
 if(licensed())restoreLoadout();
 else{
  saved.practice.known=saved.origin.phase?["breath"]:[];
  saved.practice.main=saved.origin.phase?"breath":"scan";
  saved.practice.sub="";
 }
}
function save(){
 if(!key||!savingEnabled)return;
 saveOK=writeCheckpoint(key);
 $("#saveState").textContent=saveOK?"已自动存档":"自动存档失败 · 仅在内存中";updateCharacterHud()
}
saved.kit=restoreKit(startData?.kit);
saved.angling=readAngling(startData?.angling);
const hpMax=100,qiMax=()=>saved.origin.phase===0?0:(licensed()?100+25*saved.rank-10*saved.injury:38)+(saved.origin.root==="water"?12:0),capacity=()=>currentPack().cells;
const interrupted=saved.pending;
if(interrupted){if(licensed()){saved.injury=Math.min(3,saved.injury+1);saved.wear=Math.min(3,saved.wear+1)}saved.pending=false}
let mode="home",run=null,panelName="",last=performance.now(),time=0,view={s:1,x:0,y:0,w:1,h:1},width=1,height=1;
const keys=new Set();let joy={x:0,y:0},aimAt=null,noticeTimer;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function inside(x,y){return onFloor(x,y,activeFloor())}
function move(ob,dx,dy){
 if(Math.abs(dx)+Math.abs(dy)>.05)ob.heading=Math.atan2(dy/.61,dx);
 const dest={x:ob.x+dx,y:ob.y+dy},floor=activeFloor();
 if(clearLine(ob,dest,floor)){ob.x=dest.x;ob.y=dest.y;return}
 if(dx&&clearLine(ob,{x:dest.x,y:ob.y},floor))ob.x=dest.x;
 if(dy&&clearLine(ob,{x:ob.x,y:dest.y},floor))ob.y=dest.y
}
function notify(msg){const packStatus=document.querySelector("#packView .cargo-hint");if(modal.open&&panelName==="pack"&&packStatus)packStatus.textContent=msg;$("#notice").textContent=msg;$("#notice").classList.add("show");clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$("#notice").classList.remove("show"),2600)}
function beep(f=420,d=.09,type="sine",v=.05){worldAudio.effect(f,d,type,v)}
function resetInput(){guardUp();keys.clear();joy={x:0,y:0};$("#stick i").style.transform=""}
function closePanel(){
 if(panelName==="title")return;
 if(panelName==="fishing"){fishing=null;if(run)updateHud()}
 if(panelName==="loadMenu"&&!key){journeyTitle();return}
 if(panelName==="prologue"&&saved.prologuePending){saved.prologuePending=false;save()}
 endConversation();dismissInventoryControls();if(modal.open)modal.close();panelName="";resetInput();last=performance.now();displayQuestUpdate()
}
function openPanel(id,code,html){
 if(run?.defeatAt!=null)return;
 if(panelName==="fishing"&&id!=="fishing")fishing=null;
 const prevAction=modal.open&&folioId[id]&&id===panelName?document.activeElement?.dataset.act:"";
 if(modal.open&&id!==panelName)dismissInventoryControls();
 if(run?.search)endSearch();resetInput();if(id!=="dialogue")endConversation();panelName=id;modal.dataset.panel=id;updateFolioHeader(id);modal.setAttribute("aria-label",code);$("#modalcode").textContent=code;panel.innerHTML=html;Art.mount(panel);if(!modal.open)modal.showModal();
 if(prevAction)modal.querySelector('[data-act="'+CSS.escape(prevAction)+'"]:not(:disabled)')?.focus({preventScroll:true});
 modal.scrollTop=0
}
function setMode(m){mode=m;document.body.dataset.phase=saved.origin.phase;document.querySelector('nav [data-act="city"]').lastChild.textContent=licensed()?"云川主城":"寒溪河谷";setTechExpanded(false);document.body.dataset.mode=m;$("#hudBag").dataset.act=m==="raid"?"pack":"safeBag";if(m==="home")chooseApproach(approach);
 document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("selected",b.dataset.act===(m==="den"?"forge":m==="city"?"city":"home")));resetInput();updateHome()}
function updateHome(){updateCharacterHud();$("#soundIcon").setAttribute("href",saved.sound?"#sound":"#mute");const audioButton=$("#soundIcon").closest("button");audioButton.setAttribute("aria-pressed",String(saved.sound));audioButton.title=saved.sound?"静音":"开启游戏声音";audioButton.setAttribute("aria-label",audioButton.title);$("#footercenter").textContent=mode==="raid"?"WASD 移动 · Q 近斩 · G 开火 · F 交互 · Esc 暂停":"山海勘探局 · 禁区行动终端"}
const icon=k=>'<canvas class="itempic" data-art="'+k+'"></canvas>';
function row(art,title,desc,action=""){return '<div class="listrow">'+icon(art)+'<div class="desc"><b>'+title+'</b><small>'+desc+'</small></div>'+action+'</div>'}
function btn(act,t,disabled=false){return '<button class="minor" data-act="'+act+'" '+(disabled?"disabled":"")+'>'+t+'</button>'}
function help(){if(!licensed()){
 openHelp("寒溪河谷 / 行走与谋生","<h2>先把渔网补好</h2><p>在雾溪村找头顶金色感叹号的岑婆。走近她会触发初次交谈。选择委托话题后，可接受委托。从芦花渡木桥步行下滩，在网筐旁按 F 搜索，点物品装包。</p><p>沿原路走过芦花渡木桥即可带货回村，也可在西南摆渡灯旁按 F 等候撤离。回村后可直接把背包里的任务物品交给委托人。老屋木箱可寄存其余物资。Q 挥刀，Shift 招架，1 用药；练气后 Z 吐纳。按 B 整理行囊，L 查任务，N 展开九州舆图，M 查附近去处。</p>"+btn("close","继续行走"));return}
 if(mode==="city"){openHelp("云川 / 行走指南",'<h2>云川通行指南</h2><p>按 WASD 或方向键走动，靠近人物或门牌按 F。点选目的地也会沿可走道路前往。触屏可用摇杆和交互按钮。</p><p>调查官岑照在神兽管理局接案厅。与她交谈后选择「接受委托」。按 L 查看任务，按 M 查找居民与建筑。完成后回委托人处交付。</p><p>南关北门通雷泽，东堤石拱通药圃。穿过门槛可进入室内。普通野外步行往返；站厅的禁炉、镜宫专列需对应车票。成功撤离后按 B 将行囊物资寄存。</p>'+(saved.origin.legacy?'<p><a class="minor" href="?start=story">从雾溪村序章开始</a></p>':'')+btn("close","返回街区"));return}
 openHelp("FIELD MANUAL / 操作指南",'<h2>禁区生存手册</h2><p>靠近容器按 F 蹲下翻找，再按 F 或移动即可起身。品级越高，辨识越久。同类材料可自动补叠；右键看物志和上限，拖到同类堆可合并。点选或按对应数字可以快速装包，也可以将物品拖到连续空格，右键或长按选择使用、装备或转移。搜索时禁区时间照常流逝，遇敌可立即离开。打开行囊可放下占位太大的物资。返回入口的碧色撤离阵，按 F 并留在阵内，倒计时结束即可带出战利品。随时都可以提前撤离。</p><div class="controlgrid">'+[["WASD","方向移动"],["G","开火 · Tab 切换目标"],["F","搜刮／结阵"],["空格","鲲鹏跃迁"],["V","道统神通"],["1","服用回春丹（搜索时为拾取）"],["B / U","人物行装／武学"],["L / J","任务手册／经脉"],["N / M","九州舆图／区域路线"],["Esc","暂停行动"]].map(a=>'<div><kbd>'+a[0]+'</kbd>'+a[1]+'</div>').join("")+'</div><h3>出城、行猎与封境</h3><p>南渠广场向南进入渡市，北关步行到前庭，东堤药街石拱通药圃。靠近建筑门槛即可走进，或点门牌寻路。野外容器可搜，异兽稀材较少。找罗栓接护路悬赏，或在站台购入专用车票；天鼓禁炉和九尾镜宫的大妖分别有 22%、18% 概率掉落整本极品秘籍，必须活着带回才能研习。票在登车时验销。</p><h3>斗法与破招</h3><p>Q 连按三式，E 挑空后可接爪刃、雷经或御剑。按住 Shift 向正面架盾，受击前一瞬起盾可招架回灵。大妖脚下的线形、圆盘和空心环显示下一招的命中范围。Z / X 施放主副功，C 御命器，R 用符；G 开火，Tab 轮换锁敌。修行阵盘内可整备。</p><h3>追猎与渡劫</h3><p>夔牛在北门附近游荡，脚下出现红圈时跃迁躲避。击败它后搜索遗骸取得妖丹。积水中的目标会受到额外雷伤，连续开火会引发积水落雷。高灵压会引来更远处的敌人，也会延长撤离读条。</p><p>洞府可用妖丹和雷灵晶备齐渡劫供物。下一局在中央金色渡劫台开启仪式，留在阵域并避开落雷，完成筑基至金丹的突破。</p><p>探索时镜头跟随人物，剧情交谈时切入固定机位。按住鼠标右键拖动可环绕或改变俯仰，滚轮可拉近拉远；触屏可双指拖动或捏合。◎ 恢复当前区域的默认距离。用 WASD 行走，鼠标左键朝指针方向挥刀，可空挥或连续点击接三式斩。靠近人物、物件后按 F 交互。</p><div class="modalactions">'+btn("close",mode==="raid"?"返回行动":"返回整备区")+'</div>')
}

function codex(){fieldGuide()}
const bagWeight=()=>run?run.pieces.reduce((n,p)=>n+items[p.id].bulk,0):0;
const pressure=()=>run?totals(run.bag,"heat")+(run.trial||run.advanced?25:0)+Math.max(0,loadCost()-4)*2+Math.ceil(run.duel?.pressure||0):0;
function pack(){bagPanel()}
function pause(){if(mode!=="raid"||modal.open||!run.p.hp)return;openPanel("pause","EXPEDITION / 已暂停",'<h2>行动暂停</h2><p>禁区时间已冻结。放弃行动会损失本局物资，并留下道伤和法宝破损。</p><div class="modalactions"><button class="primary" data-act="close">继续行动</button>'+btn("help","操作指南")+btn("abandon","放弃本局")+'</div>')}
function mob(kind,x,y){const health=({bull:320,fox:295,echofox:1,grazer:42,stalker:85,rival:82})[kind]||52;return{kind,x,y,hp:health,max:health,cool:1.5,stun:0,flash:0,face:1,walk:0,homeX:x,homeY:y,seed:Math.random()*6}}
function start(expedition=""){
 if(run)return;
 previousFieldProgress="";const origin=mode==="city"?city.area:null;
 const entry=expedition||(mode==="den"?"court":approach),j=Object.hasOwn(journeys,expedition)?journeys[expedition]:null;
 if(expedition&&(!j||!licensed()||panelName!=="fixture"||!atCounter("board")||!saved[j.ticket]||!railService().boarding))return;
 if(!expedition&&(Object.hasOwn(journeys,entry)||!Object.hasOwn(roomLayout,entry)))return;
 if(!licensed()&&entry!=="reedbank"){notify("须先取得山门通行灯");return}
 if(entry==="southShoal"&&stage("snowSound")!=="done"){notify("先向白泠交付北原风标记录，陆栖才能复航。");return}
 if(mode==="den"&&!stationBuilt("depart")){foundationPanel("depart");return}
 if(j)saved[j.ticket]--;closePanel();const extra=Math.min(3,saved.meds);run={p:{x:478,y:746,heading:1.40,hp:hpMax,qi:qiMax(),face:1,walk:0},time:300,room:"court",power:false,bag:emptyBag(),pieces:[],charm:null,fieldPack:0,meds:2+extra+Number(stage("clinic2")==="done"),trial:j?false:saved.trial,clock:0,kills:0,fire:0,skill:0,dash:0,guard:0,hidden:0,inv:1.8,goal:null,channel:null,rite:null,hazards:[],fx:[],pop:[],noise:0,storm:7,bossDown:false,harvested:0,flash:0,
 rooms:buildRooms(),mobs:[],nodes:[],search:null};
 if(entry==="reedbank"){run.returnArea="village";run.p.x=388;run.p.y=687}if(j)prepareExpedition(run,expedition);startPractice(run,entry);run.returnArea=entry==="reedbank"?"village":j?"station":entry==="garden"||entry==="forest"?"eastWard":"southWard";
 run.returnArea=origin||run.returnArea;run.pieces=saved.kit.carry;saved.kit.carry=[];for(const p of run.pieces)run.bag[p.id]+=p.qty;
 if(saved.kit.charm){run.charm=saved.kit.charm;saved.kit.charm=null}
 else if(saved.carryCharm&&saved.charm>0){saved.charm--;run.charm=newPiece("charm")}
 run.nodes=run.rooms.court.nodes;run.mobs=run.rooms.court.mobs;
 $("#areaName").textContent=roomNames.court;$("#mapSector").textContent="LEIZE / 01";
 saved.meds-=extra;if(!j)saved.trial=false;saved.pending=true;saved.runs++;save();aimAt=null;setMode("raid");if(entry!=="court")enterRoom(entry,"court",!!j);beep(612,.2);notify(run.trial?"供物已就位 · 前往中央金色渡劫台按 F":"靠近容器按 F 翻找，点选或按数字键装包 · M 查看路线");updateHud()
}
function finish(success,reason,walkingHome=false){
 if(mode!=="raid"||(run.defeatAt!=null&&success))return;const r=run;endSearch();if(success){saved.kit.carry=r.pieces;if(r.fieldPack){saved.kit.pack=r.fieldPack;if(!saved.kit.registered.includes(r.fieldPack))saved.kit.registered.push(r.fieldPack)}if(r.charm)saved.kit.charm=r.charm;saved.packLevel=Math.max(saved.packLevel,r.fieldPack);if(!(walkingHome&&r.room==="northRidge"&&!r.harvested&&!r.kills&&!r.windStep))saved.wins++;if(r.trial)saved.trial=true}else if(licensed()){saved.injury=Math.min(3,saved.injury+1);saved.wear=Math.min(3,saved.wear+1)}
 if(success){if(r.windStep===3)recordFact("windLog",false);if(r.valveLog)recordFact("valveLog",false);settleHunt(r);riverSettlement(r)}if(!(walkingHome&&r.room==="northRidge"&&!r.harvested&&!r.kills&&!r.windStep))settlePractice(success,r);storyExtract(success,r);saved.pending=false;save();run=null;enterCity(success&&roomsCity[r.returnArea]?r.returnArea:r.room==="reedbank"?"village":"station");if(!r.defeatAt)beep(success?810:155,.3);$("#notice").classList.remove("show");
 if(walkingHome){notify(reason);return}
 const safeReport=caseGrid()?(saved.kit.secure.map(p=>items[p.id].name+" ×"+p.qty).join("、")||"空匣"):"";
 const gearReport=[r.charm?"避雷护符":"",r.fieldPack?packTypes[r.fieldPack].name:""].filter(Boolean).join("、");
 openPanel("result",success?"EXTRACTION / 行动结算":"SIGNAL LOST / 行动结算",'<h2>'+(success?"成功撤离":"神识回归")+'</h2><p>'+reason+'</p><div class="stock">'+(owned(r.bag).map(k=>'<span>'+names[k]+' <b>'+(success?"+":"−")+r.bag[k]+'</b></span>').join("")||"未携带物资")+'</div>'+(safeReport?'<p>藏契匣留存 · '+safeReport+'</p>':"")+(r.newWitness?'<p>发现隐藏见证 · '+r.newWitness+'</p>':'')+(gearReport?'<p>'+(success?"随身装备已带回 · ":"随身装备遗落 · ")+gearReport+'</p>':"")+'<div class="resultstat">'+(success?"神魂感悟 +"+raidInsight(r)+"　":"")+'击退 '+r.kills+' 个目标　 搜索 '+r.harvested+' 处　 坚持 '+Math.floor(300-r.time)+' 秒</div><p>'+(!licensed()?(success?"物资已带回。带着行囊去找委托人即可交付，剩余物资可留在老屋木箱。":"摆渡人带你回了村，浅滩的货物遗失了。"):success?"物资已带回行囊，可直接向委托人交付。按 B 整理其余物品。":"随身物资遗落在禁区。道伤与剑匣破损可在洞府恢复。")+'</p><div class="modalactions"><button class="primary" data-act="close">继续行走</button>'+btn("safeBag","整理行囊与藏契匣")+(licensed()?btn("forge",saved.estate.owned?"前往洞府":"查看洞籍"):"")+'</div>')
}
function getTargets(m){const r=run;if(m.innerDemon)return [r.p];if(r.duel.lure&&dist(m,r.duel.lure)<280)return [r.duel.lure];if(m.kind==="rival")return [...r.mobs.filter(a=>a!==m&&a.hp>0&&a.kind!=="rival"),...(r.hidden>0?[]:[r.p])];return [...(r.hidden>0?[]:[r.p]),...r.mobs.filter(a=>a.kind==="rival"&&a.hp>0)]}
function fx(a,b,color){run.fx.push({x:a.x,y:a.y-20,tx:b.x,ty:b.y-19,color,life:.18})}
function pop(a,msg,color){
 const last=run.pop.filter(v=>Math.abs(v.x-a.x)<48&&v.t>.55);if(last.length>=3)last[0].t=Math.min(last[0].t,.25);
 run.pop.push({x:a.x+(last.length%3-1)*14,y:a.y-48-(last.length%3)*12,msg,color,t:.9})
}
function hit(m,amount,player=true){
 if(m.hp<=0||m.innerDemon&&!player)return;if(player&&isGreatBeast(m))m.alertUntil=run.clock+7;m.hp=Math.max(0,m.hp-amount);m.flash=.22;impactFeedback(m);if(player)pop(m,"−"+amount,"#fff3c3");
 if(!m.hp){if(player&&!m.innerDemon&&m.kind!=="echofox"){run.kills++;roadKills(run,m)}if(m.innerDemon)return;if(run.room==="reedbank"){run.nodes.push(riverCorpse(m));return}if(wildLoot(m))return;if(m.kind==="bull"){run.bossDown=true;saved.bosses++;save();const corpse=createContainer("bull",m.x,m.y,run.expedition||Math.random()<.55?["bone","core"]:["bone"]);run.nodes.push(corpse);notify("夔牛已倒下 · 靠近遗骸搜取灵材");rareBossDrop(run,corpse)}else run.nodes.push(createContainer(m.kind==="rival"?"rival":"beast",m.x,m.y))}
}
function hurt(n,source=null){const r=run;if(!r.p.hp||r.inv>0||r.guard>0)return;n=blockDamage(n,source);if(!n)return;if(panelName==="fishing"){closePanel();notify("溪兽惊动了鱼群，你收起竹竿。")}n=Math.max(1,n-(r.charm?3:0)-kitArmor[saved.kit.armor].def);r.p.hp=clamp(r.p.hp-n,0,100);r.flash=.35;r.duel.swing=null;endSearch();pose(r.p,"hurt",r.p.hp ? .24 : .84);pop(r.p,"−"+n,"#ffac97");impactFeedback(r.p,true);
 if(!r.p.hp){r.defeatAt=r.clock+.82;r.goal=null;r.slide=null;r.channel=null;r.p.moving=false;resetInput();updateHud()}}
function fire(target=null){if(!licensed())return;
 const r=run;if(!r?.p.hp||r.fire>0||r.duel.block||r.duel.lock>0)return;
 let m=target||((r.target?.hp>0&&r.mobs.includes(r.target)&&groundDistance(r.target,r.p)<340)?r.target:null)||r.mobs.filter(a=>a.hp>0&&combatSight(r.p,a)).sort((a,b)=>dist(a,r.p)-dist(b,r.p))[0];
 if(m&&!combatSight(r.p,m)){notify("目标在实体掩体后 · 可沿侧路绕行");return}
 if(m)r.target=m;const reach=320;if(m&&groundDistance(m,r.p)>reach)m=null;endSearch();pose(r.p,"fire",.28);r.fire=.34;r.hidden=0;r.noise=Math.min(20,r.noise+1.6);worldAudio.foley("bolt",.80);
 if(m){r.p.heading=Math.atan2((m.y-r.p.y)/.61,m.x-r.p.x);r.p.face=m.x>r.p.x?1:-1;fx(r.p,m,"#b3ffe4");hit(m,17+saved.weapon*4+(wet(m)?6:0));if(m.hp>0&&[saved.practice.main,saved.practice.sub].includes("thunder")&&resonance("thunder")){m.marks=(m.marks||0)+1;if(m.marks>=3){m.marks=0;hit(m,12);breakCast(m,.42);pop(m,"雷印","#a2edff");r.noise=Math.min(20,r.noise+2)}}if(m.hp>0&&Math.random()<.2){let chain=r.mobs.find(a=>a!==m&&a.hp>0&&dist(a,m)<118);if(chain){fx(m,chain,"#86d9ff");hit(chain,10)}}}
 else{const a=aimAt||{x:r.p.x+r.p.face*200,y:r.p.y-15};let dx=a.x-r.p.x,dy=a.y-r.p.y,l=Math.hypot(dx,dy)||1;fx(r.p,{x:r.p.x+dx/l*230,y:r.p.y+dy/l*230},"#6abaa7")}
}
function ability(){if(!licensed())return;const r=run;if(!combatReady())return;if(r.skill>0||r.p.qi<24){notify(r.skill>0?"神通重启中":"灵力不足");return}endSearch();pose(r.p,"cast",.75);r.p.qi-=24;r.skill=6+saved.wear*1.3;worldAudio.foley(["edge","shell","phantom"][saved.sect]);if(saved.sect===0){r.mobs.filter(a=>inReach(r.p,a,245)).forEach(a=>{fx(r.p,a,"#ffe291");hit(a,44);breakCast(a,1)});notify("磁轨剑阵 · 范围压制")}else if(saved.sect===1){r.guard=4;notify("应龙鳞盾 · 四秒护身")}else{r.hidden=4;notify("九尾幻形 · 匿踪疾行")}}
function impulse(){let dx=Number(keys.has("d"))-Number(keys.has("a"))+joy.x,dy=Number(keys.has("s"))-Number(keys.has("w"))+joy.y;const a=spatial3D?diorama.axes():{c:1,s:0};return {dx:dx*a.c+dy*a.s,dy:(-dx*a.s+dy*a.c)*.61/.8}}
function dash(){if(!licensed())return;const r=run;if(!r?.p.hp)return;guardUp();r.duel.buffer=false;if(r.dash>0||r.p.qi<12){notify(r.dash>0?"跃迁重启中":"灵力不足");return}let{dx,dy}=impulse();if(!dx&&!dy){dx=Math.cos(facing(r.p));dy=Math.sin(facing(r.p))*.61/.8}let l=Math.hypot(dx,dy)||1;const a={...r.p};endSearch();pose(r.p,"dash",.42);r.slide={t:.19,dx:dx/l*(490-Math.min(115,bagWeight()*3)),dy:dy/l*(370-Math.min(85,bagWeight()*2)),ghost:0};r.goal=null;r.p.qi-=12;r.inv=.5;r.dash=2;fx(a,r.p,"#c7f5ff");beep(480,.12)}
function med(){const r=run;if(!r?.p.hp)return;if(!r.meds||r.p.hp>=100){notify(r.meds?"气血充盈":"回春丹已用尽");return}endSearch();pose(r.p,"heal",.75);r.meds--;r.p.hp=Math.min(100,r.p.hp+40+(saved.origin.root==="wood"?6:0));pop(r.p,"回春","#b1ffc8");worldAudio.foley("ceramic")}
const radius=74;
function anchors(){return [...run.nodes.filter(n=>!n.taken&&!n.concealed),...fieldSites()]}
function nearby(){return anchors().filter(a=>dist(run.p,a)<radius&&clearLine(run.p,a)).sort((a,b)=>dist(a,run.p)-dist(b,run.p))[0]}
const interactions={gate:"启动撤离阵",altar:"启动渡劫",chest:"搜索矿箱",remains:"剥取妖丹",scrap:"搜取残骸"};
function interact(node){
 const r=run;if(r?.search&&(!node||r.search===node)){endSearch();return}if(!r?.p.hp||r.channel||r.rite)return;const a=node||nearby();if(!a||dist(a,r.p)>=radius||!clearLine(r.p,a)){notify("走到容器、通道或阵法旁再交互");return}if(a.taken||forestSite(a)||siteAction(a))return;
 if(a.type==="altar"){if(!r.trial){notify(saved.rank?"金丹已成":"先在洞府备齐 3 雷灵晶与 1 妖丹");return}r.trial=false;r.rite={t:16,next:.6,center:a};notify("天劫降临 · 留在金色阵域内，避开落雷");return}
 const discount=a.type==="lift"?(Number(stage("rail2")==="done")+(saved.story.order==="stagger"?.5:0)):0;const len=2.7+pressure()*.045-discount;r.channel={a,t:0,len};r.goal=null;beep(490,.12)
}
function claim(){
 const a=run.channel.a;run.channel=null;
 if(a.type==="relay"){run.power=true;notify("配电接通，东侧货梯可用");return}
 run.channelExit=a.type;finish(true,a.type==="cityRoad"&&run.room==="reedbank"?"摆渡灯亮了。陆栖接你回到村里，船上的货物一并上岸。":a.type==="cityRoad"&&surveyFields[run.room]?(run.room==="northRidge"?"雪线驿灯照亮下山路，你带着背包回到了青岚山门。":"归航灯亮了，渔船把你和货物送回雾溪村。"):a.type==="cityRoad"?"你穿过城关，带出的物资仍在随身行囊。":a.type==="lift"?"货梯离开了炉心，战利品随你运回城内。":"撤离阵已闭合，你与战利品一同回到安全区。")
}
function hazard(x,y,size,damage){run.hazards.push({x,y,size,damage,t:1.1,max:1.1,struck:false})}
function update(dt,searchDelta=dt){
 const r=run,p=r.p;r.clock+=dt;
 if(r.defeatAt!=null){r.clock+=Math.max(0,searchDelta-dt);r.flash=Math.max(0,r.flash-dt);if(r.clock>=r.defeatAt)finish(false,"气血耗尽，摆渡人将你送回安全区。");return}
 r.time-=dt;duelTick(dt);r.duel.omens=r.duel.omens.filter(a=>(a.flash-=dt)>0);if(r.time<=0){finish(false,"雷暴封锁了禁区，撤离通道已经关闭。");return}
 for(const k of ["fire","skill","dash","guard","hidden","inv","flash"])r[k]=Math.max(0,r[k]-dt);
 p.qi=Math.min(qiMax(),p.qi+dt*4.2);
 r.noise=Math.max(0,r.noise-dt*.72);r.storm-=dt;
 if(r.room==="court"&&r.storm<=0&&r.noise>6&&!r.bossDown){
  r.storm=5;const pool=pools.reduce((a,b)=>dist(a,p)<dist(b,p)?a:b);
  hazard(pool.x,pool.y,88,16)
 }
 if(r.slide){const z=r.slide,n=Math.min(dt,z.t);move(p,z.dx*n,z.dy*n);z.t-=n;z.ghost-=dt;
  if(z.ghost<=0){r.fx.push({ghost:true,x:p.x,y:p.y,face:p.face,life:.16});z.ghost=.045}
  if(z.t<=.001)r.slide=null}
 let {dx,dy}=impulse();if((dx||dy)&&r.search)endSearch()
 p.moving=false;const len=Math.hypot(dx,dy);if(len){const speed=(r.duel.block?55:r.hidden?212:145)*(1-bagWeight()*.007),ox=p.x,oy=p.y;move(p,dx/len*speed*dt,dy/len*speed*.8*dt);if(Math.abs(dx)>.1)p.face=dx>0?1:-1;p.moving=Math.hypot(p.x-ox,p.y-oy)>.02;if(p.moving)p.walk+=dt*12;}
 if(continueValley(r.room,r))return;
 if(r.search)searchTick(Math.min(searchDelta,Math.max(0,(performance.now()-r.searchSince)/1000)));if(keys.has("g")||keys.has("j"))fire();
 if(r.channel){if(dist(p,r.channel.a)>radius){r.channel=null;notify("已离开交互范围")}else if((r.channel.t+=dt)>=r.channel.len){claim();if(!run)return}}
 if(r.rite){let t=r.rite;t.t-=dt;t.next-=dt;if(dist(p,t.center||altar)>165){r.rite=null;saved.injury=Math.min(3,saved.injury+1);save();notify("离开阵域 · 渡劫中断，留下道伤")}else if(t.t<=0&&!t.demon?.hp){r.rite=null;saved.rank=Math.max(saved.rank,t.advanced?2:1);save();beep(920,.4);notify(realm().name+"已成 · 经脉承载与符匣扩容")}else if(t.next<=0){hazard(p.x,p.y,57,22);t.next=1.7}}
 for(const m of r.mobs){if(!m.hp)continue;m.cool-=dt;m.flash=Math.max(0,m.flash-dt);m.stun=Math.max(0,m.stun-dt);if(m.stun||m.air>.25)continue;
  if(isGreatBeast(m)||m.innerDemon){bossTick(m,dt);if(!run)return;continue}
  if(m.bite){const wind=m.bite;wind.t-=dt;if(wind.t<=0){m.bite=null;const a=wind.target;if((a===p||a.hp>0||a===r.duel.lure)&&groundDistance(m,a)<wind.reach+8&&combatSight(m,a)){fx(m,a,"#ffd498");if(a===p)hurt(7,m);else if(a!==r.duel.lure)hit(a,5,false);if(!run)return}}continue}
  if(ecoUpdate(m,dt)){if(!run)return;continue}
  const targets=getTargets(m).sort((a,b)=>dist(m,a)-dist(m,b)),a=targets[0];const detect=(m.kind==="bull"?253:198)+pressure()*3.3+r.noise*4+(r.rite?650:0);
  if(!a||dist(a,m)>detect){const x=m.homeX+Math.sin(r.clock*.45+m.seed)*23,y=m.homeY+Math.cos(r.clock*.45+m.seed)*15;setPath(m,{x,y},19,dt);continue}
  const d=groundDistance(a,m)||1,reach=m.kind==="rival"?187:43;m.face=a.x<m.x?1:-1;
  if(d>reach||!(m.kind==="rival"?combatSight(m,a):clearLine(m,a))){const angle=m.seed+((r.clock*.14)%1)*.28,offset=m.kind==="hound"&&d>85?24:0;
   const flank={x:a.x+Math.cos(angle)*offset,y:a.y+Math.sin(angle)*offset*.61};setPath(m,inside(flank.x,flank.y)?flank:a,m.kind==="rival"?57:72,dt)}
  else if(m.cool<=0){m.cool=m.kind==="bull"?2.8:m.kind==="rival"?1.8:1.25;
   if(m.kind==="hound"){m.bite={t:.29,target:a,reach};continue}
   {fx(m,a,m.kind==="rival"?"#f4a378":"#ffd498");if(a===p){hurt(m.kind==="rival"?9:7,m);if(!run)return}else if(a!==r.duel.lure)hit(a,m.kind==="rival"?8:5,false)}}
 }
 for(const h of r.hazards){h.t-=dt;if(h.t<=0&&!h.struck){h.struck=true;if(groundDistance(p,h)<h.size){hurt(h.damage);if(!run)return}for(const m of r.mobs)if(m.hp&&m.kind!=="bull"&&groundDistance(m,h)<h.size)hit(m,30,false)}}
 r.hazards=r.hazards.filter(h=>h.t>-.35);r.fx=r.fx.filter(f=>(f.life-=dt)>0);r.pop=r.pop.filter(f=>(f.t-=dt)>0);
 if(r.clock-lastHudTime>.10||lastHudTime>r.clock){updateHud();lastHudTime=r.clock}
}
function updateHud(){if(!run)return;combatHud();const r=run,p=r.p,near=nearby();updateVitals(r);
 $("#pressure").textContent=pressure();$("#risk").textContent=pressure()>24?"追猎活跃":"信号微弱";$("#bagCount").textContent=bagWeight()+"/"+capacity();$("#medCount").textContent=r.meds;$("#clock").textContent=String(Math.floor(r.time/60)).padStart(2,"0")+":"+String(Math.floor(r.time%60)).padStart(2,"0");
 $("#objective").textContent=r.rite?(r.rite.t<=0?"击破阵中心魔":"渡劫 · "+Math.ceil(r.rite.t)+" 秒"):r.room==="northRidge"?"顺读三座风标 · "+(r.windStep||0)+"/3":r.room==="southShoal"?(r.valveLog?"沿归航灯撤回":"校正东滩旧阀"):r.room==="reedbank"?reedObjective(r):r.advanced?"在北镜树坛守阵结婴":r.room==="forest"?(r.foxDown?"携晶体向东岸撤离":"寻枫下经匣，辨镜林真形"):r.trial?"前往前庭渡劫台":r.bag.core?"携妖丹撤离":r.room==="works"?(r.power?"从货梯撤离":"搜密库，启动货梯"):r.room==="garden"?"寻找药材与监造库钥":"搜索补给，选择进区路线";
 if(r.expedition)$("#objective").textContent=journeys[r.expedition].name+" · "+(r.foxDown||r.bossDown?"搜取遗骸，安全撤离":"寻猎封境大妖");
 observeFieldProgress(r,$("#objective").textContent);
 $("#context").textContent=r.channel?siteTitle(r.channel.a)+"中…":r.search?"蹲姿搜检 · 拖动整理，F 或移动起身":near?"F · "+siteTitle(near):areaHint()
}
function resize(){let b=frame.getBoundingClientRect();width=b.width;height=b.height;const d=Math.min(devicePixelRatio||1,2);world.width=Math.round(width*d);world.height=Math.round(height*d);ctx.setTransform(d,0,0,d,0,0)}
function camera(){
 const follow=run?.p||(mode==="den"?den.p:mode==="city"?city.p:null);
 const shot=storyCameraPose(),actor=shot&&follow?{x:follow.x+(shot.x-follow.x)*shot.t,y:follow.y+(shot.y-follow.y)*shot.t}:follow;
 const s=Math.max(width/W,height/H,.78)*(1+(shot?.t||0)*.24);

 const o=valleyViewOrigin(run?.room||(mode==="city"?city.area:""));
 if(o&&actor){view={s,x:clamp((actor.x+o[0])*s-width*.5,-800*s,3200*s-width)-o[0]*s,y:clamp((actor.y+o[1])*s-height*.55,-800*s,1400*s-height)-o[1]*s,w:width,h:height};return}
 if(actor&&postRoads[run?.room||city?.area]){view={s,x:actor.x*s-width*.5,y:actor.y*s-height*.55,w:width,h:height};return}
 const maxX=W*s-width,maxY=H*s-height;
 view={s,x:actor?clamp(actor.x*s-width*.5,0,maxX):maxX*.56,y:actor?clamp(actor.y*s-height*.55,0,maxY):maxY*.5,w:width,h:height}
}
function glow(x,y,size,color){let g=ctx.createRadialGradient(x,y,0,x,y,size);g.addColorStop(0,color);g.addColorStop(1,"transparent");ctx.fillStyle=g;ctx.fillRect(x-size,y-size,size*2,size*2)}
function ellipse(x,y,rx,ry,color,fill=false,weight=1){ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);if(fill){ctx.fillStyle=color;ctx.fill()}else{ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke()}}
function sprite(kind,x,y,size,face=1,walk=0,alpha=1){
 const im=Art.get(kind),w=size*im.width/im.height,bob=Math.sin(walk)*1.3;
 ctx.save();ctx.translate(x,y);ellipse(1,-1,w*.34,size*.065,"#041711a8",true);ctx.scale(face,1);
 ctx.imageSmoothingEnabled=im.width>80;ctx.globalAlpha=alpha*.15;
 ctx.save();ctx.scale(1,-.29);ctx.drawImage(im,-w/2,-size,w,size);ctx.restore();
 ctx.globalAlpha=alpha;ctx.drawImage(im,-w/2,-size+bob,w,size);ctx.restore()
}
function label(x,y,t,color="#cafaed"){ctx.save();ctx.font='12px "Microsoft YaHei",sans-serif';const w=ctx.measureText(t).width+14;ctx.fillStyle="rgba(6,22,21,.83)";ctx.fillRect(x-w/2,y-14,w,20);ctx.fillStyle=color;ctx.textAlign="center";ctx.fillText(t,x,y);ctx.restore()}
function ring(a,col,n){const pulse=1+Math.sin(time*2)*.04;ellipse(a.x,a.y,n*pulse,n*.42*pulse,col,false,2);ellipse(a.x,a.y,n*.78,n*.33,col,false,1);for(let i=0;i<8;i++){let z=time*.2+i*Math.PI/4;ctx.fillStyle=col;ctx.fillRect(a.x+Math.cos(z)*n-1.5,a.y+Math.sin(z)*n*.42-1.5,3,3)}}
function mapPaint(){drawRadar()}
function drawRaid(){
 const r=run,p=r.p;
 for(const pool of (r.room==="court"?pools:[])){
  ellipse(pool.x,pool.y,pool.w,pool.h,"#65dbd222",true);
  for(let i=0;i<4;i++){let phase=(time*.35+i*.23)%1;ellipse(pool.x+Math.sin(i*13)*pool.w*.56,pool.y+Math.cos(i*7)*pool.h*.56,5+phase*12,1+phase*3,"rgba(158,234,218,"+((1-phase)*.4)+")")}
 }
 for(const site of fieldSites(r))drawSite(site);
 for(const m of r.mobs)if(m.hp&&m.cast)drawOmen(m.cast);for(const a of r.duel.omens)drawOmen(a);
 for(const h of r.hazards){ellipse(h.x,h.y,h.size,h.size*.61,"#ff66494d",true);ellipse(h.x,h.y,h.size,h.size*.61,"#ff966b",false,2);if(h.t>0)ellipse(h.x,h.y,h.size*(1-h.t/h.max),h.size*.61*(1-h.t/h.max),"#ffd28d",false,2);else{ctx.strokeStyle="#e7fffb";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(h.x+45,h.y-380);ctx.lineTo(h.x-14,h.y-119);ctx.lineTo(h.x+12,h.y-132);ctx.lineTo(h.x,h.y);ctx.stroke();glow(h.x,h.y,88,"#c8ffffb0")}}
 if(!spatial3D){const objs=[...r.nodes.map(a=>({...a,role:"node"})),...r.mobs.filter(a=>a.hp>0),{...p,kind:"player"}].sort((a,b)=>a.y-b.y);
 for(const a of objs){ctx.save();if(r.room==="reedbank")ctx.translate(0,-bridgeRise(a.x+818,a.y-123));const z=1;if(a.role==="node"){drawChest(a)}
 else if(a.kind==="player"){ring(a,"#b5ffdc",14);if(r.guard||r.hidden||r.inv>.1)ellipse(a.x,a.y-22,22,29,r.guard?"#f5df9b":"#93e9c5");drawHero(a,64,r.defeatAt!=null?defeatOpacity(r):r.hidden?.45:1);ctx.fillStyle="#b8ffcc";ctx.beginPath();ctx.moveTo(a.x-4,a.y-67);ctx.lineTo(a.x+4,a.y-67);ctx.lineTo(a.x,a.y-63);ctx.fill()}
 else{const big=isGreatBeast(a),echo=a.kind==="echofox",size=({fox:108,echofox:108,bull:118,stalker:47,grazer:39,rival:55}[a.kind]||31)*z;
 const lift=a.air?Math.sin(Math.min(1,a.air/1.1)*Math.PI)*34:0;if(lift)ellipse(a.x,a.y,15,4,"#10201788",true);
 const fr=worldSprite({kind:a.kind,size,raw:a,heading:facing(a),moving:true},time);
 if(fr){ctx.save();ctx.translate(a.x,a.y-lift);ctx.scale(fr.flip?-1:1,1);ctx.globalAlpha=fr.opacity;ctx.drawImage(fr.image,...fr.src,-fr.width*fr.foot[0]/fr.src[2],-fr.height*fr.foot[1]/fr.src[3],fr.width,fr.height);ctx.restore()}
 const w=big?90:34,y=a.y-size-4;ctx.fillStyle="#131b1b";ctx.fillRect(a.x-w/2,y,w,4);ctx.fillStyle=big?"#e5ae6b":"#c2836c";ctx.fillRect(a.x-w/2,y,w*a.hp/a.max,3);if(echo&&r.duel.scan)label(a.x,y-7,"空相","#c8c2d1")}ctx.restore()}}
 if(spatial3D){ring(p,"#b5ffdc",13);for(const n of r.nodes)if(!n.concealed&&(n.locked||dist(p,n)<100))label(n.x,n.y-41,n.title+(n.taken?" · 空":""),"#cbd6ac")}
 paintTechniques(false);for(const m of r.mobs)if(m.bite)ellipse(m.x,m.y,39,24,"#f8c384");targetMarker();
 for(const f of r.fx){if(f.ghost){ctx.save();drawHero({...p,x:f.x,y:f.y,face:f.face,pose:"dash",poseUntil:time+1},64,f.life*1.7);ctx.restore();continue}ctx.save();ctx.globalAlpha=Math.min(1,f.life*8);ctx.strokeStyle=f.color;ctx.shadowColor=f.color;ctx.shadowBlur=8;ctx.lineWidth=2.8;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo((f.tx+f.x)*.5,(f.ty+f.y)*.5+Math.sin(time*83)*6);ctx.lineTo(f.tx,f.ty);ctx.stroke();ctx.restore()}
 drawRune();ctx.save();ctx.textAlign="center";ctx.font='bold 12px "Microsoft YaHei",sans-serif';ctx.lineWidth=3;ctx.strokeStyle="#15211e";
 for(const a of r.pop){ctx.globalAlpha=Math.min(1,a.t*2);ctx.fillStyle=a.color;const y=a.y-(1-a.t)*35;ctx.strokeText(a.msg,a.x,y);ctx.fillText(a.msg,a.x,y)}ctx.restore()
 if(r.channel){const c=r.channel,labelY=p.y-81;label(p.x,labelY,siteTitle(c.a));ctx.fillStyle="#11251d";ctx.fillRect(p.x-39,labelY+8,78,5);ctx.fillStyle="#8ef1c5";ctx.fillRect(p.x-39,labelY+8,78*c.t/c.len,5)}
 if(r.goal){ellipse(r.goal.x,r.goal.y,7,3,"#ccffda")}
}
function paintBackdrop(g,image){
 const painted=displayPicture(image);
 if(painted.naturalWidth){
  if(image===riverArt){const [x,y,w,h]=run?[.56,.49,.42,.49]:city.area==="hill"?[.04,.15,.41,.53]:[.035,.56,.39,.42];g.drawImage(painted,x*painted.width,y*painted.height,w*painted.width,h*painted.height,0,0,W,H)}
  else g.drawImage(painted,0,0,W,H)
 }
 if(mode==="den"&&displayPicture(caveBuiltArt).naturalWidth)for(const id of saved.estate.built){
  const rect=builtArtRects[id];if(rect)g.drawImage(displayPicture(caveBuiltArt),...rect,...rect)
 }
}
let paintedLens=null;
function drawBackdropFocus(image){
 const basin=image===valleyPlate,spanX=basin?4000:W,spanY=basin?2200:H,o=basin?valleyViewOrigin(run?.room||city.area):[0,0];
 const left=basin?-800-o[0]:0,upper=basin?-800-o[1]:0;
 if(!paintedLens||paintedLens.blur.canvas.width!==spanX/2){
  const surface=()=>{const cv=document.createElement("canvas");cv.width=spanX/2;cv.height=spanY/2;return cv.getContext("2d")};
  paintedLens={blur:surface(),mask:surface()};
 }
 const cache=paintedLens,area=run?.room||(mode==="city"?city.area:mode==="den"?"den":approach);
 const stamp=basin?(area==="cottage"&&displayPicture(cottageCutaway).naturalWidth?"cottage":"valley"):area+(mode==="den"&&displayPicture(caveBuiltArt).naturalWidth?saved.estate.built.join(","):"");
 const revision=displayPicture(image).currentSrc+(area==="cottage"?displayPicture(cottageCutaway).currentSrc:area==="den"?displayPicture(caveBuiltArt).currentSrc:"");
 if(cache.revision!==revision||cache.image!==image||cache.stamp!==stamp){
  cache.revision=revision;
  const g=cache.blur;g.clearRect(0,0,spanX/2,spanY/2);g.save();g.scale(.5,.5);g.filter="blur(1.25px)";if(basin)paintValley(g,0,0);else paintBackdrop(g,image);g.restore();
  cache.image=image;cache.stamp=stamp;cache.top=null;
 }
 const y=run?.p.y??(mode==="city"?city.p.y:mode==="den"?den.p.y:640);
 const shot=storyCameraPose(),other=shot?.scene===area?locationIndex[shot.who]?.spot.y:y;
 const speaker=y+((other??y)-y)*(shot?.t||0);
 const top=clamp(Math.round((Math.min(y,speaker)-upper-(run?210:150))/6)*6/spanY,0,1);
 const bottom=clamp(Math.round((Math.max(y,speaker)-upper+(run?85:50))/6)*6/spanY,0,1);
 if(cache.top!==top||cache.bottom!==bottom){
  const g=cache.mask;g.clearRect(0,0,spanX/2,spanY/2);g.drawImage(cache.blur.canvas,0,0);
  const grad=g.createLinearGradient(0,0,0,spanY/2);
  grad.addColorStop(Math.max(0,top-350/spanY),"rgba(0,0,0,.58)");grad.addColorStop(top,"transparent");
  grad.addColorStop(bottom,"transparent");grad.addColorStop(Math.min(1,bottom+207/spanY),"rgba(0,0,0,.8)");
  g.save();g.globalCompositeOperation="destination-in";g.fillStyle=grad;g.fillRect(0,0,spanX/2,spanY/2);g.restore();
  cache.top=top;cache.bottom=bottom;
 }
 ctx.drawImage(cache.mask.canvas,left,upper,spanX,spanY)
}
function paintValley(g,left,top){
 if(displayPicture(valleyPlate).naturalWidth)g.drawImage(displayPicture(valleyPlate),left,top,4000,2200);
 if(mode==="city"&&city.area==="cottage"&&displayPicture(cottageCutaway).naturalWidth){
  const [x,y,w,h]=cottagePlateRect;
  g.drawImage(displayPicture(cottageCutaway),left+800+x,top+800+y,w,h)
 }
}
const loadingLayer=$("#sceneLoading"),loadingText=$("#sceneLoadingText"),retryArtButton=loadingLayer.querySelector("button");
let sceneArtBusy=true,artWaitSince=performance.now(),artArea="",pendingSceneArt=[];
const detailRequests=new Map(),artFailures=new WeakMap();
let stalledPreviewFallback=null;
function retryFailedArt(img,priority,now){
 if(!img.hasAttribute("src")||pictureReady(img)||navigator.onLine===false)return false;
 if(!img.complete)return false;
 const failure=artFailures.get(img)||{attempts:0,after:now+1000};
 if(now<failure.after){artFailures.set(img,failure);return false}
 failure.attempts++;failure.after=now+Math.min(60000,2000*2**Math.min(5,failure.attempts));
 artFailures.set(img,failure);loadPicture(img,priority,true);return true
}
function loadSceneDetails(images,now){
 // Slow transfers may finish in the background without reserving every download slot.
 for(const [img,since] of detailRequests)if(img.complete||now-since>20000)detailRequests.delete(img);
 for(const img of images){
  if(detailRequests.size>=3)break;
  if(!(img instanceof HTMLImageElement)||pictureReady(img)||detailRequests.has(img))continue;
  if(img.hasAttribute("src")){
   if(!retryFailedArt(img,"low",now))continue
  }else loadPicture(img,"low");
  detailRequests.set(img,now)
 }
}
function sceneArtReady(environment,scene,residents){
 const now=performance.now(),required=new Set([run?heroAlertArt:heroIdleArt,heroWalkArt,actorPoses]);
 for(const s of residents)required.add(residentBaseSheet(s));
 for(const img of environment)if(img instanceof HTMLImageElement)required.add(img);
 if(run)for(const m of run.mobs)if(m.hp>0&&!m.innerDemon)required.add(picture("unit-"+(m.kind==="echofox"?"fox":m.kind)+".png"));
 pendingSceneArt=[];
 if(artArea!==scene){artWaitSince=now;artArea=scene}
 if(stalledPreviewFallback?.complete)stalledPreviewFallback=null;
 for(const img of required){
  if(!(img instanceof HTMLImageElement)||pictureReady(img))continue;
  const small=firstPicture(img);loadPicture(small,"high");retryFailedArt(small,"high",now);
  if(pictureReady(small))continue;
  // Only one silent preview may start a competing download. Never interrupt a transfer.
  if(small!==img){
   if(small.complete){loadPicture(img,"high");retryFailedArt(img,"high",now)}
   else if(!stalledPreviewFallback&&!small.naturalWidth&&!img.hasAttribute("src")&&now-(artRequestTime.get(small)??now)>30000){
    stalledPreviewFallback=img;loadPicture(img,"low")
   }
  }
  pendingSceneArt.push(img)
 }
 if(!pendingSceneArt.length){
  if(sceneArtBusy){sceneArtBusy=false;loadingLayer.hidden=true}
  for(const s of residents)required.add(residentMotionSheet(s));
  if(residents.some(s=>s.local?.waitRow!=null))required.add(stationWaitArt);
  loadSceneDetails(new Set([run?heroAlertEnd:heroRestEnd,...required]),now);return true
 }
 if(!sceneArtBusy){resetInput();artWaitSince=performance.now()}
 sceneArtBusy=true;loadingLayer.hidden=false;
 const missing=pendingSceneArt.some(img=>firstPicture(img).complete&&img.hasAttribute("src")&&img.complete);
 const message=missing?"部分场景美术未能载入":("正在载入"+(roomsCity[scene]?.name||roomNames[scene]||"场景")+" · 还需 "+pendingSceneArt.length+" 张贴图");
 if(loadingText.textContent!==message)loadingText.textContent=message;
 retryArtButton.hidden=!missing&&performance.now()-artWaitSince<=12000;
 return false
}
function retrySceneArt(){
 artWaitSince=performance.now();
 for(const img of pendingSceneArt)for(const source of new Set([firstPicture(img),img])){
  if(!pictureReady(source))loadPicture(source,"high",true)
 }
}
function drawPaintedScene(){
 const background=run?roomArt[run.room]:mode==="city"?cityArt[city.area]:mode==="den"?caveSiteArt:roomArt[approach];
 const origin=valleyViewOrigin(run?.room||(mode==="city"?city.area:""));
 const image=origin?valleyPlate:background||terrain,area=run?.room||(mode==="city"?city.area:mode==="den"?"den":approach);
 const sheets=[image];if(postRoads[area])sheets.push(valleyPlate);if(area==="station"||area==="street")sheets.push(worldImages.plaza);if(area==="cottage")sheets.push(cottageCutaway);
 if(area==="den"&&saved.estate.built.length)sheets.push(caveBuiltArt);
 if(!sceneArtReady(sheets,area,mode==="city"?roomsCity[area].spots.filter(s=>s.kind==="npc"||s.local):[]))return;
 ctx.save();ctx.translate(-view.x,-view.y);ctx.scale(view.s,view.s);
 if(postRoads[area]&&displayPicture(valleyPlate).naturalWidth){
  const [ox,oy]=postRoads[area].origin;ctx.drawImage(displayPicture(valleyPlate),-800-ox,-800-oy,4000,2200)
 }
 if(image===valleyPlate)paintValley(ctx,-800-origin[0],-800-origin[1]);else paintBackdrop(ctx,image);
 if(depthOfField&&displayPicture(image).naturalWidth)drawBackdropFocus(image);
 if(area!=="cottage"&&(origin||postRoads[area]))paintPostLanes(ctx,area);
 if(mode==="city"&&(city.area==="station"||city.area==="street"))paintRailTraffic(ctx,city.area,time);
 if(run)drawRaid();else if(mode==="city")drawCity();else if(mode==="den")drawDen();
 ctx.restore()
}
function draw(){
 // The title cover fills the viewport. Building the cottage mesh here delays the chosen save.
 if(panelName==="title"||panelName==="loadMenu"&&!key)return;
 if(!stageInitialized){stageInitialized=true;initDiorama(frame,world)}
 camera();spatial3D=renderStage();ctx.clearRect(0,0,width,height);
 if(spatial3D){if(sceneArtBusy)return;stageHud()}else{drawPaintedScene();if(sceneArtBusy)return}
 if(panelName==="fishing")paintFishingLine();
 if(run&&run.flash>0){ctx.fillStyle="rgba(152,25,17,"+run.flash*.37+")";ctx.fillRect(0,0,width,height)}
 if(mode!=="city"&&(time-lastMapTime>.12||mode!==lastMapMode)){mapPaint();lastMapTime=time;lastMapMode=mode}
}
let lastHudTime=0,lastMapTime=-1,lastMapMode="";
function loop(now){const elapsed=Math.max(0,(now-last)/1000),dt=Math.min(.05,elapsed);last=now;if(!document.hidden){if(!sceneArtBusy){time+=dt;if(panelName==="fishing"){if(run)update(dt,elapsed);tickFishing()}if(mode==="city"&&city.area==="station"&&modal.open&&panelName==="fixture")refreshRailBoard();if(!modal.open){if(run)update(dt,elapsed);else if(mode==="den")denTick(dt);else if(mode==="city")cityTick(dt)}}draw()}requestAnimationFrame(loop)}
const orbitMenu=document.querySelector(".orbit-tools"),wideToolbar=matchMedia("(min-width:1241px)");
function fitOrbitMenu(){orbitMenu.open=wideToolbar.matches}
fitOrbitMenu();wideToolbar.addEventListener("change",fitOrbitMenu);
document.addEventListener("pointerdown",e=>{if(!wideToolbar.matches&&orbitMenu.open&&!orbitMenu.contains(e.target))orbitMenu.open=false});
orbitMenu.addEventListener("keydown",e=>{if(e.key==="Escape"&&orbitMenu.open){e.preventDefault();e.stopPropagation();orbitMenu.open=false;orbitMenu.querySelector("summary").focus()}});
function action(a){
 if(a==="retrySceneArt"){retrySceneArt();return}
 if(run?.defeatAt!=null&&a!=="sound")return;
 if(journeyAction(a)||fishingAction(a))return;
 if(panelName==="title"||panelName==="loadMenu"&&!key)return;
 if(folioAction(a)||conversationAction(a)||kitAction(a)||valleyAction(a))return;
 if(a.startsWith("surveyWalk:")&&run&&surveyFields[run.room]&&panelName==="surveyMap"){
  const s=run.rooms[run.room].sites[Number(a.slice(11))];if(s){closePanel();notify("目标："+siteTitle(s)+" · 沿路线步行，到达后按 F")}return
 }
 if(estateAction(a))return;
 if(a==="forge"&&!run&&!saved.estate.owned){foundationPanel("claim");return}
 if(a==="beginPrologue"&&panelName==="prologue"){closePanel();enterCity("village","cottage");guideTo("netkeeper");return}
 if(a==="skills"){skillSheet();return}if(a==="skillLoadout"&&!run&&licensed()){martialFolio("manuals");return}if(originAction(a))return;
 if(a.startsWith("cam")){if(a==="camReset")diorama.reset();if(a==="camNear"||a==="camFar")diorama.zoom(a==="camNear"?.20:-.20);if(a==="camLeft"||a==="camRight")setDioramaAngle(a==="camLeft"?-.35:.35);return}if(a==="target"){cycleTarget();return}
 if(cultAction(a))return;
 if(a.startsWith("guidebook:")&&!run){fieldGuide(a.split(":")[1]);return}
 if(cityAction(a))return;
 if(a==="sound"){saved.sound=!saved.sound;save();updateHome();worldAudio.refresh();if(saved.sound)beep(750);notify(saved.sound?"游戏声音已开启":"已静音");return}
 if(a.startsWith("approach-")&&mode==="home"){chooseApproach(a.slice(9));return}
 if(a==="close"){closePanel();return}
 if(a==="home"&&!run){closePanel();setMode("home");return}
 if(a==="map"){itinerary();return}
 if(a==="help"){help();return}
 if(!run){
  if(a==="forge"){enterDen();return}if(a==="codex"){codex();return}if(a==="start"){start();return}
  if(mode==="den"){if(a==="denUse"){selectFacility(nearestStation());return}
   if(a.startsWith("walk-")){const s=stations.find(s=>s.id===a.slice(5));if(s)notify("目标："+stationTitle(s)+" · 靠近后按 F");return}
   workAt(a)
  }return
 }
 if(a==="endSearch"){endSearch();return}
 if(a.startsWith("take-")&&!modal.open){takeSlot(Number(a.slice(5)));return}

 if(a==="abandon"&&panelName==="pause"){openPanel("abandon","EXPEDITION / 放弃确认",'<h2>放弃本局？</h2><p>本次携带的灵材将遗落，并增加一层道伤与剑匣破损。</p><div class="modalactions">'+btn("close","继续行动")+btn("confirmAbandon","确认放弃")+'</div>');return}
 if(a==="confirmAbandon"&&panelName==="abandon"){finish(false,"你主动断开了阵法连接。");return}
 if(modal.open)return;
 ({tech:()=>setTechExpanded(!frame.classList.contains("tech-open")),melee:()=>melee(),launch:()=>melee(true),main:()=>castManual(0),sub:()=>castManual(1),relic:invokeRelic,seal:castSeal,fire:()=>fire(),skill:ability,dash,med,interact:()=>interact(),pack,pause})[a]?.()
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b||b.disabled)return;
 const command=b.dataset.act;
 if(["cityUse","denUse","interact"].includes(command)&&e.pointerType!=="touch"){
  notify("靠近目标后按 F 交互");return
 }
 action(command)});
$("#closeModal").onclick=closePanel;modal.addEventListener("cancel",e=>{e.preventDefault();closePanel()});modal.addEventListener("click",e=>{if(e.target===modal){let b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePanel()}});
window.addEventListener("keydown",e=>{if(run?.defeatAt!=null)return;let k=e.key.toLowerCase();if(sceneArtBusy&&!modal.open)return;if(folioKey(e,k))return;if(modal.open){if(panelName==="fishing"&&k==="f"){e.preventDefault();if(!e.repeat)fishingAction(["waiting","running","bite"].includes(fishing?.phase)?"fish:pull":"fish:cast");return}if(panelName==="dialogue"&&k==="f"&&!e.repeat){e.preventDefault();conversationAction("speechNext");return}if((k==="b"&&["safeBag","pack"].includes(panelName)||k==="escape"&&["prologue","dialogue"].includes(panelName))&&!e.repeat){e.preventDefault();closePanel()}return}if(k==="b"&&!run&&!e.repeat){openKit();return}if(k==="l"&&!e.repeat){journal(contracts[activeQuest()]?.line);return}if(k==="escape"&&!run&&!e.repeat){e.preventDefault();saveMenu();return}if(mode==="home")return;
 if(mode==="city"){if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();keys.add(k);if(!e.repeat){if(k==="f")interactCity(nearestCitizen());if(k==="m")cityDirectory()}return}
 if(mode==="den"){if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();keys.add(k);if(k==="f"&&!e.repeat)selectFacility(nearestStation());return}
 if(k==="tab"){e.preventDefault();if(!e.repeat)cycleTarget();return}
 if(k==="shift"){e.preventDefault();if(!e.repeat)guardDown();return}
 if(run.search&&/^[1-9]$/.test(k)){if(!e.repeat)takeSlot(Number(k)-1);return}
 if(k==="escape"&&run.search){e.preventDefault();endSearch();return}if(["arrowup","arrowdown","arrowleft","arrowright"," ","escape"].includes(k))e.preventDefault();keys.add(k);if(e.repeat)return;({q:()=>melee(),e:()=>melee(true),z:()=>castManual(0),x:()=>castManual(1),c:invokeRelic,r:castSeal,v:ability,g:()=>fire(),k:()=>melee(),i:()=>melee(true),"1":med,f:()=>interact()," ":dash,b:pack,m:itinerary,escape:pause})[k]?.()});window.addEventListener("keyup",e=>{keys.delete(e.key.toLowerCase());if(e.key.toLowerCase()==="shift")guardUp()});
const guardKey=$("#guardKey");guardKey.onpointerdown=e=>{e.preventDefault();guardKey.setPointerCapture(e.pointerId);guardDown()};guardKey.onlostpointercapture=guardUp;guardKey.onpointerup=guardUp;guardKey.onpointercancel=guardUp;
function worldPos(e){const box=world.getBoundingClientRect();if(spatial3D)return unprojectDiorama(e.clientX-box.left,e.clientY-box.top);const x=(e.clientX-box.left+view.x)/view.s,y=(e.clientY-box.top+view.y)/view.s;
 if(run?.room==="reedbank"){
  const [ox,oy]=valleyOrigins.reedbank,centerY=376-oy,rise=bridgeRise(x+ox,376);
  if(Math.abs(y+rise-centerY)<20)return {x,y:y+rise}
 }
 return {x,y}
}
const orbitGesture=bindOrbit(world);
function sceneAttack(e){
 if(modal.open||sceneArtBusy||orbitGesture())return;
 const owner=run||(mode==="city"?city:mode==="den"?den:null);if(!owner)return;
 const p=owner.p,target=run?targetAtScreen(e):null,point=target||worldPos(e);
 let dx=point.x-p.x,dy=(point.y-p.y)/.61;
 if(spatial3D&&!target&&point.x===-100000&&point.y===-100000){
  const [x,y]=eventXY(e),[px,py]=projectDiorama(p.x,p.y,0),{c,s}=diorama.axes();
  dx=(x-px)*c+(y-py)*s;dy=-(x-px)*s+(y-py)*c
 }
 const heading=Number.isFinite(dx+dy)&&(Math.abs(dx)+Math.abs(dy)>.01)?Math.atan2(dy,dx):facing(p);
 if(run){melee(false,heading);return}
 if(time<(p.practiceLock||0))return;
 const step=time<(p.practiceChain||0)?(p.practiceStep||0)%3+1:1;
 const duration=[0,.26,.29,.44][step];
 p.heading=heading;p.face=Math.cos(heading)<0?-1:1;
 p.practiceStep=step;p.practiceChain=time+.88;p.practiceLock=time+duration;
 pose(p,"melee"+step,duration+.06);worldAudio.foley("swing",step===3?1.1:.76)
}
world.addEventListener("pointerdown",e=>{if(e.pointerType!=="touch"&&e.button===0)sceneAttack(e)});
world.addEventListener("pointerup",e=>{if(e.pointerType==="touch")sceneAttack(e)});
world.addEventListener("pointermove",e=>{if(run&&!modal.open&&!sceneArtBusy)aimAt=worldPos(e)});
const stick=$("#stick");let stickId=null;function setStick(e){const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,l=Math.hypot(x,y),f=l>25?25/l:1;joy={x:x*f/25,y:y*f/25};stick.firstElementChild.style.transform="translate("+x*f+"px,"+y*f+"px)"}
stick.onpointerdown=e=>{if(e.pointerType!=="touch"||sceneArtBusy)return;stickId=e.pointerId;stick.setPointerCapture(stickId);setStick(e)};stick.onpointermove=e=>{if(e.pointerId===stickId)setStick(e)};stick.onlostpointercapture=()=>{stickId=null;joy={x:0,y:0};stick.firstElementChild.style.transform=""};
document.addEventListener("visibilitychange",()=>{if(document.hidden){if(!run)save();resetInput();pause()}});window.addEventListener("blur",()=>{resetInput();if(mode==="raid")pause()});window.addEventListener("resize",resize);
let stageInitialized=false;
Art.mount();chooseApproach("garden");resize();
const sceneLink=startData&&launchParams.get("slot")===requestedSlot?launchParams.get("scene"):null;
const firstArea=Object.hasOwn(roomsCity,sceneLink)?sceneLink:(startData?saved.origin.settlement:"cottage");
enterCity(licensed()||["hill","village","cottage"].includes(firstArea)?firstArea:"village");
if(startData&&!sceneLink)restorePosition(startData);
if(loadingManual)useJourney(newJourneySlot());
savingEnabled=true;
if(!startData){
 if(launchParams.get("start")==="new")startNewJourney();else journeyTitle();
}else{
 save();
 if(saved.prologuePending)showPrologue();
}
window.addEventListener("pagehide",()=>{if(!run)save()});
setInterval(()=>{if(!document.hidden&&!run&&key)save()},30000);
if(interrupted)notify(licensed()?"上次行动信号中断 · 可在洞府静养修复":"摆渡人已接你回村，上次携带的货物遗失了");
loadingLayer.dataset.started="true";$("#reloadGame").hidden=true;
requestAnimationFrame(loop);
