"use strict";
// Layers are [source, start Hz, end Hz, duration, gain, onset]. Noise frequencies
// follow the resonant filter. Pitched layers follow the oscillator itself.
const soundCues={
 fishCast:[["noise",1300,530,.18,.15],["sine",630,310,.11,.09,.14]],
 fishDip:[["sine",560,305,.10,.14],["noise",1180,860,.09,.09]],
 fishReel:[["noise",1700,560,.18,.18],["triangle",280,470,.2,.08]],
 cable:[["triangle",325,270,.34,.13],["sine",645,536,.25,.08,.03]],
 cableRelease:[["noise",1350,230,.33,.29],["triangle",410,88,.47,.17],["noise",840,125,.21,.14,.27]],
 shrineBell:[["sine",523,519,.84,.15],["sine",1311,1300,.62,.05],["sine",784,780,.53,.075,.16]],
 wood:[["triangle",186,92,.13,.17],["noise",650,290,.29,.31,.055],["sine",105,70,.11,.13,.26]],
 drawer:[["noise",1250,390,.32,.34],["triangle",265,145,.07,.12,.035],["sine",198,126,.10,.16,.30]],
 iron:[["triangle",1460,880,.085,.12],["square",320,205,.07,.04,.065],["noise",1250,170,.19,.30,.10]],
 vault:[["triangle",760,540,.13,.16],["noise",730,180,.37,.40,.09],["sine",130,49,.28,.23,.28]],
 cloth:[["noise",2400,1000,.15,.38],["noise",1500,3100,.22,.31,.11]],
 leaves:[["noise",4600,2400,.095,.28],["noise",3700,5100,.07,.23,.08],["noise",2600,1500,.15,.27,.15]],
 paper:[["noise",1800,5400,.15,.36],["noise",4700,980,.14,.26,.14]],
 ceramic:[["sine",1370,1350,.15,.12],["triangle",2060,2010,.13,.055],["noise",1800,400,.085,.26,.11],["sine",540,720,.11,.075,.15]],
 husk:[["noise",810,250,.17,.32],["noise",1630,530,.19,.26,.10]],
 crystal:[["sine",900,915,.26,.11],["sine",1430,1400,.35,.07,.055]],
 swing:[["noise",560,2300,.11,.31],["noise",2050,740,.09,.18,.07]],
 edge:[["noise",3300,740,.085,.40],["triangle",1350,780,.15,.10],["sine",144,70,.13,.17]],
 whip:[["noise",4100,750,.045,.60],["noise",1170,350,.13,.32,.045],["triangle",420,170,.075,.12]],
 claw:[["noise",2900,600,.064,.48],["noise",3200,760,.075,.41,.055],["triangle",225,80,.085,.10,.075]],
 rise:[["noise",460,3600,.18,.42],["triangle",395,1090,.15,.085]],
 crescent:[["noise",980,4200,.14,.33],["sine",640,1280,.24,.115],["sine",1520,1390,.25,.065,.10]],
 bolt:[["noise",5600,780,.085,.53],["sawtooth",235,55,.13,.09],["sine",122,69,.16,.15]],
 thunder:[["noise",4700,380,.14,.56],["noise",2100,230,.19,.37,.07],["sine",143,49,.38,.22]],
 stormbook:[["noise",4800,440,.13,.52],["noise",3300,310,.16,.43,.085],["noise",1750,150,.26,.39,.19],["sine",117,38,.52,.26]],
 pulse:[["sine",82,230,.15,.22],["noise",750,3200,.18,.27],["sine",320,85,.28,.15,.11]],
 scan:[["sine",435,870,.25,.11],["sine",650,1300,.29,.075,.11]],
 breath:[["noise",740,1650,.45,.23],["sine",290,435,.44,.085]],
 shell:[["triangle",630,585,.27,.11],["sine",939,905,.49,.10],["sine",155,109,.21,.16]],
 phantom:[["noise",2600,410,.28,.25],["sine",570,380,.36,.12],["sine",865,590,.40,.065,.09]],
 moonbook:[["sine",685,690,.39,.12],["sine",1020,990,.42,.08,.08],["sine",1340,1170,.45,.07,.17]],
 flesh:[["noise",920,245,.10,.42],["sine",156,62,.12,.21]],
 beast:[["sawtooth",208,84,.16,.075],["noise",1110,410,.16,.35]],
 beastFall:[["sawtooth",235,53,.34,.075],["noise",1130,210,.36,.36],["sine",124,48,.22,.20,.21]],
 bullHit:[["triangle",116,73,.17,.22],["noise",2070,510,.13,.34]],
 bullFall:[["sawtooth",124,47,.38,.08],["noise",1600,160,.48,.45],["sine",99,35,.46,.26,.16]],
 foxHit:[["sine",920,550,.18,.12],["noise",2650,1050,.12,.30]],
 foxFall:[["sine",1100,620,.30,.14],["sine",1660,750,.44,.085,.08],["noise",3200,490,.48,.28]],
 humanHit:[["noise",750,300,.13,.39],["triangle",152,89,.12,.13]],
 humanFall:[["noise",1190,350,.21,.25],["sine",132,55,.23,.19,.15],["noise",450,150,.24,.38,.20]],
 playerHit:[["sine",186,68,.15,.21],["noise",1750,450,.16,.38],["triangle",315,130,.10,.060,.045]],
 playerFall:[["sine",105,53,.24,.22],["noise",1350,260,.31,.34,.09],["sine",390,195,.49,.11,.15],["sine",587,294,.54,.067,.20]]
};
const chestSounds={scripture:"paper",foxHusk:"crystal",pelt:"husk",supply:"cloth",orebox:"iron",apothecary:"drawer",plant:"leaves",ledger:"wood",circuit:"iron",reliquary:"wood",vault:"vault",rival:"cloth",beast:"husk",bull:"husk"};

function createFoley(ctx,master){
 const air=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.9),ctx.sampleRate),samples=air.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 const bus=ctx.createDynamicsCompressor();bus.threshold.value=-15;bus.ratio.value=5;bus.connect(master);
 const last=new Map();
 return function play(id,weight=1){
  const layers=soundCues[id],now=ctx.currentTime;
  if(!layers||now-(last.get(id)??-1)<.055)return;
  last.set(id,now);
  const pitch=.95+Math.random()*.10;
  for(const [kind,from,to,duration,amp,offset=0] of layers){
   const at=now+offset,end=at+duration,gain=ctx.createGain();
   const filter=ctx.createBiquadFilter(),isNoise=kind==="noise",source=isNoise?ctx.createBufferSource():ctx.createOscillator();
   if(isNoise){source.buffer=air;filter.type="bandpass";filter.Q.value=.75}
   else{source.type=kind;filter.type="lowpass";filter.frequency.value=Math.min(7200,Math.max(from,to)*3)}
   const freq=isNoise?filter.frequency:source.frequency;
   freq.setValueAtTime(from*pitch,at);freq.exponentialRampToValueAtTime(to*pitch,end);
   gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(amp*weight,at+Math.min(.019,duration*.12));
   gain.gain.exponentialRampToValueAtTime(.0001,end);
   source.connect(filter).connect(gain).connect(bus);
   source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};
   if(isNoise)source.start(at,Math.random()*.21);else source.start(at);
   source.stop(end+.005)
  }
 }
}
