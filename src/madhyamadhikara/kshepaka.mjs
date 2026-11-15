// क्षेपक (ध्रुव) — ग्रहलाघव, अधिकार 1, श्लोक ६–८ व उनकी व्याख्या
// स्रोत: मुद्रित पन्ना 18 (PDF 105) का मल्लारि-पाठ, और पन्ना 20 (PDF 107) की स्पष्ट सारणी।
// पन्ना 20 की सारणी (राशि/अंश/कला/विकला):
//   सूर्य ०।१।४९।११   चन्द्र ०।३।४६।११   चन्द्र उच्च ९।२।४५।०   राहु ७।२।५०।०
//   मंगल १।२५।३२।०   बुधकेन्द्र ४।३।२७।०   बृहस्पति ०।२६।१८।०   शुक्र केन्द्र १।१४।२।०   शनि ७।१५।४२।०
// पन्ना 20 पर केदारदत्त: "सूर्य की ध्रुवा ख से ० शून्य राशि, विधु से १ अंश, तान से ४९ कला एवं भव (रुद्र) से
// ११ ... इस प्रकार सूर्य की राश्यादिक ध्रुवा ०।१।४९।११ होती है।"
import { dmsToDegrees } from '../core/units.mjs';

export const KSEPAKA = {
  surya:       { rashi: 0, amsha: 1,  kala: 49, vikala: 11 },
  chandra:     { rashi: 0, amsha: 3,  kala: 46, vikala: 11 },
  chandraUchcha:{ rashi: 9, amsha: 2, kala: 45, vikala: 0 },
  rahu:        { rashi: 7, amsha: 2,  kala: 50, vikala: 0 },
  mangala:     { rashi: 1, amsha: 25, kala: 32, vikala: 0 },
  budhaKendra: { rashi: 4, amsha: 3,  kala: 27, vikala: 0 },
  guru:        { rashi: 0, amsha: 26, kala: 18, vikala: 0 },
  shukraKendra:{ rashi: 1, amsha: 14, kala: 2,  vikala: 0 },
  shani:       { rashi: 7, amsha: 15, kala: 42, vikala: 0 },
};

/** किसी ग्रह का क्षेपक राश्यादि रूप में — पृ.20 की सारणी */
export function kshepaka(planet) {
  const k = KSEPAKA[planet];
  if (!k) throw new Error(`अज्ञात ग्रह: ${planet}`);
  return { ...k };
}

/** किसी ग्रह का क्षेपक दशमलव अंश में (0–360) */
export function kshepakaDegrees(planet) {
  const k = kshepaka(planet);
  return dmsToDegrees(k.rashi, k.amsha, k.kala, k.vikala);
}

/** पन्ना 18/20 का नाम → आंतरिक कुंजी */
export const PLANET_NAMES = {
  surya: 'सूर्य', chandra: 'चन्द्र', chandraUchcha: 'चन्द्र उच्च', rahu: 'राहु',
  mangala: 'मंगल', budhaKendra: 'बुधकेन्द्र', guru: 'बृहस्पति',
  shukraKendra: 'शुक्र केन्द्र', shani: 'शनि',
};

export const STATUS = 'IMPLEMENTED';
