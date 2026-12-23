// त्रिप्रश्नाधिकार — केवल खेमराज 1925, 232-पृष्ठ प्रति, मुद्रित पृ.56–60 (PDF 72–76)।
// श्लोक 2–5: सायन सूर्य की भोग्य राशि का काल, इष्टकाल से लग्न तथा लग्न से इष्ट।
// पृ.59: 276 + 50 + 304 = 630 पल = 10 घटी 30 पल।
// पृ.60: एक राशि में लग्न सूर्य से कम हो तो छोटी दूरी का समय अहोरात्र से घटता है।
// दशमलव गणना और मुद्रित पूर्ण-पल उदाहरण अलग रखे हैं।
import { assertFinite, assertNonNegative, normalizeDegrees } from '../core/validate.mjs';

function validateUdaya(udaya) {
  if (!Array.isArray(udaya) || udaya.length !== 12) {
    throw new Error('उदयमान के बारह मान (मेषादि) चाहिए');
  }
  udaya.forEach((u, i) => {
    assertNonNegative(`उदयमान[${i}]`, u);
    if (u === 0) throw new Error(`उदयमान[${i}] शून्य नहीं हो सकता`);
  });
}

const signOf = (deg) => Math.floor(normalizeDegrees(deg) / 30);
const inSign = (deg) => normalizeDegrees(deg) % 30;

/**
 * सूर्य का भोग्यकाल (पल) — सायन राशि में बचे अंशों का उदय-समय।
 *
 * "भोग्य" = भोग करने को शेष (पुस्तक का "रवेर्भोग्यकालः"); इसका उलटा "भुक्त" = बीत चुका।
 * उदय-सारणी सायन राशि-अंशों पर लगती है, इसलिए निरयण सूर्य में अयनांश जोड़कर
 * सायन राशि का शेष भाग निकाला जाता है। पृ.56–60: सूर्य १।५।४३।१५, अयनांश १८।१०,
 * वृष उदय २५३ → शेष ६।६।४५ → ५१।३३ पल (पुस्तक का पूर्णांक ५०)।
 *
 * @param {{sunNirayana:number, ayanamsha:number, udaya:number[]}} args
 * @returns {number} भोग्यकाल (पल में)
 */
export function sunBhogyaKala({ sunNirayana, ayanamsha, udaya }) {
  assertFinite('निरयण सूर्य', sunNirayana);
  assertFinite('अयनांश', ayanamsha);
  validateUdaya(udaya);

  const sayana = normalizeDegrees(sunNirayana + ayanamsha);
  const sign = signOf(sayana);
  const remaining = 30 - inSign(sayana); // सायन राशि में शेष अंश
  return (remaining * udaya[sign]) / 30;
}

/**
 * इष्टकाल से सायन लग्न — पृ.56–60 श्लोक ४।
 *
 * इष्टकाल भोग्यकाल से छोटा हो तो सूर्य में इष्ट×३०/सूर्यराशि-उदय जोड़ा जाता है;
 * भोग्य से बड़ा हो तो भोग्य घटाकर आगे की राशियों के पूरे उदय लेकर शेष भाग
 * लग्न-राशि के उदय से बदला जाता है (यही पृ.56–60 के उलटे उदाहरण का व्युत्क्रम है)।
 *
 * @param {{sunSayana:number, ishtaPala:number, bhogyaPala:number, udaya:number[]}} args
 * @returns {number} सायन लग्न (अंश, ०–३६०)
 */
export function lagnaFromIshtaKala({ sunSayana, ishtaPala, bhogyaPala, udaya }) {
  assertFinite('सायन सूर्य', sunSayana);
  assertNonNegative('इष्टकाल (पल)', ishtaPala);
  assertNonNegative('भोग्यकाल (पल)', bhogyaPala);
  validateUdaya(udaya);

  const sunSign = signOf(sunSayana);
  if (ishtaPala <= bhogyaPala) {
    return normalizeDegrees(sunSayana + (ishtaPala * 30) / udaya[sunSign]);
  }

  let left = ishtaPala - bhogyaPala;
  let sign = (sunSign + 1) % 12;
  let steps = 0;
  while (left > udaya[sign]) {
    left -= udaya[sign];
    sign = (sign + 1) % 12;
    if (++steps > 12) throw new Error('इष्टकाल एक पूरे दिन से बड़ा है');
  }
  return normalizeDegrees(sign * 30 + (left * 30) / udaya[sign]);
}

/**
 * सायन लग्न से इष्टकाल (पल) — पृ.56–60 का उलटा उदाहरण।
 *
 *   इष्टकाल = लग्न के गत भाग × लग्न-राशि उदय ÷ ३०
 *             + सूर्य का भोग्यकाल + बीच की राशियों के पूरे उदय
 *
 * एक ही राशि में लग्न का राश्यंश सूर्य से कम होने पर पृ.60 के अनुसार
 * छोटी दूरी का समय पूरे अहोरात्र से घटता है।
 *
 * @param {{sunSayana:number, lagnaSayana:number, bhogyaPala:number, udaya:number[]}} args
 * @returns {number} इष्टकाल (पल में)
 */
export function ishtaKalaFromLagna({ sunSayana, lagnaSayana, bhogyaPala, udaya }) {
  assertFinite('सायन सूर्य', sunSayana);
  assertFinite('सायन लग्न', lagnaSayana);
  assertNonNegative('भोग्यकाल (पल)', bhogyaPala);
  validateUdaya(udaya);

  const sunSign = signOf(sunSayana);
  const lagnaSign = signOf(lagnaSayana);

  // खेमराज मुद्रित पृ.60, श्लोक 5: एक ही राशि में लग्न सूर्य से
  // कम हो तो छोटी उलटी दूरी का समय पूरे अहोरात्र में से घटाते हैं।
  // एक राशि का उदय गुणकर 360° की शेष दूरी लेना गलत है।
  if (lagnaSign === sunSign) {
    const diff = inSign(lagnaSayana) - inSign(sunSayana);
    const elapsed = Math.abs(diff) * udaya[sunSign] / 30;
    return diff < 0 ? udaya.reduce((sum, u) => sum + u, 0) - elapsed : elapsed;
  }

  let total = bhogyaPala;
  let sign = (sunSign + 1) % 12;
  while (sign !== lagnaSign) {
    total += udaya[sign];
    sign = (sign + 1) % 12;
  }
  total += (inSign(lagnaSayana) * udaya[lagnaSign]) / 30;
  return total;
}

/** खेमराज पृ.60 का पूर्ण पल वाला समान-राशि उदाहरण; आंशिक पल कटते हैं। */
export function ishtaKalaWholePalaSameSign({ sunSayana, lagnaSayana, udaya } = {}) {
  assertFinite('सायन सूर्य', sunSayana);
  assertFinite('सायन लग्न', lagnaSayana);
  validateUdaya(udaya);
  const r = signOf(sunSayana);
  if (r !== signOf(lagnaSayana)) throw new Error('सूर्य और लग्न एक ही राशि में होने चाहिए');
  const diff = inSign(lagnaSayana) - inSign(sunSayana);
  const pala = Math.floor(Math.abs(diff) * udaya[r] / 30 + 1e-9);
  const totalPala = diff < 0 ? udaya.reduce((sum,u) => sum+u,0) - pala : pala;
  return { totalPala, ghati:Math.floor(totalPala/60), pala:totalPala%60 };
}
