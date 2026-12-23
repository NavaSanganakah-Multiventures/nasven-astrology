import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sourceDayKhemraj} from '../src/api/source-day-khemraj.mjs';

const d=(rashi,amsha,kala,vikala)=>({rashi,amsha,kala,vikala});
const kashi={
  shaka:1534,gataMasa:1,gataTithi:14,adhikaAdjustment:0,expectedVaraIndex:0,
  measuredPalabha:5+45/60,signedYojana:-64
};
test('Kashi printed pp4–49: source lunar coordinates through all nine reference grahas and Panchanga',()=>{
  const r=sourceDayKhemraj(kashi);
  assert.equal(r.day.ahargana,1521);
  assert.equal(r.day.chakra,8);
  assert.equal(r.panchanga.vara,'सोमवार');
  assert.equal(r.weekdayChecked,true);
  assert.equal(r.ayanamsha.kala,1090);
  assert.deepEqual(r.stages.luminaries.sun.mean.dms,r.stages.tara.sunMean.dms);
  const expected={
    surya:[d(1,5,42,37),3456],chandra:[d(6,24,14,54),49140],
    mangala:[d(11,5,56,5),2702],budha:[d(1,17,4,1),6212],
    guru:[d(4,2,9,49),322],shukra:[d(2,12,15,47),4220],
    shani:[d(10,26,42,29),267],rahu:[d(1,14,21,3),-191],
    ketu:[d(7,14,21,3),-191]
  };
  assert.equal(Object.keys(r.grahas).length,9);
  for(const [name,[position,speed]] of Object.entries(expected)){
    assert.deepEqual(r.grahas[name].dms,position,name);
    assert.equal(r.grahas[name].speedVikala,speed,name);
    assert.ok(r.grahas[name].reference);
  }
  assert.equal(r.panchanga.tithi.name,'पूर्णिमा');
  assert.equal(r.panchanga.karana.name,'भद्रा');
  assert.equal(r.panchanga.nakshatra.name,'विशाखा');
  assert.equal(r.panchanga.yoga.name,'वरीयान्');
  assert.equal(r.panchanga.tithi.bhogya.totalPala,54*60+11);
  assert.equal(r.dayNight.dayPala+r.dayNight.nightPala,3600);
});
test('known weekday adjusts source count; absence is explicit; no Gregorian birth-time fallback',()=>{
  const input={...kashi,shaka:1555,gataMasa:0,gataTithi:0,adhikaAdjustment:-1,expectedVaraIndex:4};
  const r=sourceDayKhemraj(input);
  assert.equal(r.day.aharganaRaw,1094);
  assert.equal(r.day.ahargana,1095);
  assert.equal(r.panchanga.vara,'शुक्रवार');
  assert.equal(r.stages.tara.ahargana,1095);
  assert.equal(r.stages.node.ahargana,1095);
  const {expectedVaraIndex,...without}=input;
  const raw=sourceDayKhemraj(without);
  assert.equal(raw.day.ahargana,1094);
  assert.equal(raw.panchanga.weekdayMatched,null);
  assert.equal(raw.weekdayChecked,false);
  assert.notEqual(raw.grahas.surya.deg,r.grahas.surya.deg);
  assert.throws(()=>sourceDayKhemraj({...input,date:'2026-12-23'}),/Unsupported input/);
  assert.throws(()=>sourceDayKhemraj({...input,expectedVaraIndex:0}),/±1/);
});
