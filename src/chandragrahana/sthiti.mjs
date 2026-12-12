// चन्द्रग्रहणाधिकार — स्थिति-घटिका व मर्द (ग्रहलाघव 1925, मुद्रित पृ.173 = PDF 185)
//
// श्लोक ५ (पृ.172–173):
//   "मानैक्यखण्डमिषुणा सहितं दशांशं
//    छन्नाहतं षड्गुणितं स्वरसांशहीनम्।
//    ग्लौर्विम्बहतं स्थितिरियं घटिकादिका स्या-
//    न्मर्द्दं तथा तदुदलान्तरमप्रहार्याम्॥५॥"
//
// विश्वनाथ-टीका (पृ.173):
//   "मानैक्यखण्डम् १९।३८। इषुणा शरेण २।५० सहितम् २२।२८। दशगुणं २२४।४०।
//    छन्नेन १६।४८ गुणितम् ३७७४।२४। इदं वारद्वयं षष्ट्या सर्वानितम् १३५८७८४०।
//    अस्य मूलम् ६१।२६। इदं स्वषडंशेन १०।१४ हीनं ५१।१२। चन्द्रबिम्बेन ११।७
//    भक्तं फलं जाता घटिकादिका स्थितिः ४।३३/४।३६।"
//
//   मर्द का उदाहरण: चन्द्रबिम्ब ११।७, भूभाबिम्ब २८।१०; दलों का अन्तर १४।५ − ५।३३,
//   शर २।५० सहित → ×१० × खग्रास ५।४१ → वर्गमूल → −१/६ → ÷११।७ = मर्द १।५४।
//
// इसलिए (सभी बिम्ब/शर अंगुल में, फल घटी में):
//   स्थिति = √(१० × (खण्ड + |शर|) × छन्न) × ५/६ ÷ बिम्ब
//   मर्द   = √(१० × (|छादक/२ − छाद्य/२| + |शर|) × खच्छन्न) × ५/६ ÷ बिम्ब
//
// "स्वषडंशहीन" = अपने छठे भाग से हीन = ×५/६। "ग्लौर्विम्ब" = चन्द्रबिम्ब (चन्द्रग्रहण);
// यहाँ `bimba` = चन्द्रबिम्ब है; सूर्यग्रहण-स्थिति का भाजक उस अध्याय के उदाहरण से तय होगा।
//
// ⚠ पुस्तक की श्रृंखला में कुछ अंकगणित-भूलें हैं (docs/33 में सूची); मध्यवर्ती पद सही
// मानकर सूत्र बनाया गया। अंतिम स्थिति पुस्तक में ४।३३ छपी है, सूत्र से ४।३६ आता है।
import { assertDivisor, assertFinite, assertNonNegative } from '../core/validate.mjs';

/**
 * स्थिति-घटिका — स्पर्श से मध्य तक (और मध्य से मोक्ष तक) का काल (पृ.173, श्लोक ५)।
 *
 * @param {{khanda:number, shara:number, chhanna:number, bimba:number}} args
 *   khanda = मानैक्यखण्ड, chhanna = छन्न/ग्रास, bimba = ग्राह्य का बिम्ब (चन्द्र)
 * @returns {number} स्थिति (घटी); ग्रहण न हो तो ०
 * पूर्व-शर्त: छन्न ≤ खण्ड (भौतिक परिसर); असंभव इनपुट पर रोक नहीं — ० से बड़ा फल आ सकता है।
 */
export function sthitiGhatika({ khanda, shara, chhanna, bimba }) {
  assertNonNegative('खण्ड', khanda);
  assertFinite('शर', shara);
  assertNonNegative('छन्न', chhanna);
  assertDivisor(bimba);

  const yukta = khanda + Math.abs(shara); // "मानैक्यखण्डमिषुणा सहितम्"
  if (chhanna <= 0 || yukta <= 0) return 0;
  return (Math.sqrt(10 * yukta * chhanna) * (5 / 6)) / bimba;
}

/**
 * मर्द — खग्रास के समय का अर्ध-खण्ड (पृ.173 का दूसरा उदाहरण, श्लोक ५)।
 *
 * स्थिति की तरह ही, पर (खण्ड + शर) के स्थान पर दोनों बिम्बों के आधों का अन्तर + शर,
 * और छन्न के स्थान पर खच्छन्न (खग्रास-अंश) लिया जाता है।
 *
 * @param {{chhadakaBimba:number, chhadyaBimba:number, shara:number, khachhanna:number, bimba:number}} args
 * @returns {number} मर्द (घटी); खग्रास न हो तो ०
 */
export function mardhaGhatika({ chhadakaBimba, chhadyaBimba, shara, khachhanna, bimba }) {
  assertNonNegative('छादक बिम्ब', chhadakaBimba);
  assertNonNegative('छाद्य बिम्ब', chhadyaBimba);
  assertFinite('शर', shara);
  assertNonNegative('खच्छन्न', khachhanna);
  assertDivisor(bimba);

  if (khachhanna <= 0) return 0;
  const dalantara = Math.abs(chhadakaBimba / 2 - chhadyaBimba / 2);
  const yukta = dalantara + Math.abs(shara);
  if (yukta <= 0) return 0;
  return (Math.sqrt(10 * yukta * khachhanna) * (5 / 6)) / bimba;
}

/** CSV/विवरण में प्रयुक्त नाम (5-04 का function_name) */
export const mardha = mardhaGhatika;
