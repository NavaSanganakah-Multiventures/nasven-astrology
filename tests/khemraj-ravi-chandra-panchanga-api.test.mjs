import {test} from 'node:test';
import assert from 'node:assert/strict';
import {raviChandraPanchangaKhemraj} from '../src/api/ravi-chandra-panchanga-khemraj.mjs';
import {degreesToDms} from '../src/core/units.mjs';

const kashi={shaka:1534,chakra:8,ahargana:1521,measuredPalabha:5+45/60,signedYojana:-64};
const d=(rashi,amsha,kala,vikala)=>({rashi,amsha,kala,vikala});

test('Khemraj pp10–13, 20–28: Kashi source chain through explicit public JS entry point',()=>{
  const r=raviChandraPanchangaKhemraj(kashi);
  assert.equal(r.source,'grahalaghava-khemraj-1925');
  assert.deepEqual(r.sun.mean.dms,d(1,4,13,42));
  assert.deepEqual(r.moon.mean.dms,d(6,20,10,24));
  assert.deepEqual(r.moon.apogee.dms,d(10,14,54,43));
  for(const mean of [r.sun.mean,r.moon.mean,r.moon.apogee]){
    assert.equal(mean.kshepakaTable,'khemraj');
    assert.equal(mean.kshepakaSource,'printed p9 (PDF25), shloka 8');
  }
  assert.deepEqual(r.sun.manda.dms,d(1,5,44,10));
  assert.equal(r.ayanamsha.kala,1090);
  assert.equal(r.chara.sourcePala,93+39/60);
  assert.equal(r.chara.signedPala,-93);
  assert.deepEqual(r.sun.dms,d(1,5,42,37));
  assert.deepEqual(r.moon.triphala.dms,d(6,19,42,17));
  assert.deepEqual(degreesToDms(r.moon.manda.kendraDeg),d(3,25,12,26));
  assert.deepEqual(r.moon.dms,d(6,24,14,54));
  assert.equal(r.sun.speed.speedVikala,3456);
  assert.equal(r.moon.speed.speedVikala,49140);
  assert.equal(r.dayNight.dayHalfPala,993);
  assert.equal(r.dayNight.dayPala+r.dayNight.nightPala,3600);
});

test('Khemraj pp29–31: four limbs of same independently printed example',()=>{
  const p=raviChandraPanchangaKhemraj(kashi).panchanga;
  assert.equal(p.tithi.name,'पूर्णिमा');
  assert.equal(p.tithi.bhukta.totalPala,2*60+32);
  assert.equal(p.tithi.bhogya.totalPala,54*60+11);
  assert.equal(p.karana.name,'भद्रा');
  assert.equal(p.karana.bhogya.totalPala,25*60+49);
  assert.equal(p.nakshatra.name,'विशाखा');
  assert.equal(p.nakshatra.bhukta.totalPala,18*60+40);
  assert.equal(p.nakshatra.bhogya.totalPala,39*60+56);
  assert.equal(p.yoga.name,'वरीयान्');
  assert.equal(p.yoga.bhukta.totalPala,54*60+35);
  assert.equal(p.yoga.bhogya.totalPala,10);
});

test('source quantities are not silently inferred and longitude sign changes lunar stage',()=>{
  const east=raviChandraPanchangaKhemraj(kashi);
  const west=raviChandraPanchangaKhemraj({...kashi,signedYojana:64});
  assert.equal(east.moon.triphala.deshVikala,-640);
  assert.equal(west.moon.triphala.deshVikala,640);
  assert.equal(east.sun.deg,west.sun.deg);
  assert.notEqual(east.moon.deg,west.moon.deg);
  assert.throws(()=>raviChandraPanchangaKhemraj({...kashi,source:'modern'}),/Unsupported input/);
  assert.throws(()=>raviChandraPanchangaKhemraj({...kashi,date:'2026-12-23'}),/Unsupported input/);
  assert.throws(()=>raviChandraPanchangaKhemraj({...kashi,chakra:7}),/chakra/);
  assert.throws(()=>raviChandraPanchangaKhemraj({...kashi,ahargana:1.5}),/ahargana/);
  assert.throws(()=>raviChandraPanchangaKhemraj({...kashi,measuredPalabha:26}),/पलभा/);
  assert.throws(()=>raviChandraPanchangaKhemraj({...kashi,signedYojana:undefined}),/signedYojana/);
});
