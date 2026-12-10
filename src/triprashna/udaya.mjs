// त्रिप्रश्नाधिकार — ग्रहलाघव (गणेश दैवज्ञ), 1925 खेमराज स्कैन
// मुद्रित 116 से आगे; इस भाग में **PDF पन्ना = मुद्रित पन्ना + 12**
// (जाँचा: PDF 128 = मुद्रित 116, PDF 130 = 118, PDF 135 = 123)।
//
// पढ़े हुए मूल नियम:
//  • पृ.116 श्लोक १ — लङ्कोदय (विषुवत्-रेखा पर उदयमान, पल में):
//    मेष २७८, वृष २९९, मिथुन ३२३; कर्क/सिंह/कन्या इनके विपरीत (३२३, २९९, २७८);
//    और तुलादि छह पहले छह के "उत्क्रम" (उलटे क्रम) में।
//  • पृ.118 — "क्रमस्थास्त्रयः क्रमस्थैश्चरखण्डकैर्हीनाः, उत्क्रमस्थास्त्रय
//    उत्क्रमस्थैस्त्रिभिश्चरखण्डकैर्युक्ताः कार्याः" — स्थानीय चरदल से उदयमान
//    घटाया/बढ़ाया जाता है। हल किया उदाहरण:
//    चर ५७, ४६, १९, १९, ४६, ५७ → उदय २२१, २५३, ३०४, ३४२, ३४५, ३३५;
//    शेष छह इन्हीं का उलटा (३३५, ३४५, ३४२, ३०४, २५३, २२१)।
//  • पृ.123 — "पञ्चदशघटिका … उत्तरगोले युक्ता दक्षिणगोले हीना" —
//    दिनार्ध (घटी) = १५ ± चरदल/६० (१ घटी = ६० पल)। हल किया उदाहरण: चर ९५ पल (उत्तर) → दिनमान ३३।१०।
//
// ⚠ चरदल को अक्षांश और क्रान्ति से निकालने की विधि (पृ.123 का छाया-सूत्र) अभी
//    नहीं पढ़ी गई — इसलिए उदयमान/दिनमान को चरदल बाहर से दिया जाता है (4-05 PARTIAL)।
import { assertFinite, assertNonNegative, normalizeDegrees } from '../core/validate.mjs';

/** विषुवत्-रेखा पर राशि-उदयमान, पल में — मेषादि क्रम से (पृ.116 श्लोक १) */
export const LANKA_UDAYA_PAL = Object.freeze([
  278, 299, 323,   // मेष, वृष, मिथुन
  323, 299, 278,   // कर्क, सिंह, कन्या
  278, 299, 323,   // तुला, वृश्चिक, धनु
  323, 299, 278,   // मकर, कुम्भ, मीन
]);

/** पृ.121 के उदाहरण में प्रयुक्त अयनांश — १८ अंश १० कला (४-01 का केवल उदाहरण-मान) */
export const AYANAMSHA_EXAMPLE_DEG = 18 + 10 / 60;

/**
 * स्थानीय उदयमान (पल में) — पृ.118 का नियम।
 *
 * चरदल के छह मान मेष…कन्या के लिए दें (पल में, अऋणात्मक)। पहले तीन से घटाया
 * जाता है, अगले तीन में जोड़ा जाता है; तुलादि छह इन्हीं का उलटा होते हैं।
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

  // "इमे उत्क्रमतो घटतस्तुलातः" — तुलादि छह पहले छह के उलटे क्रम में।
  return [...first, ...first.slice().reverse()];
}

/**
 * दिनमान (घटी) — पृ.123 का नियम: दिनार्ध = १५ ± चरदल/६० (१ घटी = ६० पल)।
 * @param {number} charaPal चरदल (पल में)
 * @param {{uttaraGola?: boolean}} [options] उत्तर गोल = जोड़, दक्षिण = घटाओ
 * @returns {number} दिनमान घटी में (दशमलव)
 */
export function dinamana(charaPal, { uttaraGola = true } = {}) {
  assertNonNegative('चरदल (पल)', charaPal);
  return 30 + (uttaraGola ? charaPal : -charaPal) / 30;
}

/**
 * निरयण → सायन — अयनांश जोड़कर (पृ.121: "अयनांशयुक्तम्")।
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
