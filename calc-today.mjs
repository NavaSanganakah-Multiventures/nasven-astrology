import { ahargana } from './src/core/ahargana.mjs';
import { saptaGraha } from './src/sapta-graha.mjs';
import { vara } from './src/core/ahargana.mjs';

// debug 2026-12: पहले (masa 9, tithi 11) → ahargana 373 था, जो 11 Dec के बजाय ~39 दिन आगे की तिथि है।
// सही anchor (Director-corrected): 15-12-2026 = (1948, 8, 6) → 338; aaj 12-12-2026 = (8, 3) → 335।
const a = ahargana({ shaka: 1948, gataMasa: 8, gataTithi: 3 });
const result = saptaGraha({
  ahargana: a.ahargana,
  chakra: a.chakra,
  source: 'book'
});

const grahaNames = {
  surya: 'सूर्य (Surya)',
  chandra: 'चन्द्र (Chandra)',
  mangala: 'मंगल (Mangal)',
  budha: 'बुध (Budha)',
  guru: 'गुरु (Guru)',
  shukra: 'शुक्र (Shukra)',
  shani: 'शनि (Shani)',
  rahu: 'राहु (Rahu)',
  ketu: 'केतु (Ketu)'
};

console.log('=== December 12, 2026 (Graha Positions) ===');
console.log('Shaka Year: 1948');
console.log('Chakra:', a.chakra);
console.log('Ahargana:', a.ahargana); // hardcoded 373 hata diya (debug 2026-12)
console.log('');

for (const [key, graha] of Object.entries(result.graha)) {
  console.log(grahaNames[key] + ':');
  console.log('  Longitude: ' + graha.deg.toFixed(2) + ' degrees');
  console.log('  Rashi: ' + graha.rashi);
  console.log('  DMS: ' + JSON.stringify(graha.dms));
  console.log('  Daily motion: ' + graha.gatiDeg.toFixed(4) + ' degrees/day');
  console.log('');
}

const tithiShuddha = a.tithi % 30;
console.log('Tithi: ' + tithiShuddha + ' (shuddha)');
console.log('Full tithi count: ' + a.tithi);

const v = vara(a.chakra, a.ahargana);
console.log('Vara (code, PARTIAL): ' + v.vara + ' (asal din Shanivaar hai — vara STATUS PARTIAL hai)');
console.log('Vara remainder: ' + v.remainder);