// Aaj: 12 Dec 2026 (Shanivar) — Grahalaghava (book) chain se ahargana + sphuta Surya/Chandra
//
// ⭐ Director-correction (2026-12-12): neeche wala anchor pehle galti se 15-11-2026 likha tha.
//    Sahi date **15-12-2026** hai: (shaka 1948, gataMasa 8, gataTithi 6) -> ahargana 338.
//    Director ke panchang ki masa-ginti (purnimanta) se Margashirsha Shukla Saptami 15 Dec ko padti hai;
//    15 Nov wali label galat thi. Isiliye aaj (12 Dec) anchor se 3 din PEHLE hai -> ahargana = 338 - 3 = 335.
// Derivation check: book formula (src/core/ahargana.mjs, prishth 12/343) me (1948, 8, 3) -> 335 hi aata hai.
import { ahargana, vara } from './src/core/ahargana.mjs';
import { shakaFromDate } from './src/core/kal-from-date.mjs';
import { saptaGraha } from './src/sapta-graha.mjs';
import { madhyamaSuryaBudhaShukra } from './src/madhyamadhikara/surya-budha-shukra.mjs';
import { madhyamaChandra } from './src/madhyamadhikara/chandra.mjs';
import { madhyamaChandraUchcha } from './src/madhyamadhikara/chandrochcha-rahu.mjs';
import { madhyamaFromParts } from './src/madhyamadhikara/dhruva.mjs';
import { sphutaRavi, sphutaChandra } from './src/sphutadhikara/manda.mjs';
import { degreesToDms } from './src/core/units.mjs';

const RASHI = ['मेष','वृषभ','मिथुन','कर्क','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुम्भ','मीन'];
const fmt = (deg) => {
  const d = degreesToDms(deg);
  return `${d.rashi} राशि (${RASHI[d.rashi]}) ${d.amsha}° ${d.kala}' ${d.vikala}"`;
};

const today = new Date(Date.UTC(2026, 11, 12));      // 12 Dec 2026
const anchorDate = new Date(Date.UTC(2026, 11, 15)); // 15 Dec 2026 (Director-corrected; pehle 15 Nov galti se likha tha)
const dayDiff = Math.round((today - anchorDate) / 86400000); // -3

const shakaInfo = shakaFromDate(today);
const anchor = ahargana({ shaka: 1948, gataMasa: 8, gataTithi: 6 });
const targetAhargana = anchor.ahargana + dayDiff;

console.log('=== AAJ: 12 Dec 2026 ===');
console.log(`Shaka (kal-from-date.mjs): ${shakaInfo.shaka} (Gregorian year ${shakaInfo.gregorianYear})`);
console.log(`Anchor 15-12-2026 (corrected): ahargana=${anchor.ahargana}, chakra=${anchor.chakra} (expected 338/46: ${anchor.ahargana === 338 && anchor.chakra === 46 ? 'PASS' : 'FAIL'})`);
console.log(`Din antar 15 Dec -> 12 Dec: ${dayDiff} din (aaj anchor se pehle hai)`);
console.log(`Apekshit aaj ka ahargana = ${anchor.ahargana} + (${dayDiff}) = ${targetAhargana}`);
console.log('');

// Book formula me sangt (gataMasa, gataTithi) dhoondho (tithi 0..29)
const candidates = [];
for (let m = 0; m <= 11; m++) {
  for (let t = 0; t <= 29; t++) {
    const r = ahargana({ shaka: shakaInfo.shaka, gataMasa: m, gataTithi: t });
    if (r.ahargana === targetAhargana) candidates.push({ gataMasa: m, gataTithi: t, ...r });
  }
}
console.log('Book formula (ahargana.mjs) se target ahargana dene wale (gataMasa,gataTithi):');
for (const c of candidates) {
  console.log(`  gataMasa=${c.gataMasa}, gataTithi=${c.gataTithi} -> ahargana=${c.ahargana}, chakra=${c.chakra}, adhimasa=${c.adhimasa} (niyam ${c.adhimasaNiyam}), totalMasa=${c.totalMasa}, tithi=${c.tithi}, kshaya=${c.kshaya}`);
}
if (candidates.length !== 1) throw new Error(`Ek hi candidate apekshit tha, mila: ${candidates.length}`);
const a = candidates[0];
// Anchor se lunar-kram ki jaanch: 15 Dec (8,6) se 3 din pehle -> 12 Dec (8,3)
console.log(`Lunar kram jaanch: Dec15 (8,6) - 3 din -> Dec12 (8,3) = ${a.gataMasa === 8 && a.gataTithi === 3 ? 'PASS' : 'CHECK'}`);
console.log('');

const v = vara(a.chakra, a.ahargana);
console.log(`Vaar (code): vara(chakra=${a.chakra}, ahargana=${a.ahargana}) -> shesh=${v.remainder}, ${v.vara}vaar`);
console.log(`  Dhyaan: 12 Dec 2026 asal me Shanivaar hai; vara() ka STATUS repo me PARTIAL hai (tests me todo darj) — isliye vara code-output se alag hai. Ahargana/Sphuta ispar nirbhar nahi.`);
console.log('');

// ---- Book chain (saptaGraha, source:'book', uday-kalik: ghati=0, default Ujjain lat/lon) ----
const result = saptaGraha({ ahargana: a.ahargana, chakra: a.chakra, ghati: 0, pal: 0, source: 'book' });

// Madhyama steps (saptaGraha ke andar wahi kadi)
const ms = madhyamaSuryaBudhaShukra(a.ahargana);
const suMean = madhyamaFromParts({ aharganaBornDeg: ms.totalDeg % 360, planet: 'surya', chakra: a.chakra, source: 'book' });
const su = sphutaRavi(suMean.reducedDeg);

const mc = madhyamaChandra(a.ahargana);
const moMean = madhyamaFromParts({ aharganaBornDeg: mc.totalDeg % 360, planet: 'chandra', chakra: a.chakra, source: 'book' });
const cu = madhyamaChandraUchcha(a.ahargana);
const cuMean = madhyamaFromParts({ aharganaBornDeg: cu.totalDeg % 360, planet: 'chandraUchcha', chakra: a.chakra, source: 'book' });
const chSph = sphutaChandra(moMean.reducedDeg, cuMean.reducedDeg);

console.log('=== SURYA (book chain) ===');
console.log(`  Ahargana-ja Madhyama Surya (asamskrit %360): ${(ms.totalDeg % 360).toFixed(4)} deg`);
console.log(`  Madhyama Surya (dhruva x chakra ghatakar + kshepaka): ${suMean.reducedDeg.toFixed(4)} deg = ${fmt(suMean.reducedDeg)}`);
console.log(`  Mandoccha (Ravi): 78 deg; Mandakendra=${su.kendra.toFixed(4)} deg, Bhuja=${su.bhuja.toFixed(4)} deg, chinh=${su.sign < 0 ? 'rin (-)' : 'dhan (+)'}, Mandaphala=${su.phala.toFixed(4)} deg`);
console.log(`  SPHUTA SURYA: ${su.totalDeg.toFixed(4)} deg = ${fmt(su.totalDeg)}  [saptaGraha.deg (sthानीय, akshansha-sahit)=${result.graha.surya.deg.toFixed(4)}, udayaDeg (Lanka)=${result.graha.surya.udayaDeg.toFixed(4)}, gati=${result.graha.surya.gatiDeg.toFixed(4)} deg/day]`);
console.log(`  DMS (Lanka-sphuta): rashi=${su.dms.rashi} (${RASHI[su.dms.rashi]}), amsha=${su.dms.amsha}, kala=${su.dms.kala}, vikala=${su.dms.vikala}`);
console.log('');
console.log('=== CHANDRA (book chain) ===');
console.log(`  Ahargana-ja Madhyama Chandra (14 - 1/17 - 1/140 vidhi, %360): ${(mc.totalDeg % 360).toFixed(4)} deg`);
console.log(`  Madhyama Chandra (dhruva x chakra + kshepaka): ${moMean.reducedDeg.toFixed(4)} deg = ${fmt(moMean.reducedDeg)}`);
console.log(`  Madhyama Chandrochcha: ${cuMean.reducedDeg.toFixed(4)} deg = ${fmt(cuMean.reducedDeg)}`);
console.log(`  Mandakendra=${chSph.kendra.toFixed(4)} deg, Bhuja=${chSph.bhuja.toFixed(4)} deg, chinh=${chSph.sign < 0 ? 'rin (-)' : 'dhan (+)'}, Mandaphala (param 5 deg se mapit)=${chSph.phala.toFixed(4)} deg`);
console.log(`  SPHUTA CHANDRA: ${chSph.totalDeg.toFixed(4)} deg = ${fmt(chSph.totalDeg)}  [saptaGraha.deg (sthानीय, akshansha-sahit)=${result.graha.chandra.deg.toFixed(4)}, udayaDeg (Lanka)=${result.graha.chandra.udayaDeg.toFixed(4)}, gati=${result.graha.chandra.gatiDeg.toFixed(4)} deg/day]`);
console.log(`  DMS (Lanka-sphuta): rashi=${chSph.dms.rashi} (${RASHI[chSph.dms.rashi]}), amsha=${chSph.dms.amsha}, kala=${chSph.dms.kala}, vikala=${chSph.dms.vikala}`);
console.log('');
console.log(`Source: ${result.source}; ahargana=${result.ahargana}, chakra=${result.chakra}, ishta ghati/pal=0/0 (stानीय Ujjain uday se, akshansha sahit — upar bracket me), deshantaraKala=${result.deshantaraKala}`);
