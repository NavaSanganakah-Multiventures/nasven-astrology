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
