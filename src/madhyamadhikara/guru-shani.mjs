// मध्यम गुरु और मध्यम शनि — ग्रहलाघव, अधिकार 1, श्लोक १३–१४ (मुद्रित पन्ना 38–41)
//
// गुरु (पृ.38, केदारदत्त):
//   "अहर्गण में १२ और ७० का भाग देकर क्रमशः प्राप्त अंशादि व कलादिक लब्धियों का अन्तर करने से
//    अहर्गणोत्पन्न मध्यम गुरु होता है।"
//   → गुरु = अहर्गण/१२ (अंश) − अहर्गण/७० (कला)
//   उदाहरण (पृ.38): गण १५२१ → १५२१/१२ = १२६।४५; १५२१/७० कला = २१।४३; अन्तर १२६।२३।१७
//   नियम-जनित गति ०.०८३०९५ अंश/दिन — गुरु की ज्ञात मध्यमा गति ४'५९" (०.०८३१) से मेल
//
// शनि (पृ.40–41, श्लोक १४ "खान्युद्धृतो दिनगणोऽश्नुभुख: शनि: स्यात् षट्पञ्चभूहृतगणात् फललिप्तिकाद्या:"):
//   "३० से विभक्त अहर्गण के अंशादि फल में अहर्गण का १५६ वां विभाग कलादि फल को जोड़ने से दिन गण भव शनि"
//   → शनि = अहर्गण/३० (अंश) + अहर्गण/१५६ (कला)
//   उदाहरण (पृ.40): ३३२८/३० = ११०।५६; ३३२८/१५६ कला = २१।२०; योग १११।१७।२०
//   नियम-जनित गति ०.०३३४४ अंश/दिन — शनि की ज्ञात मध्यमा गति २'१" (०.०३३६) के निकट
import { degreesToDms, rashiOf } from '../core/units.mjs';
import { assertNonNegative } from '../core/validate.mjs';

export const GURU_GATI_DEG = 1 / 12 - 1 / (70 * 60);
export const SHANI_GATI_DEG = 1 / 30 + 1 / (156 * 60);

/**
 * फल का आकार।
 *
 * दो राशि-क्षेत्र जान-बूझकर अलग हैं (समीक्षा में यह पूछा गया था):
 *  - `rashis`  = कुल राशियाँ, असंक्षिप्त (पुस्तक की परिपाटी — "राशियाँ १०९ … भगण ९ राशि १")
 *  - `rashi`   = राशि-चिह्न, 0–11 में (कुंडली के लिए)
 * दोनों में संबंध सदा सत्य रहता है: rashis % 12 === rashi (tests/audit.test.mjs में जाँचा जाता है)।
 */
function shape(totalDeg, extra = {}) {
  const rashis = Math.floor(totalDeg / 30);
  return { totalDeg, ...extra, dms: degreesToDms(totalDeg), rashis, rashi: rashiOf(totalDeg) };
}

/** मध्यम गुरु — अहर्गण/१२ अंश − अहर्गण/७० कला (पृ.38) */
export function madhyamaGuru(ahargana) {
  assertNonNegative('ahargana', ahargana);
  const amsha = ahargana / 12;
  const kala = ahargana / (70 * 60);
  return shape(amsha - kala, { amshaDeg: amsha, kalaDeg: kala });
}

/** मध्यम शनि — अहर्गण/३० अंश + अहर्गण/१५६ कला (पृ.40–41) */
export function madhyamaShani(ahargana) {
  assertNonNegative('ahargana', ahargana);
  const amsha = ahargana / 30;
  const kala = ahargana / (156 * 60);
  return shape(amsha + kala, { amshaDeg: amsha, kalaDeg: kala });
}

export const STATUS = 'IMPLEMENTED';
