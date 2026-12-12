// मध्यम मंगल और मध्यम बुधकेन्द्र — ग्रहलाघव, अधिकार 1, श्लोक १२ व केदारदत्त की उपपत्ति
// स्रोत: मुद्रित पन्ना 36 (हिन्दी विधि) और पन्ना 37 (हल किया उदाहरण + उपपत्ति)
//
// पन्ना 36 (केदारदत्त), मंगल:
//   "१० गुणित अहर्गण को दो जगह रख कर एक जगह में १९ और दूसरी जगह में ७३ का भाग देकर क्रमशः अंशादि
//    कलादिकों का अन्तर करने से अहर्गणोत्पन्न मध्यम मंगल होगा।"
//   → मंगल = १० × अहर्गण / १९ (अंश) − १० × अहर्गण / ७३ (कला)
//   (हिन्दी पंक्ति में पहला भाजक '१९' है — पन्ना 37 का उदाहरण १९ से ही भाग देता है)
//
// पन्ना 36–37, बुधकेन्द्र:
//   "३ गुणित अहर्गण में ३ गुणित अहर्गण का २८ वां अंश जोड़ने से जो फल हो उसमें अहर्गण का ३८ वां भाग
//    कलादिक को घटाने से … मध्यम बुध का केन्द्र होता है।"
//   → बुधकेन्द्र = ३ × अहर्गण + (३ × अहर्गण)/२८ − अहर्गण/३८ (कला)
//   पन्ना 37 का उदाहरण इसी से मिलता है: ३ × ३३२८ = ९९८४; ९९८४/२८ = ३५६।३४।१७;
//   योग १०३४०।३४।१७; और ३३२८/३८ कला = ८७।३४ (पुस्तक में ८७।३६ छपा है) = १।२७।३४
//
// दोनों की नियम-जनित गति: मंगल ०.५२४०३३ अंश/दिन (ज्ञात ३१'२६" = ०.५२४०), बुधकेन्द्र ३.१०६१ अंश/दिन
import { degreesToDms, rashiOf } from '../core/units.mjs';
import { assertNonNegative } from '../core/validate.mjs';

export const MANGALA_GATI_DEG = 10 / 19 - 10 / (73 * 60);
export const BUDHA_KENDRA_GATI_DEG = 3 + 3 / 28 - 1 / (38 * 60);

/** मध्यम मंगल — १०×अहर्गण/१९ अंश − १०×अहर्गण/७३ कला (पृ.36–37) */
export function madhyamaMangala(ahargana) {
  assertNonNegative('ahargana', ahargana);
  const base = 10 * ahargana;
  const amsha = base / 19;
  const kala = base / (73 * 60);
  const totalDeg = amsha - kala;
  return { totalDeg, amshaDeg: amsha, kalaDeg: kala, dms: degreesToDms(totalDeg),
           rashis: Math.floor(totalDeg / 30), rashi: rashiOf(totalDeg) };
}

/** मध्यम बुधकेन्द्र — ३×अहर्गण + (३×अहर्गण)/२८ − अहर्गण/३८ कला (पृ.36–37) */
export function madhyamaBudhaKendra(ahargana) {
  assertNonNegative('ahargana', ahargana);
  const base = 3 * ahargana;
  const vimshatiAshta = base / 28;
  const kalaDeg = ahargana / (38 * 60);
  const totalDeg = base + vimshatiAshta - kalaDeg;
  return { totalDeg, base, vimshatiAshta, kalaDeg, dms: degreesToDms(totalDeg),
           rashis: Math.floor(totalDeg / 30), rashi: rashiOf(totalDeg) };
}

// ⚠ debug 2026-12: बुधकेन्द्र का कला-पद यहाँ अहर्गण/३८ है (पृ.37 उदाहरण: ३३२८/३८ कला = ८७।३४, और
// पृ.18 गति ३।६।२४" से भी यही बैठता है), जबकि budha-kendra.mjs/tara-janya.mjs (1925 पृ.14) में
// A/३८ (A=३×अहर्गण) है — अहर्गण ३३२८ पर दोनों में २.९° का अंतर। कौन-सा पाठ सही है, पन्ना दोबारा
// पढ़े बिना तय नहीं हो सकता; production-chain (taraJanya) A/३८ लेती है, यह फ़ंक्शन अहर्गण/३८।
// इसलिए STATUS PARTIAL रखा गया है (पहले IMPLEMENTED था — असंगति छिपी थी)।
export const STATUS = 'PARTIAL';   // बुधकेन्द्र कला-पद का पाठ-विवाद unresolved (ऊपर देखें)
