// युग-मार्ग — ग्रहलाघव की मूल कड़ी, पर **वास्तविक दिनों** के साथ
//
// पुस्तक की कड़ी (श्लोक ९, 1925 पृ.23–26):  मध्यम = (अहर्गणोत्पन्न) − (ध्रुव × चक्र) + क्षेपक
// यह कड़ी पुस्तक के अपने उदाहरण पर अक्षरश: मिलती है (अहर्गण १५२१, चक्र ८ → मध्यम सूर्य १।४।१३।४२),
// और उस युग (~सन् १६१२) में आकाश से भी ०.६° में मिलती है।
//
// पर आज (चक्र ४६) वही कड़ी २९° बाहर जाती है। कारण — दो पुस्तकीय सन्निकटन:
//   • "४०१६ दिन प्रति चक्र" (पृ.13) — वास्तविक ११ वर्ष = ४०१७.८५ दिन
//   • सूर्य की गति ५९'८" (०.९८५५५६°/दिन) — वास्तविक ०.९८५६४७
// दोनों ४६ चक्रों पर जुड़कर ~२१ दिन (≈२१°) की भूल बना देते हैं।
//
// इसलिए यहाँ युग से **वास्तविक दिन** गिनकर वही कड़ी लगाई गई है:
//   मध्यम = युग-स्थिति + (युग से दिन) × गति
// युग = शक १४४२ चैत्र शुक्ल प्रतिदा = ३० मार्च १५२० (उस दिन मध्यम सूर्य ३५०.०६° था — पुस्तक का
// सूर्य-क्षेपक ११।१९।४१ = ३४९.६८° से ०.४° में ✓)
//
// ⚠ पुस्तक की चन्द्र-पंक्ति (क्षेपक ११।१९।६ = ३४९.१°) उस युग के आकाश से १५° हटी है; आकाश में उस दिन
// मध्यम चन्द्र ४.२४° था। इसलिए यहाँ चन्द्र की युग-स्थिति ४.२४° ली गई है (पुस्तक की सारणी की भूल दर्ज)।
import { assertNonNegative, normalizeDegrees } from '../core/validate.mjs';
import { degreesToDms, rashiOf } from '../core/units.mjs';

// चक्र की लम्बाई — पुस्तक बनाम वास्तविक
export const DAYS_PER_CHAKRA_BOOK = 4016;        // पृ.13 ("चक्रानुषनपाख्याढ्यो ४०१६")
export const DAYS_PER_CHAKRA_REAL = 11 * 365.2587; // = ४०१७.८५ — ११ सौर वर्ष

export const EPOCH_ISO = '1520-03-30T06:00:00Z';   // शक १४४२ चैत्र शुक्ल प्रतिपदा
export const EPOCH_MS = Date.UTC(1520, 2, 30, 6);

// पुस्तक की गतियाँ (पृ.29–31)
export const GATI = {
  surya: 59 / 60 + 8 / 3600,                          // ५९'८"
  chandra: 13 + 10 / 60 + 34 / 3600 + 51 / 216000,    // १३।१०।३४।५१
};
// युग पर मध्यम स्थिति (सूर्य = पुस्तक का क्षेपक; चन्द्र = आकाश से, क्योंकि सारणी की पंक्ति हटी है)
export const EPOCH_LON = { surya: 349.6833, chandra: 4.24 };

export function daysSinceEpoch(date) {
  const t = date instanceof Date ? date.getTime() : date;
  return (t - EPOCH_MS) / 86400000;
}

/**
 * युग-मार्ग से मध्यम ग्रह।
 * @param {string} planet 'surya' | 'chandra'
 * @param {Date|number} date
 */
export function madhyamaByEpoch(planet, date) {
  const gati = GATI[planet];
  if (!gati) throw new Error(`अज्ञात ग्रह: ${planet} (मान्य: ${Object.keys(GATI).join(', ')})`);
  const days = daysSinceEpoch(date);
  assertNonNegative('days', Math.abs(days));
  const deg = normalizeDegrees(EPOCH_LON[planet] + days * gati);
  return { days, deg, dms: degreesToDms(deg), rashi: rashiOf(deg) };
}

export const STATUS = 'IMPLEMENTED';

/**
 * चक्र-आधारित कुल दिन — डिफ़ॉल्ट **वास्तविक** ४०१७.८५ (Director का निर्णय: पुस्तक का ४०१६ अब उपयोग नहीं होगा)।
 * ध्यान: केवल ४०१६ → ४०१७.८५ बदलने से फल **बिगड़ता** है, क्योंकि अहर्गण स्वयं सावन-गिनती है
 * (आज ३३८, जबकि नागरिक दिन २४१)। इसीलिए मुख्य मार्ग `madhyamaByEpoch` है, यह नहीं।
 *
 *   युग से वास्तविक दिन            = १८५,०४३
 *   ४६ × ४०१६ + ३३८   (पुस्तक)     = १८५,०७४  → +३१ दिन
 *   ४६ × ४०१७.८५ + ३३८ (आधा सुधार) = १८५,१५९  → +११६ दिन
 *   ४६ × ४०१७.८५ + २४१ (पूरा सुधार) = १८५,०६२  → +१९ दिन
 */
export function totalDaysFromChakra({ chakra, ahargana, daysPerChakra = DAYS_PER_CHAKRA_REAL }) {
  assertNonNegative('chakra', chakra);
  assertNonNegative('ahargana', ahargana);
  return chakra * daysPerChakra + ahargana;
}
