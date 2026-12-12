// मध्यम चन्द्र की साधना (पूरी कड़ी) — ग्रहलाघव, मुद्रित पन्ना 30
//
// पन्ना 30 का उदाहरण (अहर्गण ३३२८, चक्र ४१):
//   "इस पूर्वागत ४३८५१।५३।३६ होता है। अंशों में ३० का भाग देने से राशियाँ १४६१, अंश २१, कला ५३, विकला ३६ …
//    राशियों में १२ से भाग देने से … अहर्गणोत्पन्न चन्द्र = ९।२१।५३।३६
//    चन्द्र ध्रुव × चक्र = ०।३।४६।११ × ४१ = ५।१४।२३।३१ को अहर्गणोत्पन्न चन्द्र में घटाने से ४।७।३०।५
//    इसमें चन्द्रक्षेप जोड़ने से ४।७।३०।५ + १।११।१९।६ = ४।१८।२६।५५ — इष्ट समय में मध्यम चन्द्र"
//
// → मध्यम चन्द्र = (अहर्गणोत्पन्न चन्द्र) − (चन्द्र ध्रुव × चक्र) + चन्द्र क्षेपक
//   यहाँ क्षेपक पृ.22 की नवीन सारणी (११।१९।६) से लिया गया है, पृ.20 की श्लोक-सारणी (०।३।४६।११) से नहीं।
//
// ⚠ स्थिति: PARTIAL — जोड़-घटाव की कड़ी पुस्तक के अंकों से मिलती है, पर "ध्रुव × चक्र = ५।१४।२३।३१" अंक
// पन्ने पर छपा है और code के ०।३।४६।११ (=३.७६९७°) × ४१ = १५४.५६° = ५।४।३३।३१ से मेल नहीं खाता
// (debug 2026-12: पहले comment में गुणनफल २।३४।३५ लिखा था — वह अंकगणित ही गलत था, सुधारा) —
// यानी या तो छपाई में अंक बदले हैं या ध्रुव का कोई और रूप प्रयुक्त है। यह पन्ना दोबारा देखकर तय करना है (todo टेस्ट में दर्ज)।
import { degreesToDms, dmsToDegrees, rashiOf } from '../core/units.mjs';
import { assertNonNegative } from '../core/validate.mjs';

/**
 * मध्यम चन्द्र = अहर्गणोत्पन्न चन्द्र − (ध्रुव × चक्र) + क्षेपक — पृ.30
 * @param {object} o
 * @param {number} o.aharganaChandraDeg  अहर्गणोत्पन्न चन्द्र (पृ.27 की १४-विधि से)
 * @param {number} o.dhruvaChakraDeg     चन्द्र ध्रुव × चक्र (अंशों में)
 * @param {number} o.kshepakaDeg         चन्द्र क्षेपक (अंशों में)
 */
export function chandraSadhana({ aharganaChandraDeg, dhruvaChakraDeg, kshepakaDeg }) {
  assertNonNegative('aharganaChandraDeg', aharganaChandraDeg);
  assertNonNegative('dhruvaChakraDeg', dhruvaChakraDeg);
  assertNonNegative('kshepakaDeg', kshepakaDeg);
  const total = aharganaChandraDeg - dhruvaChakraDeg + kshepakaDeg;
  // rashis = कुल राशियाँ (total ऋणात्मक हो तो ऋणात्मक भी हो सकती हैं); rashi = गणितीय mod से 0–11
  return { total, dms: degreesToDms(total), rashis: Math.floor(total / 30), rashi: rashiOf(total) };
}

export const STATUS = 'PARTIAL';
