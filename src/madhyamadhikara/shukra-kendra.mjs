// मध्यम शुक्रकेन्द्र — ग्रहलाघव, अधिकार 1, श्लोक १३ (मुद्रित पन्ना 38–39)
//
// श्लोक १३ (पृ.38): "त्रिनिघ्नाद्वुण्डाद्विद्विदशांशैः क्विभाज्ञैर्द्वाप्तांशयोगो भृगोरायुकेन्द्रम्"
// मल्लारि (पृ.38): "त्रिभि—३ हन्यते … यो द्विपुण्डोऽहर्गणसमात् द्विधा स्थापितात् एकत्र अक्षैः पञ्चभिः ५ हृत् …
//   एकोनाशीतिधिकशतमितैरङ्कैः १८१ … अंशास्तेषां योगो भृगोः शुक्रस्य शीघ्रकेन्द्रं भवति।"
//   → शुक्रकेन्द्र = ३ × अहर्गण / ५  +  ३ × अहर्गण / १८१   (दोनों अंशों में)
//
// पन्ना 39 का उदाहरण (अहर्गण ३३२८): ९९८४ ÷ ५ = १९९६।४८; ९९८४ ÷ १८१ = ५५।९.६; योग २०५१।५७।३७
// पन्ना 39 की उपपत्ति शुक्रकेन्द्र की गति (३६'५९") देती है, और नियम से ३/५ + ३/१८१ = ०.६१६५७५ अंश/दिन
// निकलता है — दोनों मेल खाते हैं।
//
// ध्यान: पन्ना 39 की हिन्दी पंक्ति में '३' छूट गया है ("अहर्गण में ५ और १८१ का भाग")। उसी पन्ने का
// उदाहरण और उपपत्ति दोनों '३ × अहर्गण' से ही चलते हैं, इसलिए यहाँ ३ लिया गया है।
// दूसरा: 'कलादि' शब्द भी भ्रामक है — उदाहरण दूसरे फल (५५।९) को *अंश* में जोड़ता है, कला में नहीं।
import { degreesToDms, rashiOf } from '../core/units.mjs';
import { assertNonNegative } from '../core/validate.mjs';

export const SHUKRA_KENDRA_GATI_DEG = 3 / 5 + 3 / 181;

/** मध्यम शुक्रकेन्द्र — ३×अहर्गण/५ + ३×अहर्गण/१८१ (दोनों अंश) — पृ.38–39 */
export function madhyamaShukraKendra(ahargana) {
  assertNonNegative('ahargana', ahargana);
  const base = 3 * ahargana;
  const pancha = base / 5;
  const ekashityadhika = base / 181;
  const totalDeg = pancha + ekashityadhika;
  const rashis = Math.floor(totalDeg / 30);
  return { totalDeg, pancha, ekashityadhika, dms: degreesToDms(totalDeg), rashis, rashi: rashiOf(totalDeg) };
}

export const STATUS = 'IMPLEMENTED';
