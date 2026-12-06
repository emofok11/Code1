"use strict";
// Eight subdivisions per bar. Digits index a pentatonic scale; dots leave room for the landscape.
const landscapeScores={
 cottage:   [55,60,"qin","room",   "0...2.1.|0.......|2..4.2..|1...0..."],
 village:   [75,62,"dizi","river", "2..4.5..|4.2.1...|0..2.4.2|1...0..."],
 reedbank:  [78,57,"xiao","reeds", "1...2.4.|5..4..2.|1.0..1..|4...2..."],
 hill:      [58,65,"xiao","bell",  "4...5..7|6...4...|2..4..5.|4...2..."],
 street:    [86,62,"pipa","canal", "2.45.4.2|1..2.0..|4.5.7.6.|5..2...."],
 market:    [94,64,"pipa","wood",  "2.42.54.|2..1.0.1|4.65.42.|1.2..0.."],
 station:   [81,57,"se","rail",    "0..2.4..|1..0..1.|2....4.5|4..1.0.."],
 bureau:    [62,55,"qin","room",   "0..1..2.|4...1...|2.1..0..|1......."],
 tea:       [65,64,"se","kettle",  "4...2.1.|2...4...|5..4..2.|1...0..."],
 southWard: [82,60,"dizi","canal", "0.2.4..5|4..2....|5.6.5.4.|2...0..."],
 eastWard:  [70,67,"se","garden",  "2..1..0.|1.2.4...|5..6.4..|2..1...."],
 den:       [49,60,"qin","cave",   "0.....4.|2.......|4...1...|0......."],
 garden:    [72,62,"xiao","garden","1..4.2..|0...2...|4..5..4.|2..1...."],
 court:     [86,50,"drum","wind",  "0..0.24.|2...1.0.|4..5.2.1|0......."],
 works:     [92,52,"se","iron",    "0.1..0.2|4...2.1.|0..2..0.|1...4..."],
 forest:    [63,59,"xiao","woods", "4...6.5.|2..1....|5...7..6|4..2...."],
 northRidge:[60,57,"qin","wind",   "5....4..|2...1.0.|4.....2.|1...0..."],
 southShoal:[79,64,"dizi","surf",  "2..4.5.6|5...4...|6.7.6.4.|2..1.0.."],
 furnace:   [101,48,"drum","iron", "0.0..1.2|4.2..0..|5..4.2.1|0.1.0..."],
 shrine:    [66,61,"se","cave",    "6...4.2.|1...4...|7..6...4|2.....1."]
};
const worldAudio=(()=>{
 let playCue,ctx,master,music,ambience,voice,noise,waves,timer,group=null,bank,unlocked=false,spoken=null;
 const options={music:true,ambience:true,voice:true};
 try{const raw=JSON.parse(localStorage.getItem("shanhai.audio.mix")||"{}");for(const k of Object.keys(options))options[k]=raw?.[k]!==false}catch{}
 function gain(parent,level){const g=ctx.createGain();g.gain.value=level;g.connect(parent);return g}
 function level(g,v,fade=.18){g.gain.setTargetAtTime(v,ctx.currentTime,fade)}
 function settings(){
  if(!ctx)return;
  level(master,saved.sound&&!document.hidden ? .72 : 0,.035);
  level(music,options.music?(spoken?.playing ? .42 : 1):0);
  level(ambience,options.ambience ? .68 : 0);level(voice,options.voice ? .91 : 0,.025)
 }
 function open(){
  if(ctx)return;
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
  ctx=new Context();master=gain(ctx.destination,.72);music=gain(master,1);ambience=gain(master,.68);voice=gain(master,.91);
  playCue=createFoley(ctx,master);
  waves={};const colors={qin:[1,.60,.25,.16,.08,.04],se:[1,.42,.26,.08,.13,.05,.02],pipa:[1,.58,.42,.21,.13,.06],xiao:[1,.10,.18,.04,.04],dizi:[1,.19,.28,.08,.04],bell:[1,.13,.32,.12,.10],drum:[1,.32,.10]};
  for(const [id,overtones] of Object.entries(colors))waves[id]=ctx.createPeriodicWave(new Float32Array(overtones.length+1),Float32Array.from([0,...overtones]));
  noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);const n=noise.getChannelData(0);let brown=0;
  for(let i=0;i<n.length;i++){brown=(brown+.12*(Math.random()*2-1))*.98;n[i]=brown}
  settings();timer=setInterval(pump,110)
 }
 function tone(bus,kind,pitch,at,duration,volume){
  const hz=440*Math.pow(2,(pitch-69)/12),o=ctx.createOscillator(),g=ctx.createGain(),filter=ctx.createBiquadFilter();
  const reed=kind==="xiao"||kind==="dizi",attack=reed ? .09 : .009;
  o.setPeriodicWave(waves[kind]);o.frequency.setValueAtTime(hz*(reed?.987:kind==="drum"?1.65:1.003),at);o.frequency.exponentialRampToValueAtTime(hz,at+(reed?.12:.07));
  filter.type="lowpass";filter.frequency.setValueAtTime(Math.min(8500,hz*(reed?6:10)),at);filter.frequency.exponentialRampToValueAtTime(Math.max(120,hz*(reed?4:1.7)),at+duration);
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+attack);
  if(reed)g.gain.exponentialRampToValueAtTime(volume*.83,at+duration*.65);
  g.gain.exponentialRampToValueAtTime(.0001,at+duration);
  o.connect(filter).connect(g).connect(bus);
  let lfo,depth;
  if(reed){lfo=ctx.createOscillator();depth=ctx.createGain();lfo.frequency.value=4.7;depth.gain.setValueAtTime(0,at);depth.gain.linearRampToValueAtTime(11,at+.23);lfo.connect(depth).connect(o.detune);lfo.start(at);lfo.stop(at+duration)}
  o.onended=()=>{o.disconnect();g.disconnect();filter.disconnect();lfo?.disconnect();depth?.disconnect()};o.start(at);o.stop(at+duration+.015)
 }
 function nextScene(){return run?.room||(mode==="city"?city.area:mode==="den"?"den":"court")}
 function enter(id){
  const old=group;
  if(old){level(old.room,0,.30);level(old.air,0,.30);setTimeout(()=>{old.source.stop();old.swell.stop();for(const n of old.nodes)n.disconnect()},2200)}
  const [bpm,key,lead,place,score]=landscapeScores[id]||landscapeScores.court;
  const room=gain(music,0),air=gain(ambience,0),delay=ctx.createDelay(1),wet=gain(room,.16),send=gain(room,1);
  delay.delayTime.value=place==="cave"?.36:.205;send.connect(delay).connect(wet);
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),swell=ctx.createOscillator(),depth=ctx.createGain();
  const cut={room:360,river:1550,reeds:1100,bell:1150,canal:990,wood:730,rail:320,kettle:1800,garden:1420,cave:560,wind:820,iron:410,woods:1280,surf:1850}[place];
  source.buffer=noise;source.loop=true;filter.type=place==="rail"||place==="iron"?"bandpass":"lowpass";filter.Q.value=.7;filter.frequency.value=cut;
  swell.frequency.value=place==="surf"?.17:.075;depth.gain.value=cut*.36;swell.connect(depth).connect(filter.frequency);
  source.connect(filter).connect(air);source.start();swell.start();
  level(room,1,.34);level(air,place==="room"?.022:place==="surf"?.155:.084,.55);
  group={id,room,air,send,source,swell,nodes:[source,filter,swell,depth,send,delay,wet,air,room],key,lead,place,score:score.replaceAll("|",""),step:0,next:ctx.currentTime+.04,beat:30/bpm}
 }
 const scale=[0,2,5,7,9];
 function note(g,n){return g.key+12*Math.floor(n/5)+scale[(n%5+5)%5]}
 function playStep(g){
  const i=g.step%32,bar=Math.floor(i/8),verse=Math.floor(g.step/32)%4,at=g.next,b=g.beat;
  const symbol=g.score[i],accent=i%4===0?1:.80;
  if(symbol!=="."){
   let degree=Number(symbol);if(verse===2&&i%8===6)degree+=2;if(verse===3&&i>=28)degree=i===28?2:0;
   let gap=1;while(gap<5&&g.score[(i+gap)%32]===".")gap++;
   const lead=g.lead==="drum"?"qin":g.lead,reed=["xiao","dizi"].includes(lead);
   tone(g.send,lead,note(g,degree)+(reed?12:0),at,reed?Math.max(.35,gap*b*.89):Math.min(2.9,(gap+1)*b),.128*accent)
  }
  if(i%8===0)tone(g.send,"qin",note(g,[0,2,3,0][bar])-12,at,Math.min(3.5,b*7),.115);
  if(i%8===5&&verse!==0)tone(g.send,"se",note(g,[2,0,4,2][bar]),at,b*2.6,.055);
  if(g.lead==="drum"&&i%4===0)tone(g.send,"drum",bar%2?34:32,at,.29,.13);
  if(i===23&&["bell","cave"].includes(g.place))tone(g.air,"bell",g.key+19,at,2.5,.30);
  if(["rail","iron","wood"].includes(g.place)&&i%8===3)tone(g.air,"pipa",g.place==="rail"?40:52,at,.11,.24);
  if(["garden","reeds","river","woods"].includes(g.place)&&i===12&&verse%2===0){tone(g.air,"dizi",87,at,.18,.13);tone(g.air,"dizi",91,at+.22,.22,.11)}
  g.step++;g.next+=b
 }
 function pump(){
  if(!ctx||ctx.state!=="running"||!saved.sound||document.hidden)return;
  const id=nextScene();if(group?.id!==id)enter(id);
  if(id==="station"){
   const open=railService().boarding;
   if(group.boarding!==undefined&&open!==group.boarding){
    tone(group.air,"bell",open?76:72,ctx.currentTime+.02,.55,.56);
    tone(group.air,"bell",open?81:67,ctx.currentTime+.39,.75,.49)
   }
   group.boarding=open
  }
  if(group.next<ctx.currentTime-.15)group.next=ctx.currentTime+.025;
  while(group.next<ctx.currentTime+.30)playStep(group)
 }
 function unlock(){
  if(!saved.sound||document.hidden)return;
  try{open();if(!ctx)return;unlocked=true;if(ctx.state==="suspended")ctx.resume().then(pump).catch(()=>{});else pump();settings();syncVoice()}catch{}
 }
 function stopVoice(){
  const s=spoken;spoken=null;if(!s)return;
  s.resolve?.();try{s.node?.stop()}catch{}settings()
 }
 const voiceRanges=new Map();
 async function readVoiceClip(clip){
  const [offset,length]=clip,end=offset+length;
  if(bank)return bank.slice(offset,end);
  const url=artSource("dialogue.bank");
  if(url.startsWith("data:")){
   bank=Uint8Array.from(atob(url.slice(url.indexOf(",")+1)),c=>c.charCodeAt(0)).buffer;
   return bank.slice(offset,end)
  }
  const r=await fetch(url,{headers:{Range:"bytes="+offset+"-"+(end-1)}});
  if(!r.ok)throw Error("voice bank");
  const data=await r.arrayBuffer();
  if(r.status===206){if(data.byteLength!==length)throw Error("Incomplete clip");return data}
  if(data.byteLength<end)throw Error("Incomplete bank");
  bank=data;return bank.slice(offset,end)
 }
 function voiceClip(clip){
  if(!voiceRanges.has(clip[0]))voiceRanges.set(clip[0],readVoiceClip(clip).catch(e=>{voiceRanges.delete(clip[0]);throw e}));
  return voiceRanges.get(clip[0])
 }
 function finishSpeech(s){if(spoken!==s)return;s.playing=false;s.resolve();settings()}
 async function speak(state,page,text,enabled){
  if(spoken?.state===state&&spoken.page===page)return spoken.done;
  stopVoice();if(!text||!enabled||!unlocked||!saved.sound||!options.voice||document.hidden||!ctx)return;
  const clip=voiceClips[state.who]?.[text];
  if(!clip)return;
  let resolve;const done=new Promise(ok=>resolve=ok),s={state,page,done,resolve,playing:true};spoken=s;settings();
  try{
   const buffer=await voiceClip(clip);if(spoken!==s)return done;
   const decoded=await ctx.decodeAudioData(buffer.slice(0));if(spoken!==s)return done;
   s.node=ctx.createBufferSource();s.node.buffer=decoded;s.node.connect(voice);
   s.node.onended=()=>{s.node.disconnect();finishSpeech(s)};s.node.start()
  }catch{finishSpeech(s)}
  return done
 }
 function syncVoice(){if(conversation&&panelName==="dialogue"){const s=conversation,p=s.pages[s.page];speak(s,s.page,p.text,!p.narrative&&s.kind!=="accepted"&&!(s.kind==="brief"&&stage(s.questId)==="active"))}}
 function refresh(){if(!saved.sound){stopVoice();settings()}else unlock()}
 function controls(panel){
  const wrap=document.createElement("div");wrap.className="sound-options";
  for(const [id,name] of [["music","场景配乐"],["ambience","环境声"],["voice","人物语音"]]){
   const label=document.createElement("label"),box=document.createElement("input");label.className="lens-option";box.type="checkbox";box.checked=options[id];
   box.onchange=()=>{options[id]=box.checked;try{localStorage.setItem("shanhai.audio.mix",JSON.stringify(options))}catch{}if(id==="voice"&&!box.checked)stopVoice();refresh()};
   label.append(box,name);wrap.append(label)
  }
  panel.querySelector(".lens-option")?.after(wrap)
 }
 function effect(f,d,type,v){
  if(!ctx||!saved.sound||document.hidden)return;
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(master);o.onended=()=>{o.disconnect();g.disconnect()};o.start(t);o.stop(t+d)
 }
 for(const event of ["pointerdown","keydown"])window.addEventListener(event,()=>{if(!unlocked||ctx?.state==="suspended")unlock()},{capture:true});
 document.addEventListener("visibilitychange",()=>{if(document.hidden){stopVoice();if(ctx)ctx.suspend().catch(()=>{})}else if(unlocked)refresh()});
 window.addEventListener("pagehide",()=>{stopVoice();clearInterval(timer);if(ctx)ctx.suspend().catch(()=>{})});
 window.addEventListener("pageshow",e=>{if(e.persisted&&ctx){clearInterval(timer);timer=setInterval(pump,110);if(unlocked)refresh()}});
 function foley(id,weight=1){
  if(ctx?.state==="running"&&saved.sound&&!document.hidden)playCue(id,weight)
 }
 return {speak,stopVoice,refresh,controls,effect,foley}
})();
