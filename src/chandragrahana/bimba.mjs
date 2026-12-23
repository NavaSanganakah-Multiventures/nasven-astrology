// 1925 खेमराज 232-पृष्ठ प्रति, मुद्रित पृ.85–86 (PDF 101–102), श्लोक 3।
// बिम्ब अंगुल में हैं, स्पष्ट गति कला/दिन। मूल भूभा सूत्र: (चन्द्रगति−716)/22+32−सूर्यगति/7।
// पुराना (2/45) चन्द्रगति − (5/36) सूर्यगति इस चुने हुए स्कैन का सूत्र नहीं था।
import { assertNonNegative } from '../core/validate.mjs';

/**
 * सूर्य, चन्द्र और भू (छाया) के बिम्ब — पृ.85–86 के सूत्रों से, अंगुल में।
 *
 * पूर्व-शर्त: भौतिक परिसर (चन्द्रगति ≈ ७८०–९००, सूर्यगति ≈ ५९–६१ कला/दिन) में
 * भू-बिम्ब धनात्मक रहता है; अत्यधिक सूर्यगति पर वह ऋणात्मक हो तो स्पष्ट त्रुटि।
 *
 * @param {number} chandraGati चन्द्र की गति (कला/दिन)
 * @param {number} suryaGati सूर्य की गति (कला/दिन)
 * @returns {{chandraBimba:number, suryaBimba:number, bhuBimba:number}}
 */
export function chandraBimba(chandraGati, suryaGati) {
  assertNonNegative('चन्द्रगति', chandraGati);
  assertNonNegative('सूर्यगति', suryaGati);

  const chandra = chandraGati / 74;              // "वेदाद्रिभि ७४ भक्ता"
  const surya = (2 * suryaGati) / 11;           // "द्विगुणिता … एकादशभक्ता"
  const bhu = (chandraGati - 716) / 22 + 32 - suryaGati / 7;

  if(chandra<=0||surya<=0||bhu<=0)throw new Error("बिम्ब धनात्मक होना चाहिए");
  return { chandraBimba: chandra, suryaBimba: surya, bhuBimba: bhu };
}
