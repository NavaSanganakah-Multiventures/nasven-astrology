import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceNightlyInnerTaraKhemraj as f} from '../src/api/source-nightly-inner-tara-khemraj.mjs';
const sourceInput={shaka:1534,gataMasa:1,gataTithi:14,adhikaAdjustment:0,expectedVaraIndex:0,measuredPalabha:5.75,signedYojana:-64};
test('source Kashi day: source-rule-derived Budha and Shukra set; mean/second centre, pata and karna truly renew',()=>{
 const b=f({sourceInput,planet:'budha'}),s=f({sourceInput,planet:'shukra'});
 for(const r of [b,s]){
   assert.equal(r.day.day.ahargana,1521);assert.equal(r.elapsedDayPala,1986);
   assert.equal(r.nightLengthPala,1614);assert.deepEqual(r.classification,{event:'set',direction:'west'});
   assert.equal(r.sunset.sunVikala,130463);
   assert.ok(r.first);assert.ok(r.refined);
   assert.notEqual(r.first.meanShighraCenterVikala,r.first.secondCenterVikala);
   assert.notEqual(r.first.meanShighraCenterVikala,r.refined.meanShighraCenterVikala);
   assert.notEqual(r.first.secondCenterVikala,r.refined.secondCenterVikala);
   assert.notEqual(r.first.geometry.pataVikala,r.refined.geometry.pataVikala);
   assert.notEqual(r.first.geometry.computed.karnaVikala,r.refined.geometry.computed.karnaVikala);
   assert.equal(r.withinNight,true);
 }
 assert.deepEqual([b.sunset.meanShighraCenterVikala,b.sunset.secondCenterVikala,b.first.sharaPratiAngula,b.refined.sharaPratiAngula,b.refined.interval.basePala],[176259,173074,2128,2131,141]);
 assert.deepEqual([s.sunset.meanShighraCenterVikala,s.sunset.secondCenterVikala,s.first.sharaPratiAngula,s.refined.sharaPratiAngula,s.refined.interval.basePala],[345719,341444,2528,2533,428]);
});
test('source-derived east rise and an outside-night candidate stay separate from a daytime result',()=>{
 const {expectedVaraIndex,...base}=sourceInput;
 const r=f({sourceInput:{...base,gataMasa:0},planet:'budha'});
 assert.deepEqual(r.classification,{event:'rise',direction:'east'});
 assert.ok(r.refined);assert.equal(r.refined.interval.basePala,1582);
 const outside=f({sourceInput:{...base,gataMasa:2,gataTithi:28},planet:'budha'});
 assert.equal(outside.first.interval.basePala,3592);
 assert.equal(outside.refined,null);assert.equal(outside.withinNight,false);
 assert.equal(outside.reason,'interval outside source nighttime');
});
test('inner Tara only, explicit source inputs; no Gregorian shortcut',()=>{
 assert.throws(()=>f({sourceInput,planet:'guru'}),/Inner tara only/);
 assert.throws(()=>f({sourceInput,planet:'budha',date:'2026-12-24'}),/Unsupported input/);
});

test('source-rule-derived boundary, nata limit and rejected refined intervals have no usable refined result',()=>{
 const base={shaka:1532,gataMasa:0,gataTithi:0,adhikaAdjustment:0,measuredPalabha:20,signedYojana:-64};
 const firstNata=f({sourceInput:base,planet:'shukra'});
 assert.ok(firstNata.first);assert.equal(firstNata.first.nataVikala,-301426);
 assert.equal(firstNata.first.interval,null);assert.equal(firstNata.refined,null);
 assert.equal(firstNata.withinNight,false);assert.equal(firstNata.reason,'nata outside source drikkarma table');
 const laterInterval=f({sourceInput:{...base,gataMasa:6,gataTithi:1},planet:'budha'});
 assert.equal(laterInterval.first.interval.basePala,1736);
 assert.equal(laterInterval.first.withinNight,true);assert.equal(laterInterval.refined,null);
 assert.equal(laterInterval.withinNight,false);assert.equal(laterInterval.reason,'interval outside source nighttime');
 const laterNata=f({sourceInput:{...base,gataMasa:10,gataTithi:5},planet:'budha'});
 assert.equal(laterNata.first.interval.basePala,2441);
 assert.equal(laterNata.first.withinNight,true);assert.equal(laterNata.refined,null);
 assert.equal(laterNata.withinNight,false);assert.equal(laterNata.reason,'nata outside source drikkarma table');
 const crossing=f({sourceInput:{...base,shaka:1533,gataMasa:9,gataTithi:4},planet:'budha'});
 assert.equal(crossing.first.interval.basePala,2542);
 assert.equal(crossing.refined,null);assert.equal(crossing.withinNight,false);
 assert.equal(crossing.reason,'refinement crosses source conjunction/opposition boundary');
 const boundary=f({sourceInput:{...base,shaka:1544,gataMasa:10,gataTithi:22,measuredPalabha:15},planet:'shukra'});
 assert.equal(boundary.sunset.sunVikala,1136960);assert.equal(boundary.sunset.planetVikala,1136960);
 assert.equal(boundary.classification,null);assert.equal(boundary.first,null);assert.equal(boundary.refined,null);
 assert.equal(boundary.withinNight,false);assert.equal(boundary.reason,'source sunset conjunction/opposition boundary');
});
