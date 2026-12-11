// चन्द्रग्रहणाधिकार — छन्न/ग्रास व खग्रास (ग्रहलाघव, 1925 खेमराज स्कैन)
// मुद्रित पृ.170 = PDF 182, पृ.172 = PDF 184 (इस अध्याय में PDF = मुद्रित + १२)।
//
// श्लोक ४ (पृ.170):
//   "छादयत्यर्कमिन्दुर्विषुं भूमिभा
//    छादकच्छाद्यमानैक्यखण्डं कुह ।
//    तच्छरोन भवेच्छन्नमेतद्यदा
//    ग्राह्यहीनावशिष्टं तु खच्छन्नकम् ॥४॥"
//
// मल्लारि-टीका (पृ.170):
//   "छादकच्छाद्ययोः सूर्यग्रहणे सूर्यचन्द्रयोः, चन्द्रग्रहणे चन्द्रभूछाययोः ... तयोर्यदैक्यं
//    तस्य यत् खण्डमर्धं तत् कुरु तन्मानैक्यखण्डम् ... अत्र शरेण पूर्वसाधितेन ऊने ... यदवशिष्टं
//    तच्छन्नम् ... च्छन्नान्मानैक्यखण्डाच्छरो न निगच्छति तदा ग्रहणमपि नास्ति ...
//    छन्नने यदा ग्राह्येण छाद्यविम्बेन हीनं पदवशिष्टं तदा तु खग्रासः"
//
// पृ.172 का हल किया उदाहरण (यही नियम, अंक सहित):
//   छादक भूभा २८।१०, छाद्य (छायाच्छन्न) इन्दुबिम्ब ११।७
//   → एक्य ३९।१७, अर्ध मानैक्यखण्ड १९।३८
//   → "शरेण २।५० रहितं जातो ग्रासः १६।४८"
//   → "ग्राह्यविम्बेन ११।७ छन्ने १६।४८ रहिते जातः खग्रासः ५।४१"
//
// यानी:
//   १. मानैक्यखण्ड = (छादक-बिम्ब + छाद्य-बिम्ब) ÷ २
//   २. छन्न (= ग्रास) = मानैक्यखण्ड − शर की मात्रा
//      (शर का चिह्न दिशा बताता है — उत्तर/दक्षिण; ग्रास की मात्रा में |शर| लगता है।
//       पृ.172 के उदाहरण में शर २।५० है और घटाया गया, जोड़ा नहीं।)
//   ३. छन्न ≤ ० → ग्रहण नहीं (केन्द्रों का अन्तर दोनों त्रिज्याओं के योग से बड़ा)
//   ४. छन्न > ग्राह्य-बिम्ब → खग्रास; खच्छन्न (= खग्रास-अंश) = छन्न − ग्राह्य-बिम्ब
//
// छादक/छाद्य: चन्द्रग्रहण में भूभा/चन्द्र, सूर्यग्रहण में चन्द्र/सूर्य।
// ग्राह्य = जिसका ग्रहण है (चन्द्रग्रहण में चन्द्र, सूर्यग्रहण में सूर्य)।
//
// ⚠ स्थिति-घटिका व मर्द पृ.173 पर अलग सूत्र हैं — वे `sthiti.mjs` (5-03/5-04) में।
import { assertFinite } from '../core/validate.mjs';

/**
 * मानैक्यखण्ड — छादक व छाद्य बिम्बों के योग का आधा (पृ.170 श्लोक ४)।
 * बिम्ब धनात्मक हों (शून्य-व्यास गोलक अमान्य) — `grahanaGrasa` की ही जाँच।
 * @param {number} chhadakaBimba छादक का बिम्ब (अंगुल)
 * @param {number} chhadyaBimba छाद्य का बिम्ब (अंगुल)
 */
export function manaikyaKhanda(chhadakaBimba, chhadyaBimba) {
  assertFinite('छादक बिम्ब', chhadakaBimba);
  assertFinite('छाद्य बिम्ब', chhadyaBimba);
  if (!(chhadakaBimba > 0)) throw new Error(`छादक बिम्ब धनात्मक होना चाहिए (मिला: ${chhadakaBimba})`);
  if (!(chhadyaBimba > 0)) throw new Error(`छाद्य बिम्ब धनात्मक होना चाहिए (मिला: ${chhadyaBimba})`);
  return (chhadakaBimba + chhadyaBimba) / 2;
}

/**
 * छन्न (= ग्रास) — मानैक्यखण्ड में से शर की मात्रा घटाकर (पृ.170 श्लोक ४, पृ.172)।
 *
 * शर ऋणात्मक भी दे सकते हैं (उत्तर दिशा); मात्रा |शर| ली जाती है, क्योंकि
 * ग्रहण का परिमाण दिशा पर नहीं, केन्द्र-अन्तर पर निर्भर है।
 *
 * @param {{chhadakaBimba:number, chhadyaBimba:number, shara:number}} args
 * @returns {number} छन्न/ग्रास (अंगुल); ऋणात्मक = ग्रहण नहीं
 */
export function chhanna({ chhadakaBimba, chhadyaBimba, shara }) {
  assertFinite('शर', shara);
  return manaikyaKhanda(chhadakaBimba, chhadyaBimba) - Math.abs(shara);
}

/**
 * ग्रहण का ग्रास/खग्रास — पृ.170 श्लोक ४ व पृ.172 का उदाहरण।
 *
 * @param {{chhadakaBimba:number, chhadyaBimba:number, shara:number, grahyaBimba:number}} args
 * @returns {{exists:boolean, khanda:number, chhanna:number, grasa:number, khagrasa:boolean, khachhanna:number}}
 *   `grasa` यहाँ छन्न (गणनागत अतिक्रमण) है — खग्रास में यह ग्राह्यबिम्ब से बड़ा हो सकता है;
 *   वास्तव में आच्छन्न भाग `Math.min(grasa, grahyaBimba)` है। तीनों बिम्ब धनात्मक हों और
 *   ग्राह्यबिम्ब छाद्यबिम्ब के बराबर हो (दोनों वही ग्राह्य गोलक हैं)।
 */
export function grahanaGrasa({ chhadakaBimba, chhadyaBimba, shara, grahyaBimba }) {
  for (const [name, v] of [['छादक बिम्ब', chhadakaBimba], ['छाद्य बिम्ब', chhadyaBimba], ['ग्राह्य बिम्ब', grahyaBimba]]) {
    assertFinite(name, v);
    if (!(v > 0)) throw new Error(`${name} धनात्मक होना चाहिए (मिला: ${v})`);
  }
  if (Math.abs(grahyaBimba - chhadyaBimba) > 1e-9) {
    throw new Error(`ग्राह्य बिम्ब छाद्य बिम्ब के बराबर होना चाहिए (मिला: ग्राह्य ${grahyaBimba}, छाद्य ${chhadyaBimba})`);
  }
  const khanda = manaikyaKhanda(chhadakaBimba, chhadyaBimba);
  const c = khanda - Math.abs(assertFinite('शर', shara));

  if (c <= 0) {
    return { exists: false, khanda, chhanna: c, grasa: 0, khagrasa: false, khachhanna: 0 };
  }
  const khagrasa = c > grahyaBimba;
  return {
    exists: true,
    khanda,
    chhanna: c,
    grasa: c,
    khagrasa,
    khachhanna: khagrasa ? c - grahyaBimba : 0,
  };
}
