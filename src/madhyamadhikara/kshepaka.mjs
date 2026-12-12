// क्षेपक (ध्रुव) — ग्रहलाघव, अधिकार 1, श्लोक ६–८ व उनकी व्याख्या
// स्रोत: मुद्रित पन्ना 18 (PDF 105) का मल्लारि-पाठ, और पन्ना 20 (PDF 107) की स्पष्ट सारणी।
// पन्ना 20 की सारणी (राशि/अंश/कला/विकला):
//   सूर्य ०।१।४९।११   चन्द्र ०।३।४६।११   चन्द्र उच्च ९।२।४५।०   राहु ७।२।५०।०
//   मंगल १।२५।३२।०   बुधकेन्द्र ४।३।२७।०   बृहस्पति ०।२६।१८।०   शुक्र केन्द्र १।१४।२।०   शनि ७।१५।४२।०
// पन्ना 20 पर केदारदत्त: "सूर्य की ध्रुवा ख से ० शून्य राशि, विधु से १ अंश, तान से ४९ कला एवं भव (रुद्र) से
// ११ ... इस प्रकार सूर्य की राश्यादिक ध्रुवा ०।१।४९।११ होती है।"
import { dmsToDegrees } from '../core/units.mjs';

export const KSEPAKA = {
  surya:       { rashi: 0, amsha: 1,  kala: 49, vikala: 11 },
  chandra:     { rashi: 0, amsha: 3,  kala: 46, vikala: 11 },
  chandraUchcha:{ rashi: 9, amsha: 2, kala: 45, vikala: 0 },
  rahu:        { rashi: 7, amsha: 2,  kala: 50, vikala: 0 },
  mangala:     { rashi: 1, amsha: 25, kala: 32, vikala: 0 },
  budhaKendra: { rashi: 4, amsha: 3,  kala: 27, vikala: 0 },
  guru:        { rashi: 0, amsha: 26, kala: 18, vikala: 0 },
  shukraKendra:{ rashi: 1, amsha: 14, kala: 2,  vikala: 0 },
  shani:       { rashi: 7, amsha: 15, kala: 42, vikala: 0 },
};

/**
 * किसी ग्रह का क्षेपक राश्यादि रूप में।
 * डिफ़ॉल्ट सारणी अब **खेमराज 1925 (पृ.24)** है — Director का निर्णय (1925 संस्करण ही मानक)।
 * पुरानी MLBD श्लोक-सारणी `kshepakaFrom('shloka', planet)` से मिलेगी।
 */
export function kshepaka(planet, table = 'khemraj') {
  const k = kshepakaFrom(table, planet);
  if (!k) throw new Error(`अज्ञात ग्रह: ${planet}`);
  return { ...k };
}

/** किसी ग्रह का क्षेपक दशमलव अंश में (0–360) — डिफ़ॉल्ट खेमराज 1925 सारणी */
export function kshepakaDegrees(planet, table = 'khemraj') {
  const k = kshepakaFrom(table, planet);
  return dmsToDegrees(k.rashi, k.amsha, k.kala, k.vikala);
}

/** पन्ना 18/20 का नाम → आंतरिक कुंजी */
export const PLANET_NAMES = {
  surya: 'सूर्य', chandra: 'चन्द्र', chandraUchcha: 'चन्द्र उच्च', rahu: 'राहु',
  mangala: 'मंगल', budhaKendra: 'बुधकेन्द्र', guru: 'बृहस्पति',
  shukraKendra: 'शुक्र केन्द्र', shani: 'शनि',
};

export const STATUS = 'IMPLEMENTED';

// ---------------------------------------------------------------------------
// पुस्तक में क्षेपक की तीन सारणियाँ मिलती हैं — तीनों यहाँ अलग-अलग रखी हैं:
//  1. KSEPAKA            — पृ.20 (PDF 107): श्लोक ६–८ के अनुसार, केदारदत्त की स्पष्ट सारणी
//  2. KSEPAKA_BIJA       — पृ.21 (PDF 108): "बीज संस्कृत ग्रह ध्रुव चक्र"
//  3. KSEPAKA_MODERN_1847— पृ.22 (PDF 109): "शके १८४७ संवत् १९८२ में सबीज ध्रुवक चक्र नवीन गणित से"
// कौन-सी सारणी व्यवहार में लें, यह Director का निर्णय है; kshepaka()/kshepakaDegrees() का डिफ़ॉल्ट
// 'khemraj' है (debug 2026-12: पहले यहाँ "डिफ़ॉल्ट shloka" लिखा था — stale, code से मेल नहीं खाता था)।
// ---------------------------------------------------------------------------

// ⚠ **ध्यान (Director से पुष्ट, 2026-11-16):** `KSEPAKA` (पृ.20, 'shloka') वाली सारणी वास्तव में
// **ध्रुव** है, क्षेपक नहीं — वह `dhruva.mjs` के मानों से हूबहू मिलती है। इसलिए क्षेपक के लिए
// **KSEPAKA_MODERN_1847** ही लें (ग्रन्थ की सारणी): मङ्गल १०।७।८, बुध ८।२९।३३, गुरु ७।२।१६,
// शुक्र ७।२०।९, शनि ९।१५।२१। 'shloka' को केवल ऐतिहासिक/तुलना हेतु रखा गया है।
export const KSEPAKA_BIJA = {
  surya:        { rashi: 0, amsha: 1,  kala: 38, vikala: 25 },
  chandra:      { rashi: 0, amsha: 3,  kala: 35, vikala: 29 },
  chandraUchcha:{ rashi: 9, amsha: 2,  kala: 35, vikala: 57 },
  rahu:         { rashi: 7, amsha: 2,  kala: 39, vikala: 54 },
  mangala:      { rashi: 1, amsha: 25, kala: 19, vikala: 47 },
  budhaKendra:  { rashi: 4, amsha: 3,  kala: 0,  vikala: 1 },
  guru:         { rashi: 0, amsha: 25, kala: 9,  vikala: 2 },
  shukraKendra: { rashi: 1, amsha: 15, kala: 41, vikala: 24 },
  shani:        { rashi: 7, amsha: 15, kala: 28, vikala: 24 },
};

export const KSEPAKA_MODERN_1847 = {
  surya:        { rashi: 11, amsha: 19, kala: 41, vikala: 0 },
  chandra:      { rashi: 11, amsha: 19, kala: 6,  vikala: 0 },
  chandraUchcha:{ rashi: 5,  amsha: 17, kala: 33, vikala: 0 },
  rahu:         { rashi: 0,  amsha: 27, kala: 38, vikala: 0 },
  mangala:      { rashi: 10, amsha: 7,  kala: 8,  vikala: 0 },
  budhaKendra:  { rashi: 8,  amsha: 29, kala: 33, vikala: 0 },
  guru:         { rashi: 7,  amsha: 2,  kala: 16, vikala: 0 },
  shukraKendra: { rashi: 7,  amsha: 20, kala: 9,  vikala: 0 },
  shani:        { rashi: 9,  amsha: 15, kala: 21, vikala: 0 },
};

export const TABLES = { shloka: KSEPAKA, bija: KSEPAKA_BIJA, modern1847: KSEPAKA_MODERN_1847 };

/** किसी भी सारणी से क्षेपक — table: 'shloka' (पृ.20) | 'bija' (पृ.21) | 'modern1847' (पृ.22) */
export function kshepakaFrom(table, planet) {
  const t = TABLES[table];
  if (!t) throw new Error(`अज्ञात सारणी: ${table}`);
  const k = t[planet];
  if (!k) throw new Error(`अज्ञात ग्रह: ${planet}`);
  return { ...k };
}

// ---------------------------------------------------------------------------
// महत्वपूर्ण सुधार (1925 खेमराज संस्करण से मिलान के बाद):
// ग्रहलाघव का मानक क्षेपक-कोष्ठक वही है जो यहाँ KSEPAKA_MODERN_1847 नाम से रखा था —
// 1925 खेमराज संस्करण (archive.org: grah-laghav-1925-khemraj-publications) के पृ.24 पर वही सारणी छपी है:
//   रवि ११।१९।४१।०, चन्द्र ११।१९।६।०, चन्द्रोच्च ५।१७।३३।०, राहु ०।२७।३८।०, मंगल १०।७।८।०,
//   बुधकेन्द्र ८।२९।३३।०, गुरु ७।२।१६।०, शुक्रकेन्द्र ७।२०।९।०, शनि ९।१५।२१।०
// यानी यह "नवीन गणित" नहीं, बल्कि ग्रन्थ का मानक पाठ है। इसलिए इसे KSEPAKA_KHEMRAJ नाम भी दिया गया है।
// पृ.20 वाली ०।१।४९।११ जैसी सारणी MLBD-संस्करण के सम्पादकीय भाग की है (श्लोक-सारणी)।
// कौन-सी डिफ़ॉल्ट हो — Director-निर्णय लागू है: kshepaka()/kshepakaDegrees() का डिफ़ॉल्ट 'khemraj' है
// (debug 2026-12: पहले stale comment में 'shloka' डिफ़ॉल्ट लिखा था)। madhyamaFromParts भी modern1847 (=khemraj) लेता है।
export const KSEPAKA_KHEMRAJ = KSEPAKA_MODERN_1847;
TABLES.khemraj = KSEPAKA_KHEMRAJ;

/** क्षेपक, दशमलव अंश में — किसी भी सारणी से */
export function kshepakaDeg(table, planet) {
  const k = kshepakaFrom(table, planet);
  return dmsToDegrees(k.rashi, k.amsha, k.kala, k.vikala);
}
