"use strict";
// Each stop pairs a job that belongs at this location with a line the player can hear there.
// Locals use indices on their existing surveyed routes. Named residents use world coordinates.
const residentDuties={
 netkeeper:[[[700,504],"拣网线","这根麻线还软，留着补网眼。硬的那几根给我，捻起来正好拴船。"],[[774,521],"翻晒渔网","晒到竹竿的影子碰着篮沿，就得翻一面。晚了，网心还是湿的。"]],
 boatman:[[[974,601],"看水线","船昨儿系在头一个木桩，今儿要用第二个。你看这圈新泥，就知道水涨了多少。"],[[1091,580],"试渡绳","上船先踩中间那块板。边上那块会叫唤，倒把我客人都吓跑了。"]],
 hillmaster:[[[812,440],"理灯芯","灯芯剪得齐，风吹过来，火才肯直直地站着。吐纳也是这道理。"],[[925,506],"听石鸣","先闭眼。听清脚下这声回响，再告诉我你听见了几道泉。"]],
 officer:[[[336,430],"核对口供","供词写得再齐，少一个时辰，就会把两桩事错认成一桩。"],[[430,467],"翻阅案签","你瞧，这张纸右角折过。上一个来查卷的人，也停在这儿。"]],
 engineer:[[[249,467],"听轴响","拿耳朵听。平平稳稳是轮声，夹着半下轻响，才轮到我的扳手上场。"],[[337,484],"验轨缝","轨缝得留下这一指宽。热起来的时候，铁也得有个伸腰的地方。"]],
 merchant:[[[987,432],"点货签","旧货最会骗人的是新绳。绳一换，连我也要再掂量一遍。"],[[1050,464],"核秤","这秤砣底下刻的是我娘的名字。少你半钱，她夜里要数落我。"]],
 doctor:[[[354,489],"拣药梗","掐开闻闻。青草味还在，药性就没有在路上跑光。"],[[421,503],"摊晾草药","这盘要阴干。替我留心窗边那点太阳，它挪得比学徒还勤。"]],
 hydro:[[[426,587],"量水位","潮退后等三口气再读。第一道水光，常常是船留下的。"],[[380,586],"复核潮尺","我在旧刻痕旁点了一颗墨。明天再来，就知道是水退，还是尺松。"]],
 courier:[[[703,764],"分拣信件","有家的先送，没人认领的放我怀里。天黑以前我还会再喊一声。"],[[757,739],"认门牌","姓一样也别急着投。南桥这头两户人家，就差门口一盏纸灯。"]],
 porter:[[0,"系冷袋","绳结朝外，我跑起来才不硌肩。里面这味药，可比我娇贵。"],[-1,"交接脚单","收货的手指要蘸一道青印。口头说收了，我可不敢空手回去。"]],
 clerk:[[0,"抄表","墨干了再合本。上回糊掉一行，我可就多爬了两趟桥。"],[-1,"对刻度","我抄一遍，你念一遍。两个数都一样，才好回去交差。"]],
 commuter:[[0,"候车","家里那盏灯要等我回来才关。只盼今晚的车别耽搁。"],[-1,"看信号","你听，两声短铃。还有一会儿，够我把这口热茶喝完。"]],
 nightFitter:[[0,"复查扳手","夜班比白天好。哪颗螺丝在唱反调，一听就知道。"],[-1,"查绝缘扣","这一小截铜露出来就得重包。我的徒弟嫌我啰嗦，手倒是都保住了。"]],
 waybillRunner:[[0,"捋平运单","这张是急件，不能折角。师父说过，纸一急，人就更容易抄错。"],[-1,"对车号","车号、封条、时刻，少对一样我都不盖印。"]],
 ferryKeeper:[[0,"盘缆绳","盘绳留个活头。真遇到急水，得叫一只手也解得开。"],[-1,"望渡灯","灯一青，我们先放小船。吃水深的盐船，要再等半尺。"]],
 herbPorter:[[0,"挑药叶","叶背的绒毛还整着，这一篮没给雨打过。"],[-1,"翻检采篮","师父总把药笺塞在篮底。起先我嫌麻烦，如今倒成了我的习惯。"]],
 teaMistress:[[0,"温盏","你先捧一捧杯。手暖了，才尝得出茶里的甜。"],[-1,"听釜","釜边冒鱼眼就够了，再响，水就老了。"]]
};
function dutyStop(s,i){
 const task=residentDuties[s.id]?.[i];if(!task)return null;
 const xy=Array.isArray(task[0])?task[0]:s.local.route.at(task[0]);
 return {x:xy[0],y:xy[1],action:task[1],line:task[2]}
}
function residentWork(s){const job=s.duty;return job?.working?dutyStop(s,job.at):null}
function residentCaption(s,name){
 const work=residentWork(s);
 return work&&s.duty.pause>1&&s.duty.elapsed<2.8&&dist(city.p,s)<210?name+" · "+work.action:name
}
function residentSeed(s){return Array.from(s.id).reduce((seed,c)=>(seed*31+c.charCodeAt(0))>>>0,7)}
function advanceResidents(dt){
 const room=roomsCity[city.area],residents=room.spots.filter(s=>s.kind==="npc"||s.local);
 const train=city.area==="station"?railService():null;
 for(const s of residents){
  s.moving=false;
  const tasks=residentDuties[s.id];if(!tasks)continue;
  const seed=residentSeed(s),job=s.duty??={at:0,target:0,pause:3+seed%6,elapsed:0,working:true,path:[],visits:0};
  if(city.goal?.endNode===s||dist(s,city.p)<(s.local?.waitRow!=null?47:67)){
   s.heading=Math.atan2((city.p.y-s.y)/.61,city.p.x-s.x);s.face=city.p.x<s.x?-1:1;continue
  }
  job.elapsed+=dt;
  if(train&&s.local?.waitRow!=null){
   // When the doors open the waiting line heads towards the train; at the signal,
   // face the cars and finish checking the slip before the return trip.
   if(job.at===0&&train.boarding&&job.visits>0)job.pause=Math.min(job.pause,.6);
   if(job.at===1&&job.working&&train.boarding){
    s.heading=Math.atan2((railStops.station.y-s.y)/.61,railStops.station.x-s.x);s.face=railStops.station.x<s.x?-1:1;
    job.pause=Math.max(job.pause,.6);continue
   }
  }
  if(job.pause>0){job.pause-=dt;continue}
  if(!job.path.length){
   job.target=(job.at+1)%tasks.length;
   const target=dutyStop(s,job.target);
   // The local route may bend around a platform or a quay. Keep its intermediate stops.
   const route=s.local?.route;
   const stops=route?(job.target?route.slice(1):route.slice(0,-1).reverse()).map(([x,y])=>({x,y})):[target];
   let start=s;const legs=[];
   for(const stop of stops){
    const path=routeTo(start,stop,room);if(!path.length)break;
    legs.push(...path);start=stop
   }
   if(start.x!==target.x||start.y!==target.y||!legs.length){job.pause=5;continue}
   job.path=legs;job.working=false
  }
  const p=job.path[0],dx=p.x-s.x,dy=(p.y-s.y)/.61,d=Math.hypot(dx,dy);
  const stride=dt*(s.id==="netkeeper"||s.id==="teaMistress"?21:28+seed%10);
  if(d>0){const t=Math.min(1,stride/d);moveResident(s,s.x+dx*t,s.y+dy*.61*t)}
  if(d>stride)continue;
  job.path.shift();if(job.path.length)continue;
  job.at=job.target;job.working=true;job.elapsed=0;job.visits++;
  job.pause=5+(seed+job.visits*7)%9;
 }
}
