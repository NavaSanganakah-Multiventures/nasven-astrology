// चन्द्रग्रहणाधिकार — ग्रहलाघव (गणेश दैवज्ञ), 1925 खेमराज स्कैन
// अध्याय का आरम्भ मुद्रित 167 = PDF 179 (यहाँ PDF = मुद्रित + 12)।
//
// पृ.169 (PDF 181) पर विश्वनाथ ने तीनों बिम्बों के सूत्र और हल किया उदाहरण दिया है:
//   "खररुचः सूर्यस्य गति: ६१।११। द्विगुणिता १२२।२२। एकादशभक्ता … सूर्यबिम्बं स्यात् ११।७।
//    विधोसुभक्ति ८२४।५ वेदाद्रिभि ७४ भक्ता … चन्द्रबिम्बमुदितम् ११।८। …
//    सूर्यगति: ६१।११। अस्य नग-७ भेद ८।४४ अनेन रहिता … भूमा २८।१०। इदमेव राहुबिम्बम्॥३॥"
//
// सुधाकर की उपपत्ति से सरल रूप (वहीं, पृ.169):
//   भूबिम्ब = (२/४५) × चन्द्रगति − (५/३६) × सूर्यगति   (अंगुल में)
//
// ⚠ ये **अंगुल** हैं (पुस्तक का ग्रहण-मान), कला/अंश नहीं। गति कला/दिन में दें।
import { assertNonNegative } from '../core/validate.mjs';

/**
 * सूर्य, चन्द्र और भू (छाया) के बिम्ब — पृ.169 के सूत्रों से, अंगुल में।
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
  const bhu = (2 / 45) * chandraGati - (5 / 36) * suryaGati;

  return { chandraBimba: chandra, suryaBimba: surya, bhuBimba: bhu };
}
