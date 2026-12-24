import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceGrahaYutiKhemraj,sourceCountGrahaYutiKhemraj,sourceLunarDateGrahaYutiKhemraj} from '../src/api/source-grahayuti-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const first={planet:'mangala',spashtaVikala:v(10,6,35,9),signedDailySpeedVikala:2570,shighraKarnaVikala:v(0,8,52)};
const second={planet:'shani',spashtaVikala:v(10,2,58,44),signedDailySpeedVikala:183,shighraKarnaVikala:v(0,11,13)};
const sharaAtYuti={firstSharaPratiAngula:-971,secondSharaPratiAngula:-847};
test('pp179–183 printed Mars–Saturn bimba, elapsed yuti, moved positions and shara separation',()=>{
 const r=sourceGrahaYutiKhemraj({first,second,sharaAtYuti});
 assert.equal(r.first.bimba.bimbaPratiAngula,110);
 assert.equal(r.second.bimba.bimbaPratiAngula,93);
 assert.deepEqual(r.timing,{signedIntervalPala:-19583,state:'past',firstAtYutiVikala:v(10,2,42,9),secondAtYutiVikala:v(10,2,42,9)});
 assert.deepEqual(r.separation,{separationPratiAngula:124,halfSumPratiAngula:101.5,disksOverlap:false,firstRelativeDirection:'south'});
 assert.equal(sourceGrahaYutiKhemraj({first,second}).separation,null);
});
test('same-direction and opposite-direction speed, equal speed and wraparound',()=>{
 const a={...first,spashtaVikala:1295999,signedDailySpeedVikala:7200};
 const b={...second,spashtaVikala:0,signedDailySpeedVikala:-3600};
 const r=sourceGrahaYutiKhemraj({first:a,second:b});
 assert.equal(r.timing.state,'future');assert.equal(r.timing.signedIntervalPala,0);
 const equal={...b,signedDailySpeedVikala:7200};
 assert.equal(sourceGrahaYutiKhemraj({first:a,second:equal}).timing.state,'undefined');
 assert.throws(()=>sourceGrahaYutiKhemraj({first:a,second:equal,sharaAtYuti}),/No unique/);
});
test('source-only inputs and explicit Guru table discrepancy',()=>{
 assert.throws(()=>sourceGrahaYutiKhemraj({first,second:{...second,planet:'mangala'}}),/distinct/);
 assert.throws(()=>sourceGrahaYutiKhemraj({first,second:{...second,planet:'chandra'}}),/Five tara/);
 assert.throws(()=>sourceGrahaYutiKhemraj({first,second:{...second,spashtaVikala:(first.spashtaVikala+648000)%1296000}}),/Opposite/);
 assert.throws(()=>sourceGrahaYutiKhemraj({first:{...first,signedDailySpeedVikala:NaN},second}),/signedDailySpeed/);
 assert.throws(()=>sourceGrahaYutiKhemraj({first,second,dayShara:sharaAtYuti}),/Unsupported input/);
 assert.throws(()=>sourceGrahaYutiKhemraj({first,second,sharaAtYuti:{...sharaAtYuti,firstSharaPratiAngula:Number.MAX_SAFE_INTEGER}}),/firstShara/);
 const r=sourceGrahaYutiKhemraj({first:{...first,planet:'guru'},second});
 assert.match(r.guruBimbaDivisorBasis,/table 16/);
});
test('pp179–183 source count 778 chakra8 yields independently printed means, true grahas and yuti',()=>{
 const input={ahargana:778,chakra:8,firstPlanet:'mangala',secondPlanet:'shani',sharaAtYuti};
 const r=sourceCountGrahaYutiKhemraj({...input,comparisonKarna:{firstKarnaVikala:v(0,8,52),secondKarnaVikala:v(0,11,13)}});
 assert.equal(r.sunMean.meanVikala,v(0,21,55,30));
 assert.equal(r.firstStages.mean.meanVikala,v(9,0,33,51));
 assert.equal(r.secondStages.mean.meanVikala,v(10,5,45,59));
 assert.equal(r.computed.first.spashtaVikala,first.spashtaVikala);
 assert.equal(r.computed.second.spashtaVikala,second.spashtaVikala);
 assert.equal(r.computed.first.signedDailySpeedVikala,2570);
 assert.equal(r.computed.second.signedDailySpeedVikala,183);
 assert.equal(r.computed.first.shighraKarnaVikala,v(0,8,52,44));
 assert.equal(r.computed.second.shighraKarnaVikala,v(0,11,13,16));
 assert.equal(r.computed.first.bimba.bimbaPratiAngula,110);
 assert.equal(r.computed.second.bimba.bimbaPratiAngula,92);
 assert.equal(r.comparison.second.bimba.bimbaPratiAngula,93);
 assert.equal(r.computed.timing.signedIntervalPala,-19583);
 assert.equal(r.computed.separation.disksOverlap,false);
 assert.equal(r.comparison.separation.halfSumPratiAngula,101.5);
 assert.equal(sourceCountGrahaYutiKhemraj(input).comparison,null);
});
test('p179 source lunar date Shaka1532 Vaishakha Shukla10 Sunday, exact count without weekday correction',()=>{
 const r=sourceLunarDateGrahaYutiKhemraj({sourceDate:{shaka:1532,gataMasa:1,gataTithi:9,adhikaAdjustment:0,expectedVaraIndex:6},firstPlanet:'mangala',secondPlanet:'shani',sharaAtYuti});
 assert.equal(r.day.chakra,8);assert.equal(r.day.ahargana,778);
 assert.equal(r.day.weekdayCorrection,0);assert.equal(r.day.weekdayMatched,true);
 assert.equal(r.computed.timing.signedIntervalPala,-19583);
});

test('original pp180–181 literal printed karna and speed conflict with worked arithmetic',()=>{
 // Same-edition original JP2 leaves194–198: 8;55 introductory karna vs 8;52 worked;
 // p179 Mars speed42;50 vs p181 printed52;50. No runtime default replacement.
 const worked=sourceGrahaYutiKhemraj({first,second});
 const literalKarna=sourceGrahaYutiKhemraj({first:{...first,shighraKarnaVikala:v(0,8,55)},second});
 assert.deepEqual(worked.first.bimba,{correctionKala:30,bimbaPratiAngula:110});
 assert.deepEqual(literalKarna.first.bimba,{correctionKala:29,bimbaPratiAngula:109});
 // Compare the printed p180 final line with the independent p180 arithmetic and p183 value.
 const p180PrintedBimba=60+5;
 const p183PrintedBimba=60+50;
 const p180WorkedBimba=(5*60+30)/3;
 assert.equal(worked.first.bimba.bimbaPratiAngula,p180WorkedBimba);
 assert.equal(worked.first.bimba.bimbaPratiAngula,p183PrintedBimba);
 assert.equal(worked.first.bimba.bimbaPratiAngula-p180PrintedBimba,45);
 const gap=v(0,3,36,25);
 assert.equal(first.spashtaVikala-second.spashtaVikala,gap);
 assert.equal(Math.floor(gap*3600/(39*60+47)),19583);
 assert.equal(Math.floor(gap*3600/(49*60+47)),15649);
 const literalSpeed=sourceGrahaYutiKhemraj({first:{...first,signedDailySpeedVikala:52*60+50},second});
 assert.deepEqual(literalSpeed.timing,{signedIntervalPala:-15649,state:'past',
  firstAtYutiVikala:v(10,2,45,30),secondAtYutiVikala:v(10,2,45,29)});
 assert.equal(literalSpeed.separation,null); // no shara from a different time
 assert.equal(worked.timing.signedIntervalPala,-19583);
});
