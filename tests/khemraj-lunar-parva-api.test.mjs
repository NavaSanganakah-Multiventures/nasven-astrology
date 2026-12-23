import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lunarParvaKhemraj} from '../src/api/lunar-parva-khemraj.mjs';
import {dmsToDegrees as d} from '../src/core/units.mjs';
const fixture={basePala:38*60+11,sunDeg:d(8,0,9,26),moonDeg:d(1,29,36,6),
  rahuDeg:d(7,28,23,26),sunSpeedVikala:61*60+11,moonSpeedVikala:823*60+50};
const p=(rashi,amsha,kala,vikala)=>({rashi,amsha,kala,vikala});
test('p84–90 actual printed full moon correction and lunar contacts',()=>{
  const r=lunarParvaKhemraj(fixture);
  assert.equal(r.tithi.elapsed,14);
  assert.equal(r.correctionPala,157);
  assert.equal(r.midpoint.totalPala,40*60+48);
  assert.deepEqual(r.sun.dms,p(8,0,12,6));
  // p84 prints Moon 2|0|12|6; signed complete-vikala chalana gives 2|0|12|1.
  assert.deepEqual(r.moon.dms,p(2,0,12,1));
  assert.deepEqual(r.rahu.dms,p(7,28,23,18));
  assert.equal(r.shara.sharaPratiAngula,170);
  assert.equal(r.shara.direction,'उत्तर');
  assert.deepEqual(r.bimba,{suryaPratiAngula:667,chandraPratiAngula:667,bhuPratiAngula:1690});
  assert.equal(r.contacts.grasa,16*60+48);
  assert.equal(r.contacts.khagrasa,5*60+41);
  assert.equal(r.contacts.sparsha.totalPala,36*60+9);
  assert.equal(r.contacts.moksha.totalPala,45*60+21);
  assert.equal(r.contacts.sammilana.totalPala,38*60+51);
  assert.equal(r.contacts.unmilana.totalPala,42*60+39);
  assert.equal(r.contactStatus,'source-eclipse');
});
test('following pratipada subtracts elapsed time; wrong phase and unsupported date rejected',()=>{
  const r=lunarParvaKhemraj({...fixture,basePala:1000,sunDeg:0,moonDeg:180.5,rahuDeg:30});
  assert.ok(r.correctionPala<0);
  assert.equal(r.contactStatus,'no-source-eclipse');
  assert.equal(r.contacts.exists,false);
  const outside=lunarParvaKhemraj({...fixture,basePala:1,sunDeg:0,moonDeg:180.5});
  assert.equal(outside.contacts,null);
  assert.equal(outside.contactStatus,'midpoint-outside-source-day');
  assert.throws(()=>lunarParvaKhemraj({...fixture,moonDeg:fixture.sunDeg}),/Full moon/);
  assert.throws(()=>lunarParvaKhemraj({...fixture,date:'2000-01-01'}),/Unsupported input/);
});
