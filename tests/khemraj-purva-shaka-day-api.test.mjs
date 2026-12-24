import test from 'node:test';import assert from 'node:assert/strict';
import {purvaShakaDerivedDayKhemraj} from '../src/api/purva-shaka-day-khemraj.mjs';
const d=(rashi,amsha,kala,vikala)=>({rashi,amsha,kala,vikala});
// p209 source coordinates, plus synthetic measured Kashi geometry from earlier chapters.
// This is not an independently printed true-graha example for the pre-Shaka day.
const input={shaka:1441,gataMasa:3,gataTithi:14,measuredPalabha:5.75,signedYojana:-64,expectedVaraIndex:2};
test('p209 independent backward day, weekday and mean Sun; derived true chain remains labelled',()=>{
 const r=purvaShakaDerivedDayKhemraj(input);
 assert.equal(r.day.ahargana,282);assert.equal(r.day.vara,'बुधवार');assert.equal(r.weekdayChecked,true);
 assert.deepEqual(r.stages.backward.means.surya.dms,d(2,11,44,34));
 assert.equal(r.ayanamsha.kala,997);
 const expected={surya:d(2,11,57,3),chandra:d(7,17,45,25),mangala:d(4,4,28,51),budha:d(3,5,59,15),guru:d(5,28,9,38),shukra:d(3,5,0,51),shani:d(9,3,10,13),rahu:d(1,12,34,47),ketu:d(7,12,34,47)};
 assert.equal(Object.keys(r.grahas).length,9);
 for(const [name,position] of Object.entries(expected)){
  assert.deepEqual(r.grahas[name].dms,position);assert.ok(Number.isFinite(r.grahas[name].speedVikala));assert.match(r.grahas[name].reference,/derived/);
 }
 assert.equal(r.dayNight.dayPala+r.dayNight.nightPala,3600);
 // Printed lunar coordinate says Shukla15, but derived source tithi at this
 // illustrative geometry is Trayodashi. Do not fit means or tithi to input.
 assert.equal(r.panchanga.tithi.name,'त्रयोदशी');
 assert.deepEqual(r.tithiConsistency,{sourceTithiOrdinal:15,derivedTithiOrdinal:13,same:false});
 assert.match(r.scope,/not independently printed/);
});
test('pre-Shaka weekday mismatch, epoch edge and unverified Gregorian input refused',()=>{
 assert.throws(()=>purvaShakaDerivedDayKhemraj({...input,expectedVaraIndex:3}),/weekday mismatch/);
 assert.throws(()=>purvaShakaDerivedDayKhemraj({...input,shaka:443}),/shaka/);
 assert.throws(()=>purvaShakaDerivedDayKhemraj({...input,date:'2000-01-01'}),/Unsupported input/);
 assert.throws(()=>purvaShakaDerivedDayKhemraj({...input,shaka:1431,gataMasa:1}),/negative remaining months/);
 const {expectedVaraIndex,...without}=input;
 assert.equal(purvaShakaDerivedDayKhemraj(without).weekdayChecked,false);
});
