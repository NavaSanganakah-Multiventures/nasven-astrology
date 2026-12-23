// Independent printed example, using the public source-input API.
// node scripts/verify-kashi-chain.mjs
import assert from 'node:assert/strict';
import { degreesToDms } from '../src/core/units.mjs';
import { raviChandraPanchangaKhemraj } from '../src/api/ravi-chandra-panchanga-khemraj.mjs';
const parts=(r,a,k,v)=>({rashi:r,amsha:a,kala:k,vikala:v});
const ahargana=1521,chakra=8,shaka=1534;
const r=raviChandraPanchangaKhemraj({ahargana,chakra,shaka,measuredPalabha:5+45/60,signedYojana:-64});
assert.deepEqual(r.sun.mean.dms,parts(1,4,13,42));
assert.deepEqual(r.moon.mean.dms,parts(6,20,10,24));
assert.deepEqual(r.moon.apogee.dms,parts(10,14,54,43));
assert.equal(r.chara.sourcePala,93+39/60);
assert.equal(r.chara.signedPala,-93);
assert.deepEqual(r.sun.dms,parts(1,5,42,37),'पृ.23 स्पष्ट रवि');
assert.deepEqual(r.moon.triphala.dms,parts(6,19,42,17),'पृ.25 त्रिफल चन्द्र');
assert.deepEqual(degreesToDms(r.moon.manda.kendraDeg),parts(3,25,12,26),'पृ.26 स्वतंत्र केन्द्र प्रमाण');
assert.deepEqual(r.moon.dms,parts(6,24,14,54),'पृ.26 स्पष्ट चन्द्र');
const sunSpeed=r.sun.speed.speedVikala,moonSpeed=r.moon.speed.speedVikala;
assert.equal(sunSpeed,3456);assert.equal(moonSpeed,49140);
const p=r.panchanga;
assert.equal(p.tithi.name,'पूर्णिमा');
assert.equal(p.tithi.bhukta.totalPala,2*60+32);assert.equal(p.tithi.bhogya.totalPala,54*60+11);
assert.equal(p.karana.name,'भद्रा');assert.equal(p.karana.bhogya.totalPala,25*60+49);
assert.equal(p.nakshatra.name,'विशाखा');assert.equal(p.nakshatra.bhukta.totalPala,18*60+40);assert.equal(p.nakshatra.bhogya.totalPala,39*60+56);
assert.equal(p.yoga.name,'वरीयान्');assert.equal(p.yoga.bhukta.totalPala,54*60+35);assert.equal(p.yoga.bhogya.totalPala,10);
console.log(JSON.stringify({ahargana,chakra,shaka,sun:r.sun.dms,moon:r.moon.dms,sunSpeedVikala:sunSpeed,moonSpeedVikala:moonSpeed,panchanga:p},null,2));
