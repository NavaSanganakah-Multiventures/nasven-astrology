import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sourceSolarEclipseKhemraj} from '../src/api/source-solar-eclipse-khemraj.mjs';
const d=(rashi,amsha,kala,vikala)=>({rashi,amsha,kala,vikala});
const fixture={shaka:1532,gataMasa:8,gataTithi:29,adhikaAdjustment:0,expectedVaraIndex:2,
  measuredPalabha:5.75,signedYojana:-64,ishtaPala:12*60+36,sharaRounding:'nearest'};
test('p98 authentic source date, mean motion and true speeds without supplied graha positions',()=>{
  const r=sourceSolarEclipseKhemraj(fixture);
  assert.equal(r.day.ahargana,1005);
  assert.equal(r.day.chakra,8);
  assert.equal(r.day.adhimasa,1);
  assert.equal(r.day.kshayaDina,15);
  assert.deepEqual(r.initial.sun.mean.dms,d(8,5,51,50));
  assert.deepEqual(r.initial.moon.mean.dms,d(8,3,56,34));
  assert.deepEqual(r.initial.moon.apogee.dms,d(8,17,28,45));
  assert.deepEqual(r.initial.rahu.dms,d(2,11,41,19));
  assert.equal(r.initial.sun.speed.speedVikala,3675);
  assert.equal(r.initial.moon.speed.speedVikala,43590);
  // p98 prints chara117; calculated whole chara118 and consequent source discrepancy.
  assert.equal(r.initial.sun.chara.signedPala,118);
  assert.deepEqual(r.initial.sun.dms,d(8,5,25,58)); // print 57
  assert.deepEqual(r.initial.moon.dms,d(8,5,20,53)); // print 41
});
test('one computed correction and downstream solar stages preserve differences',()=>{
  const r=sourceSolarEclipseKhemraj(fixture);
  assert.equal(r.correctionPala,27); // printed 28
  assert.equal(r.amanta.totalPala,783); // printed 784
  assert.deepEqual(r.amantaGrahas.sun.dms,d(8,5,26,25));
  assert.deepEqual(r.amantaGrahas.moon.dms,d(8,5,26,19)); // printed 25
  assert.deepEqual(r.amantaGrahas.rahu.dms,d(2,11,41,18));
  assert.deepEqual(r.lagna.nirayanaDms,d(11,2,36,2)); // printed 11|2|46|17
  assert.equal(r.parva.corrected.midPala,771); // printed 773
  assert.equal(r.parva.magnitude.grasaPratiAngula,485);
  assert.equal(r.parva.magnitude.sthitiPala,164);
  assert.deepEqual(r.parva.contacts,{sparshaPala:541,mokshaPala:1002,durationPala:461}); // printed 541/1004
});
test('unknown civil data, omitted explicit rounding and fractional source pala rejected',()=>{
  assert.throws(()=>sourceSolarEclipseKhemraj({...fixture,date:'2000-01-01'}),/Unsupported input/);
  assert.throws(()=>sourceSolarEclipseKhemraj({...fixture,sharaRounding:undefined}),/sharaRounding/);
  assert.throws(()=>sourceSolarEclipseKhemraj({...fixture,ishtaPala:756.5}),/ishtaPala/);
});
