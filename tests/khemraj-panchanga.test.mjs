import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dmsToDegrees as d} from '../src/core/units.mjs';
import {panchangaLimbsKhemraj as p} from '../src/panchanga/limbs-khemraj.mjs';

const r = p({sunDeg:d(1,5,42,37),moonDeg:d(6,24,14,54),sunSpeedVikala:57*60+36,moonSpeedVikala:819*60});
test('पृ.30: पूर्णिमा गत 14, भुक्त 2 घटी 32 पल, भोग्य 54 घटी 11 पल',()=>{
  assert.equal(r.tithi.elapsed,14);assert.equal(r.tithi.name,'पूर्णिमा');
  assert.equal(r.tithi.bhuktaVikala,32*60+17);
  assert.equal(r.tithi.bhukta.totalPala,2*60+32);
  assert.equal(r.tithi.bhogya.totalPala,54*60+11);
});
test('पृ.31: भद्रा का भोग्य 25 घटी 49 पल',()=>{
  assert.equal(r.karana.name,'भद्रा');assert.equal(r.karana.bhogya.totalPala,25*60+49);
});
test('पृ.31: विशाखा, भुक्त 18 घटी 40 पल, भोग्य 39 घटी 56 पल',()=>{
  assert.equal(r.nakshatra.elapsed,15);assert.equal(r.nakshatra.name,'विशाखा');
  assert.equal(r.nakshatra.bhukta.totalPala,18*60+40);
  assert.equal(r.nakshatra.bhogya.totalPala,39*60+56);
});
test('पृ.31: वरीयान्, भुक्त 54 घटी 35 पल, भोग्य 10 पल',()=>{
  assert.equal(r.yoga.elapsed,17);assert.equal(r.yoga.name,'वरीयान्');
  assert.equal(r.yoga.bhukta.totalPala,54*60+35);
  assert.equal(r.yoga.bhogya.totalPala,10);
});
test('करण सीमा: 0, 342, 348 और 354 अंश पर चार स्थिर करण',()=>{
  for(const [moon,expected] of [[0,'किंस्तुघ्न'],[342,'शकुनि'],[348,'चतुष्पद'],[354,'नाग'],[6,'बव'],[12,'बालव'],[42,'भद्रा']]){
    assert.equal(p({sunDeg:0,moonDeg:moon,sunSpeedVikala:3500,moonSpeedVikala:47000}).karana.name,expected);
  }
  const a=p({sunDeg:350,moonDeg:2,sunSpeedVikala:3500,moonSpeedVikala:47000});
  assert.equal(a.tithi.index,2);assert.equal(a.tithi.bhukta.totalPala,0);
  assert.throws(()=>p({sunDeg:0,moonDeg:0,sunSpeedVikala:10,moonSpeedVikala:10}),/गति/);
});
