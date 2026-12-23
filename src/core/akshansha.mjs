// अक्षांश-संस्कार — लंका (भूमध्यरेखा) के उदय से इष्ट स्थान के उदय का अंतर
//
// Director: "लंका और उज्जैन एक ही रेखांश पर हैं, पर **अक्षांश** का अंतर है — इसलिए उज्जैन का
// निकालने के लिए अक्षांश-संस्कार करना होगा। जो डिफ़ॉल्ट निकलता है वह लंका का है।"
//
// नियम (सिद्धान्त): चर = ascensional difference
//   sin(चर) = tan(अक्षांश) × tan(क्रान्ति)
//   क्रान्ति: sin(δ) = sin(सूर्य का देशांतर) × sin(अयनांश-कोण)
//   १° चर = १/६ घटी (३६०° = ६० घटी)
//
// लंका अक्षांश ० → चर ० → उदय ठीक ६ घटी पर। उज्जैन २३.१८° उ → चर ~१–२ घटी।
import { assertNonNegative, assertFinite, normalizeDegrees } from './validate.mjs';

export const LANKA_LAT_DEG = 0;             // लंका — भूमध्यरेखा पर
export const UJJAIN_LAT_DEG = 23.176;       // उज्जैन का अक्षांश
export const OBLIQUITY_DEG = 24;            // पुस्तक (सूर्य सिद्धान्त) का अयनांश-कोण
export const DEG_PER_GHATI = 6;             // ३६०° ÷ ६० घटी

/**
 * सूर्य की क्रान्ति (declination) — **सायन (tropical)** देशांतर से।
 * ⚠ debug 2026-12: sapta-graha.mjs यहाँ निरयण स्पष्ट-सूर्य देता है (पूरी book-शृंखला निरयण है,
 * अयनांश-रूपांतरण PLANNED) — इसलिए चर में ~0.3 घटी तक त्रुटि संभव है; doc पहले "निरयण से"
 * कहकर parameter-नाम से टकराता था, अब साफ़ लिखा है।
 */
export function suryaKranti(sunSayanaDeg) {
  assertFinite('sunSayanaDeg', sunSayanaDeg);
  const rad = Math.PI / 180;
  const sinDec = Math.sin(sunSayanaDeg * rad) * Math.sin(OBLIQUITY_DEG * rad);
  return Math.asin(Math.max(-1, Math.min(1, sinDec))) / rad;
}

/**
 * चर (घटी में) — अक्षांश के कारण उदय का अंतर।
 * @param {number} latDeg अक्षांश
 * @param {number} krantiDeg सूर्य की क्रान्ति
 */
export function charaGhati(latDeg, krantiDeg) {
  assertFinite('latDeg', latDeg);
  assertFinite('krantiDeg', krantiDeg);
  // debug 2026-12: परास-जाँच (palabhaAngula जैसी ही) — पहले अक्षांश 90°+ पर asin-clamp
  // चुपचाप जीरो-झुकाव जैसा फल देता था
  if (Math.abs(latDeg) >= 90) throw new Error(`अक्षांश 90° से कम होना चाहिए: ${latDeg}`);
  if (Math.abs(krantiDeg) > 90) throw new Error(`क्रान्ति ±90° के भीतर होनी चाहिए: ${krantiDeg}`);
  const rad = Math.PI / 180;
  const sinChara = Math.tan(latDeg * rad) * Math.tan(krantiDeg * rad);
  const chara = Math.asin(Math.max(-1, Math.min(1, sinChara))) / rad;   // अंश में
  return { charaDeg: chara, ghati: chara / DEG_PER_GHATI };
}

/** उदय-अंतर (घटी): इष्ट स्थान − लंका */
export function udayaAntaraGhati(latDeg, krantiDeg) {
  const c = charaGhati(latDeg, krantiDeg);
  const lanka = charaGhati(LANKA_LAT_DEG, krantiDeg);
  return { ishtaGhati: c.ghati, lankaGhati: lanka.ghati, antaraGhati: c.ghati - lanka.ghati };
}

// ── पलभा व चरखंड (पृ.44, 1925 खेमराज / MLBD) ────────────────────────────────
//
// पृ.44 का पाठ: "पलभा = १२ × अक्षांश संस्कार (अक्षांश कोण) होता है"
//   यानी विषुव के दिन शंकु की छाया = १२ अंगुल × tan(अक्षांश) — शंकु १२ अंगुल का।
// उदाहरण (पन्ने पर): अक्षांश २९°३७' पर पलभा ६ अंगुल ४७ विकला।
//   जाँच: १२ × tan(२९.६१७°) = ६.८२ अंगुल — पन्ने का ६.४७ से भिन्न, इसलिए वहाँ कोई और संस्कार है;
//   नीचे केवल **मूल परिभाषा** लगाई गई है और अंतर टेस्ट में दर्ज है।
//
// 1925 खेमराज, मुद्रित पृ.21, श्लोक 19: पलभा × 10, × 8, × 10/3.
// ये तीन चरखंड हैं, अगले श्लोक में सायन कर भुज के राशि-खंड पर लगते हैं।
export const ANGULA_PER_PALABHA = 12;        // शंकु १२ अंगुल

/** पलभा — विषुव पर शंकु-छाया (अंगुल में) = १२ × tan(अक्षांश) */
export function palabhaAngula(latDeg) {
  if (typeof latDeg !== 'number' || !Number.isFinite(latDeg)) throw new Error(`अमान्य अक्षांश: ${latDeg}`);
  if (Math.abs(latDeg) >= 90) throw new Error(`अक्षांश ९०° से कम होना चाहिए: ${latDeg}`);
  return ANGULA_PER_PALABHA * Math.tan(latDeg * Math.PI / 180);
}

/**
 * चरखंड — मुद्रित पृ.21 (PDF 37)। पलभा अंगुल में।
 * वापसी की पुरानी संरचना रखी है: angula और vikala में खंड का मान।
 */
export function charaKhanda(palabhaAngula) {
  if (typeof palabhaAngula !== 'number' || !Number.isFinite(palabhaAngula)) {
    throw new Error(`अमान्य पलभा: ${palabhaAngula}`);
  }
  const khandas = [10, 8, 10 / 3].map(mult => palabhaAngula * mult);
  const toAngulaVikala = v => ({ angula: Math.floor(v), vikala: (v - Math.floor(v)) * 60 });
  return khandas.map(toAngulaVikala);
}

/**
 * पृ.22–23, श्लोक 20: सायन रवि का भुज लेकर उसके राशि-खंड में
 * पूर्व चरखंडों का योग + वर्तमान खंड × शेष अंश / 30।
 * मुद्रित उदाहरण में पूर्वखंड और फल के पूर्णांक लिये गये हैं; इसलिए दोनों
 * मान अलग उपलब्ध हैं। उत्तरगोल में उदय-संस्कार ऋण, दक्षिणगोल में धन।
 * पलभा स्वयं मापी हुई अंगुल में दें; आधुनिक अक्षांश अनुमान अनिवार्य नहीं।
 */
export function charaFromSayana(sunSayanaDeg, measuredPalabha) {
  assertFinite('sunSayanaDeg', sunSayanaDeg);
  assertNonNegative('पलभा', measuredPalabha);
  const sun = normalizeDegrees(sunSayanaDeg);
  const bhuja = sun <= 90 ? sun : sun <= 180 ? 180 - sun : sun <= 270 ? sun - 180 : 360 - sun;
  const segment = Math.min(2, Math.floor(bhuja / 30));
  const parts = charaKhanda(measuredPalabha).map(k => k.angula + k.vikala / 60);
  const previous = parts.slice(0, segment);
  const partial = parts[segment] * (bhuja - segment * 30) / 30;
  const magnitudePala = previous.reduce((a, b) => a + b, 0) + partial;
  // मुद्रित उदाहरण का पूर्ण पल/विकला ग्रहण करने का क्रम।
  const sourcePala = previous.reduce((a, b) => a + Math.floor(b), 0) + Math.floor(partial * 60 + 1e-9) / 60;
  const wholePala = Math.floor(sourcePala);
  const sign = sun < 180 ? -1 : 1;
  return { bhuja, segment, magnitudePala, sourcePala, wholePala, sign,
    signedPala: wholePala === 0 ? 0 : sign * wholePala,
    suryaCorrectionDeg: wholePala === 0 ? 0 : sign * wholePala / 3600 };
}
