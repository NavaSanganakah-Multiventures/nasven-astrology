#!/usr/bin/env node
// आज के लिए ग्रहलाघव बनाम आधुनिक इंजन — तुलना की रिपोर्ट
// उपयोग: node scripts/compare-today.mjs
//
// ग्रहलाघव की ओर से: अहर्गण (पृ.12/343) → ब्रह्मतुल्य (पृ.13) → मध्यम → मन्दफल → स्पष्ट
// इंजन की ओर से: नीचे दिए मान (astronomy-engine, लाहिरी निरयण, 15-11-2026 सूर्योदय, सुथलिया)
import { ahargana } from '../src/core/ahargana.mjs';
import { madhyamaByEpoch, daysSinceEpoch, sphutaSuryaByEpoch, sphutaChandraByEpoch, sphutaGati } from '../src/madhyamadhikara/epoch-path.mjs';
import { CHANDRA_GATI_DEG, madhyamaChandra } from '../src/madhyamadhikara/chandra.mjs';
import { sphutaRavi } from '../src/sphutadhikara/manda.mjs';
import { madhyamaFromParts } from '../src/madhyamadhikara/dhruva.mjs';
import { degreesToDms } from '../src/core/units.mjs';
import { tithiFromLongitudes } from '../src/panchanga/tithi.mjs';

// आधुनिक इंजन (astronomy-engine), लाहिरी निरयण, 15-11-2026 06:45 IST, सुथलिया (23.9833N, 77.0167E)
// सूर्य = स्पष्ट (true), चन्द्र = स्पष्ट (true)। ध्यान: ग्रहलाघव की ओर से चन्द्र का **मध्यम** निकलता है,
// क्योंकि चन्द्र का मन्दफल अभी लागू नहीं हुआ — इसलिए तुलना मध्यम-बनाम-स्पष्ट है, और अंतर में
// चन्द्र का केन्द्र-संस्कार (≈ ±५°) भी शामिल है।
const ENGINE = { sun: 208.449, moon: 271.689 };
const fmt = d => { const x = degreesToDms(d); return `${x.rashi}रा ${x.amsha}अं ${x.kala}क ${x.vikala}वि`; };
const diff = (a, b) => { let d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

const a = ahargana({ shaka: 1948, gataMasa: 8, gataTithi: 6 });
const SUNRISE = new Date('2026-11-15T01:15:00Z');

// बिना ब्रह्मकाल — युग (शक १४४२) से वास्तविक दिन
const sunMean = madhyamaByEpoch('surya', SUNRISE).deg;
const sunSphuta = sphutaSuryaByEpoch(SUNRISE);          // चलते अपग के साथ — एक ही बार गिनें
const sunSph = sunSphuta.deg;
const moonSphuta = sphutaChandraByEpoch(SUNRISE);
const moonMean = moonSphuta.mean;

console.log(`अहर्गण ${a.ahargana}, चक्र ${a.chakra}, युग से ${daysSinceEpoch(SUNRISE).toFixed(0)} दिन (ब्रह्मकाल हटाया गया)`);
console.log('');
console.log('सूर्य (ग्रहलाघव)  मध्यम ' + fmt(sunMean) + '   स्पष्ट ' + fmt(sunSph) + '  (अपग ' + sunSphuta.apogee.toFixed(1) + '°, फल ' + sunSphuta.phala.toFixed(2) + '°)');
console.log('सूर्य (इंजन)                        स्पष्ट ' + fmt(ENGINE.sun) + `   अंतर ${diff(sunSph, ENGINE.sun).toFixed(2)}°`);
console.log('सूर्य गति (हमारी) ' + sphutaGati('surya', SUNRISE).gati.toFixed(4) + '°/दिन   (इंजन १.००७२)');
console.log('');
console.log('चन्द्र (ग्रहलाघव) मध्यम ' + fmt(moonMean) + '   स्पष्ट ' + fmt(moonSphuta.deg) +
  '  (अपग ' + moonSphuta.apogee.toFixed(1) + '°, फल ' + moonSphuta.phala.toFixed(2) + '°)');
console.log('चन्द्र (इंजन)                       स्पष्ट ' + fmt(ENGINE.moon) +
  `   अंतर ${diff(moonSphuta.deg, ENGINE.moon).toFixed(2)}°`);
console.log('चन्द्र गति (हमारी) ' + sphutaGati('chandra', SUNRISE).gati.toFixed(4) + '°/दिन   (इंजन ११.८१०६)');
console.log('');
const ours = tithiFromLongitudes(sunSph, moonSphuta.deg);
const eng = tithiFromLongitudes(ENGINE.sun, ENGINE.moon);
console.log('');
console.log(`तिथि — हमारी गणना: ${ours.name} (${ours.paksha}) | इंजन: ${eng.name} (${eng.paksha}) → ` +
  (ours.index === eng.index ? 'मिलान ✓' : 'अंतर ✗'));
