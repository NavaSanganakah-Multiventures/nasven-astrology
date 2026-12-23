// संयुक्त स्वतंत्र source PRs के मर्ज होने या स्थानीय overlay के बाद चलाएँ:
// node scripts/verify-kashi-chain.mjs
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { degreesToDms } from '../src/core/units.mjs';
import { sphutaRaviKhemraj,sphutaChandraKhemraj } from '../src/sphutadhikara/manda-khemraj.mjs';
const baseDependencies=[
  ['../src/madhyamadhikara/surya-budha-shukra.mjs',49],
  ['../src/madhyamadhikara/chandra.mjs',50],
  ['../src/madhyamadhikara/chandrochcha-rahu.mjs',50],
  ['../src/madhyamadhikara/dhruva.mjs',49]
];
const dependencies=[
  ['../src/core/ayanamsha.mjs',52],
  ['../src/sphutadhikara/ravi-chandra-samskara.mjs',52],
  ['../src/panchanga/limbs-khemraj.mjs',53],
  ['../src/core/akshansha.mjs',52]
];
for(const [path,pr] of [...baseDependencies,...dependencies]){
  try{await access(new URL(path,import.meta.url));}catch{throw new Error(`संयुक्त परीक्षण के लिये पहले PR #${pr} का स्रोत स्थानीय overlay में चाहिये: ${path}`);}
}
const [{madhyamaSuryaBudhaShukra},{madhyamaChandra},{madhyamaChandraUchcha},{madhyamaFromParts}]=
  await Promise.all(baseDependencies.map(([path])=>import(path)));
const [{ayanamshaFromShaka},{triphalaChandra,raviSphutaGatiKhemraj,chandraSphutaGatiKhemraj},{panchangaLimbsKhemraj},{charaFromSayana}]=
  await Promise.all(dependencies.map(([path])=>import(path)));
if(typeof charaFromSayana!=='function')throw new Error('संयुक्त परीक्षण के लिये PR #52 का नया चर-सूत्र चाहिए');
const parts=(r,a,k,v)=>({rashi:r,amsha:a,kala:k,vikala:v});
const ahargana=1521,chakra=8,shaka=1534;
const mean=(born,planet)=>madhyamaFromParts({aharganaBornDeg:born%360,planet,chakra});
const su=mean(madhyamaSuryaBudhaShukra(ahargana).totalDeg,'surya');
const mo=mean(madhyamaChandra(ahargana).totalDeg,'chandra');
const cu=mean(madhyamaChandraUchcha(ahargana).totalDeg,'chandraUchcha');
assert.deepEqual(su.dms,parts(1,4,13,42),'संयुक्त परीक्षण के लिये PR #49 का संशोधित मध्यम रवि चाहिए');
assert.deepEqual(mo.dms,parts(6,20,10,24),'संयुक्त परीक्षण के लिये PR #50 का संशोधित मध्यम चन्द्र चाहिए');
assert.deepEqual(cu.dms,parts(10,14,54,43),'संयुक्त परीक्षण के लिये PR #50 का संशोधित चन्द्रोच्च चाहिए');
const ravi=sphutaRaviKhemraj(su.reducedDeg);
const ayana=ayanamshaFromShaka(shaka).degrees;
const chara=charaFromSayana(ravi.totalDeg+ayana,5+45/60);
assert.equal(chara.sourcePala,93+39/60);
assert.equal(chara.signedPala,-93);
const sunDeg=ravi.totalDeg+chara.suryaCorrectionDeg;
assert.deepEqual(degreesToDms(sunDeg),parts(1,5,42,37),'पृ.23 स्पष्ट रवि');
const triphala=triphalaChandra({madhyamaChandraDeg:mo.reducedDeg,signedYojana:-64,signedCharPala:chara.sign*chara.sourcePala,signedSolarMandaDeg:ravi.phalaDeg});
assert.deepEqual(triphala.dms,parts(6,19,42,17),'पृ.25 त्रिफल चन्द्र');
const moon=sphutaChandraKhemraj(triphala.deg,cu.reducedDeg);
assert.deepEqual(degreesToDms(moon.kendraDeg),parts(3,25,12,26),'पृ.26 स्वतंत्र केन्द्र प्रमाण');
assert.deepEqual(moon.dms,parts(6,24,14,54),'पृ.26 स्पष्ट चन्द्र');
const sunSpeed=raviSphutaGatiKhemraj(ravi.kendraDeg).speedVikala;
const moonSpeed=chandraSphutaGatiKhemraj(moon.kendraDeg).speedVikala;
assert.equal(sunSpeed,3456);assert.equal(moonSpeed,49140);
const p=panchangaLimbsKhemraj({sunDeg,moonDeg:moon.totalDeg,sunSpeedVikala:sunSpeed,moonSpeedVikala:moonSpeed});
assert.equal(p.tithi.name,'पूर्णिमा');
assert.equal(p.tithi.bhukta.totalPala,2*60+32);assert.equal(p.tithi.bhogya.totalPala,54*60+11);
assert.equal(p.karana.name,'भद्रा');assert.equal(p.karana.bhogya.totalPala,25*60+49);
assert.equal(p.nakshatra.name,'विशाखा');assert.equal(p.nakshatra.bhukta.totalPala,18*60+40);assert.equal(p.nakshatra.bhogya.totalPala,39*60+56);
assert.equal(p.yoga.name,'वरीयान्');assert.equal(p.yoga.bhukta.totalPala,54*60+35);assert.equal(p.yoga.bhogya.totalPala,10);
console.log(JSON.stringify({ahargana,chakra,shaka,sun:degreesToDms(sunDeg),moon:moon.dms,sunSpeedVikala:sunSpeed,moonSpeedVikala:moonSpeed,panchanga:p},null,2));
