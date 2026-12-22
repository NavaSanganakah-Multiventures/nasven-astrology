// त्रिप्रश्नाधिकार — खेमराज 1925 की 232-पृष्ठ प्रति, मुद्रित पृ.55–56, 61–62।
// श्लोक 1: लङ्कोदय 278,299,323; काशी चरखण्ड पूर्ण पल 57,46,19।
// श्लोक 6: दिनार्ध 15 घटी ± चर/60; दिनमान उसका दुगुना।
import { assertFinite, assertNonNegative, assertBoolean, normalizeDegrees } from '../core/validate.mjs';

/** विषुवत्-रेखा पर राशि-उदयमान, पल में — मेषादि क्रम से (पृ.55 श्लोक १) */
export const LANKA_UDAYA_PAL = Object.freeze([
  278, 299, 323,   // मेष, वृष, मिथुन
  323, 299, 278,   // कर्क, सिंह, कन्या
  278, 299, 323,   // तुला, वृश्चिक, धनु
  323, 299, 278,   // मकर, कुम्भ, मीन
]);

/** पृ.58–59 के उदाहरण में प्रयुक्त अयनांश — १८ अंश १० कला (४-01 का केवल उदाहरण-मान) */
export const AYANAMSHA_EXAMPLE_DEG = 18 + 10 / 60;

/**
 * स्थानीय उदयमान (पल में) — पृ.56 का नियम।
 *
 * चरदल के छह मान मेष…कन्या के लिए दें (पल में, अऋणात्मक)। पहले तीन से घटाया
 * जाता है, अगले तीन में जोड़ा जाता है; तुलादि छह इन्हीं का उलटा होते हैं।
 * पूर्व-शर्त: भौतिक परिसर में चरदल लङ्कोदय से कम रहता है — अत्यधिक चरदल पर
 * उदयमान शून्य या ऋणात्मक हो तो स्पष्ट त्रुटि दी जाती है।
 * @param {number[]} charaDala मेष, वृष, मिथुन, कर्क, सिंह, कन्या के चरदल (पल)
 * @returns {number[]} बारह राशियों के उदयमान, मेषादि क्रम से
 */
export function udayaManam(charaDala) {
  if (!Array.isArray(charaDala) || charaDala.length !== 6) {
    throw new Error('चरदल के छह मान (मेष…कन्या) चाहिए');
  }
  charaDala.forEach((c, i) => assertNonNegative(`चरदल[${i}]`, c));

  const first = LANKA_UDAYA_PAL.slice(0, 6).map((lanka, i) =>
    i < 3 ? lanka - charaDala[i] : lanka + charaDala[i]);

  if (first.some(u => u <= 0)) throw new Error("चरदल के कारण उदयमान शून्य/ऋणात्मक है");

  // "इमे उत्क्रमतो घटतस्तुलातः" — तुलादि छह पहले छह के उलटे क्रम में।
  return [...first, ...first.slice().reverse()];
}

/**
 * दिनमान (घटी) — पृ.61–62 का नियम: दिनार्ध = १५ ± चरदल/६० (१ घटी = ६० पल)।
 * पूर्व-शर्त: चरदल 900 पल से कम होना चाहिए; अन्यथा त्रुटि।
 * @param {number} charaPal चरदल (पल में)
 * @param {{uttaraGola?: boolean}} [options] उत्तर गोल = जोड़, दक्षिण = घटाओ
 * @returns {number} दिनमान घटी में (दशमलव)
 */
export function dinamana(charaPal, { uttaraGola = true } = {}) {
  assertNonNegative('चरदल (पल)', charaPal);
  assertBoolean('uttaraGola', uttaraGola);
  if(charaPal >= 900) throw new Error('चरदल 900 पल से कम होना चाहिए');
  return 30 + (uttaraGola ? charaPal : -charaPal) / 30;
}

/**
 * निरयण → सायन — अयनांश जोड़कर (पृ.58–59: "अयनांशयुक्तम्")।
 * @param {number} nirayana निरयण स्पष्ट (अंश)
 * @param {number} ayanamsha अयनांश (अंश)
 */
export function sayanaFromNirayana(nirayana, ayanamsha) {
  assertFinite('निरयण स्पष्ट', nirayana);
  assertFinite('अयनांश', ayanamsha);
  return normalizeDegrees(nirayana + ayanamsha);
}

/**
 * सायन → निरयण — अयनांश घटाकर।
 * @param {number} sayana सायन स्पष्ट (अंश)
 * @param {number} ayanamsha अयनांश (अंश)
 */
export function nirayanaFromSayana(sayana, ayanamsha) {
  assertFinite('सायन स्पष्ट', sayana);
  assertFinite('अयनांश', ayanamsha);
  return normalizeDegrees(sayana - ayanamsha);
}

/** पृ.55–56: तीन अऋणात्मक चरखण्डों में से केवल पूर्ण पल ग्रहण। */
export function udayaFromCharaKhandas(charaKhandas) {
  if(!Array.isArray(charaKhandas)||charaKhandas.length!==3) throw new Error('तीन चरखण्ड चाहिए');
  const ch=charaKhandas.map((c,i)=>Math.floor(assertNonNegative(`चरखण्ड[${i}]`,c)));
  return udayaManam([...ch,...ch.slice().reverse()]);
}
