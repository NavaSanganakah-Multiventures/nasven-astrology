// चन्द्रग्रहणाधिकार — छन्न/खग्रास (ग्रहलाघव, 1925 खेमराज स्कैन)
// मुद्रित पृ.170 = PDF 182 (इस अध्याय में PDF = मुद्रित + १२)।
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
// यानी:
//   १. मानैक्यखण्ड = (छादक-बिम्ब + छाद्य-बिम्ब) ÷ २
//   २. छन्न = मानैक्यखण्ड − शर   (शर ऋण हो तो जुड़ जाता है)
//   ३. छन्न ≤ ० → ग्रहण नहीं
//   ४. छन्न > ग्राह्य-बिम्ब → खग्रास; खच्छन्न = छन्न − ग्राह्य-बिम्ब
//   ५. वरना आंशिक: ग्रास = छन्न
//
// पृ.173 का हल किया उदाहरण (इसी नियम की पुष्टि):
//   चन्द्रबिम्ब ११।८, भूबिम्ब २८।१० → मानैक्यखण्ड १९।३८ (हमारा १९।३९),
//   शर −२।५० → छन्न २२।२८ (हमारा २२।२९) — ग्राह्य (११।८) से बड़ा, इसलिए खग्रास।
//
// ⚠ ग्रहण की स्थिति, मर्द, स्पर्श-मोक्ष की विधि (पृ.173 आगे) अभी नहीं जोड़ी गई।
import { assertFinite, assertNonNegative } from '../core/validate.mjs';

/**
 * मानैक्यखण्ड — छादक व छाद्य बिम्बों के योग का आधा (पृ.170 श्लोक ४)।
 * @param {number} chhadakaBimba छादक का बिम्ब (अंगुल)
 * @param {number} chhadyaBimba छाद्य का बिम्ब (अंगुल)
 */
export function manaikyaKhanda(chhadakaBimba, chhadyaBimba) {
  assertNonNegative('छादक बिम्ब', chhadakaBimba);
  assertNonNegative('छाद्य बिम्ब', chhadyaBimba);
  return (chhadakaBimba + chhadyaBimba) / 2;
}

/**
 * छन्न — मानैक्यखण्ड में से शर घटाकर (पृ.170)।
 *
 * शर **चिह्नित** लें: उत्तर शर ऋणात्मक माना गया है, इसलिए पृ.173 के उदाहरण में
 * शर −२।५० जोड़कर छन्न २२।२८ बनता है (१९।३८ + २।५०)।
 *
 * @param {{chhadakaBimba:number, chhadyaBimba:number, shara:number}} args
 * @returns {number} छन्न (अंगुल); शर अधिक हो तो ऋणात्मक = ग्रहण नहीं
 */
export function chhanna({ chhadakaBimba, chhadyaBimba, shara }) {
  assertFinite('शर', shara);
  return manaikyaKhanda(chhadakaBimba, chhadyaBimba) - shara;
}

/**
 * ग्रहण का ग्रास/खग्रास — पृ.170 श्लोक ४, पृ.173 के उदाहरण से पुष्ट।
 *
 * @param {{chhadakaBimba:number, chhadyaBimba:number, shara:number, grahyaBimba:number}} args
 * @returns {{exists:boolean, khanda:number, chhanna:number, grasa:number, khagrasa:boolean, khachhanna:number}}
 */
export function grahanaGrasa({ chhadakaBimba, chhadyaBimba, shara, grahyaBimba }) {
  assertNonNegative('ग्राह्य बिम्ब', grahyaBimba);
  const khanda = manaikyaKhanda(chhadakaBimba, chhadyaBimba);
  const c = khanda - assertFinite('शर', shara);

  if (c <= 0) {
    return { exists: false, khanda, chhanna: c, grasa: 0, khagrasa: false, khachhanna: 0 };
  }
  const khagrasa = c > grahyaBimba;
  return {
    exists: true,
    khanda,
    chhanna: c,
    grasa: Math.min(c, grahyaBimba),
    khagrasa,
    khachhanna: khagrasa ? c - grahyaBimba : 0,
  };
}
