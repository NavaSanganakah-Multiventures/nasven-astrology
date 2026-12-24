import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceCountDayKhemraj,sourceDayKhemraj} from '../src/api/source-day-khemraj.mjs';
import {ishtaCountDayKhemraj,ishtaDayKhemraj} from '../src/api/ishta-day-khemraj.mjs';
import {ishtaCountLuminariesKhemraj} from '../src/api/ishta-luminaries-khemraj.mjs';
const d=(rashi,amsha,kala,vikala)=>({rashi,amsha,kala,vikala});
const local={measuredPalabha:5.75,signedYojana:-64};
const p151={...local,shaka:1532,ahargana:747,chakra:8,expectedVaraIndex:3};
test('p151 directly printed count and weekday: Sun exact, Venus difference retained without changing count',()=>{
 const r=sourceCountDayKhemraj(p151);
 assert.equal(r.day.inputKind,'explicit-source-count');assert.equal(r.day.ahargana,747);assert.equal(r.day.weekdayCorrection,0);
 assert.equal(r.day.vara,'गुरुवार');assert.equal(r.weekdayChecked,true);
 assert.deepEqual(r.grahas.surya.dms,d(11,23,32,26));assert.equal(r.grahas.surya.speedVikala,3540);
 assert.deepEqual(r.grahas.shukra.dms,d(11,13,11,47)); // p151 print11|13|14|29
 assert.equal(r.grahas.shukra.speedVikala,4493);
 const {expectedVaraIndex,...withoutWeekday}=p151;
 assert.equal(sourceCountDayKhemraj(withoutWeekday).weekdayChecked,false);
 assert.throws(()=>sourceCountDayKhemraj({...p151,expectedVaraIndex:2}),/weekday disagrees/);
 // p151 lunar-date calculation conflict is not used to modify printed count.
 assert.throws(()=>sourceDayKhemraj({...local,shaka:1532,gataMasa:0,gataTithi:4,adhikaAdjustment:0,expectedVaraIndex:3}),/weekday/);
});
test('p84 printed counts yield the same grahas and lagna as independently derived lunar coordinates',()=>{
 const input={...local,shaka:1542,ahargana:636,chakra:9,expectedVaraIndex:2,ishtaPala:2291};
 const r=ishtaCountDayKhemraj(input);
 assert.deepEqual(r.grahas.surya.dms,d(8,0,9,26));
 assert.deepEqual(r.grahas.chandra.dms,d(1,29,36,6));
 assert.deepEqual(r.grahas.rahu.dms,d(7,28,23,26));
 const lunar=ishtaDayKhemraj({...local,shaka:1542,gataMasa:8,gataTithi:14,adhikaAdjustment:0,expectedVaraIndex:2,ishtaPala:2291});
 assert.deepEqual(r.grahas,lunar.grahas);assert.deepEqual(r.lagna,lunar.lagna);
 const lum=ishtaCountLuminariesKhemraj(input);assert.deepEqual(lum.sun.dms,r.grahas.surya.dms);
 assert.equal(r.panchanga.vara,'बुधवार');
});
test('strict explicit source counts, Shaka cycle and input validation; no civil or duplicate correction fields',()=>{
 assert.throws(()=>sourceCountDayKhemraj({...p151,chakra:9,expectedVaraIndex:undefined}),/chakra does not match/);
 assert.throws(()=>sourceCountDayKhemraj({...p151,chakra:9}),/chakra does not match/);
 for(const shaka of [undefined,1441,1532.5,22044,Number.MAX_SAFE_INTEGER]){
   assert.throws(()=>sourceCountDayKhemraj({...p151,shaka}),/shaka/);
 }
 assert.throws(()=>sourceCountDayKhemraj({...p151,ahargana:747.5}),/ahargana/);
 assert.throws(()=>sourceCountDayKhemraj({...p151,date:'2027-01-19'}),/Unsupported input/);
 assert.throws(()=>ishtaCountDayKhemraj({...p151,ishtaPala:3600}),/ishtaPala/);
 assert.throws(()=>ishtaCountDayKhemraj({...p151,ishtaPala:824,localCharaShift:92}),/Unsupported input/);
});
