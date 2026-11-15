#!/usr/bin/env node
// आज के लिए ग्रहलाघव बनाम आधुनिक इंजन — तुलना की रिपोर्ट
// उपयोग: node scripts/compare-today.mjs
//
// ग्रहलाघव की ओर से: अहर्गण (पृ.12/343) → ब्रह्मतुल्य (पृ.13) → मध्यम → मन्दफल → स्पष्ट
// इंजन की ओर से: नीचे दिए मान (astronomy-engine, लाहिरी निरयण, 15-11-2026 सूर्योदय, सुथलिया)
import { ahargana } from '../src/core/ahargana.mjs';
import { brahmaTulyaAhargana } from '../src/madhyamadhikara/brahma-tulya.mjs';
import { SURYA_GATI_DEG } from '../src/madhyamadhikara/surya-budha-shukra.mjs';
import { CHANDRA_GATI_DEG, madhyamaChandra } from '../src/madhyamadhikara/chandra.mjs';
import { sphutaRavi } from '../src/sphutadhikara/manda.mjs';
import { madhyamaFromParts } from '../src/madhyamadhikara/dhruva.mjs';
import { degreesToDms } from '../src/core/units.mjs';
import { tithiFromLongitudes } from '../src/panchanga/tithi.mjs';

const ENGINE = { sun: 208.449, moon: 271.689 };   // इंजन (लाहिरी निरयण), उसी सूर्योदय पर
const fmt = d => { const x = degreesToDms(d); return `${x.rashi}रा ${x.amsha}अं ${x.kala}क ${x.vikala}वि`; };
const diff = (a, b) => { let d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

const a = ahargana({ shaka: 1948, gataMasa: 8, gataTithi: 6 });
const bt = brahmaTulyaAhargana({ ahargana: a.ahargana, chakra: a.chakra });

const sunMean = (bt.total * SURYA_GATI_DEG) % 360;
const sunSph = sphutaRavi(sunMean).totalDeg % 360;

const moonMeanBT = (bt.total * CHANDRA_GATI_DEG) % 360;
const born = madhyamaChandra(a.ahargana).totalDeg % 360;
const moonMeanEpoch = madhyamaFromParts({ aharganaBornDeg: born, planet: 'chandra', chakra: a.chakra });

console.log(`अहर्गण ${a.ahargana}, चक्र ${a.chakra}, ब्रह्मतुल्य ${bt.total}`);
console.log('');
console.log('सूर्य (ग्रहलाघव)  मध्यम ' + fmt(sunMean) + '   स्पष्ट ' + fmt(sunSph));
console.log('सूर्य (इंजन)                        स्पष्ट ' + fmt(ENGINE.sun) + `   अंतर ${diff(sunSph, ENGINE.sun).toFixed(2)}°`);
console.log('');
console.log('चन्द्र (ग्रहलाघव) ब्रह्मतुल्य-मार्ग ' + fmt(moonMeanBT));
console.log('चन्द्र (ग्रहलाघव) युग-मार्ग        ' + fmt(moonMeanEpoch.reducedDeg));
console.log('चन्द्र (इंजन)                       स्पष्ट ' + fmt(ENGINE.moon) +
  `   अंतर (युग-मार्ग से) ${diff(moonMeanEpoch.reducedDeg, ENGINE.moon).toFixed(2)}°`);
console.log('');
console.log('तिथि (इंजन के मानों से): ' + tithiFromLongitudes(ENGINE.sun, ENGINE.moon).name +
  ' (' + tithiFromLongitudes(ENGINE.sun, ENGINE.moon).paksha + ')');
