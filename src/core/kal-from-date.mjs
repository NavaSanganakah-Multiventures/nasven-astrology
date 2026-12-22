// अंग्रेज़ी तारीख़ → शक → चन्द्र मास → अहर्गण — डिज़ाइन
//
// Director: "चन्द्र मास अहर्गण निकालने से **पहले** आता है; ऐसा डिज़ाइन करो कि अंग्रेज़ी तारीख़ से भी
// सही अहर्गण निकले और गणना में अंतर न आए।"
//
// इसलिए कड़ी तीन साफ़ हिस्सों में बाँटी गई है, हर हिस्सा अलग जाँचा जा सके:
//
//   १. तारीख़ → शक वर्ष        (चैत्र शुक्ल प्रतिपदा से वर्ष बदलता है)
//   २. शक + सूर्य की निरयण राशि → चन्द्र मास (गत मास की संख्या)
//   ३. शक + गत मास + गत तिथि → अहर्गण (पृ.4–5 का क्रम, ahargana.mjs में; क्षय दिवस की गणना भीतर)
//
// ध्यान: (२) में चन्द्र मास **सूर्य की निरयण राशि** से तय होता है — अमावस्या पर सूर्य जिस राशि में हो,
// उसी नाम का चन्द्र मास होता है। यह पुस्तक की परिपाटी है और गणना में अंतर नहीं पड़ता।

/** ग्रहलाघव युग: शक १४४२ चैत्र शुक्ल प्रतिपदा = १५२०-०३-३० */
export const EPOCH_GREGORIAN = Date.UTC(1520, 2, 30);

/** चैत्र शुक्ल प्रतिपदा का अनुमानित दिन-संख्या (मार्च का २२वाँ दिन) — वर्ष-सीमा के लिए */
export const CHAITRA_BOUNDARY_MONTH_DAY = [2, 22];   // ०-आधारित मास = २ (मार्च), दिन २२

/**
 * अंग्रेज़ी तारीख़ → शक वर्ष।
 * चैत्र शुक्ल प्रतिपदा (मार्च २२ के आसपास) से नया शक वर्ष शुरू होता है।
 * ⚠ debug 2026-12: Date को **UTC** में पढ़ा जाता है — स्थानीय (IST) आधी-रात के Date बनाने पर
 * सीमा के आसपास (21/22 मार्च) एक दिन का अंतर आ सकता है। Local sunrise का UTC-क्षण दें।
 * @param {Date} date
 */
export function shakaFromDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new Error(`अमान्य तारीख़: ${date}`);
  }
  const y = date.getUTCFullYear();
  const [bm, bd] = CHAITRA_BOUNDARY_MONTH_DAY;
  const boundary = Date.UTC(y, bm, bd);
  const shaka = date.getTime() >= boundary ? y - 78 : y - 79;
  return { shaka, gregorianYear: y, beforeChaitra: date.getTime() < boundary, boundary };
}

/**
 * सूर्य की निरयण राशि (०–११) से चन्द्र मास की संख्या (१–१२)।
 * चैत्र = सूर्य मीन (११) में अमावस्या पर; वैशाख = मेष (०) … इस क्रम से।
 * @param {number} sunSiderealDeg सूर्य का निरयण देशांतर
 */
export function chandraMasaFromSun(sunSiderealDeg) {
  if (typeof sunSiderealDeg !== 'number' || !Number.isFinite(sunSiderealDeg)) {
    throw new Error(`अमान्य सूर्य-देशांतर: ${sunSiderealDeg}`);
  }
  const rashi = Math.floor((((sunSiderealDeg % 360) + 360) % 360) / 30);   // ०–११
  // मीन (११) → चैत्र (१), मेष (०) → वैशाख (२), … वृषभ (१) → ज्येष्ठ (३)
  const masa = ((rashi + 1) % 12) + 1;   // मीन (११) → १ = चैत्र, मेष (०) → २ = वैशाख
  return { rashi, masa };
}

export const MASA_NAMES = ['चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ', 'श्रावण', 'भाद्रपद',
  'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'];

/**
 * ⚠ debug 2026-12: chandraMasaFromSun का `masa` 1–12 है (चैत्र=1), जबकि ahargana() का
 * `gataMasa` 0–11 है (चैत्र में 0)। दोनों को सीधे जोड़ना एक मास की भूल है — यह helper
 * वही रूपांतरण देता है: gataMasa = masa − 1।
 */
export function gataMasaFromSun(sunSiderealDeg) {
  const { rashi, masa } = chandraMasaFromSun(sunSiderealDeg);
  return { rashi, masa, gataMasa: masa - 1 };
}

export function masaName(masa) {
  if (!Number.isInteger(masa) || masa < 1 || masa > 12) throw new Error(`अमान्य मास: ${masa}`);
  return MASA_NAMES[masa - 1];
}
