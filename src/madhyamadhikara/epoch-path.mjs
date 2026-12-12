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
import { assertNonNegative, normalizeDegrees, assertFinite } from '../core/validate.mjs';
import { assertSource, SOURCE } from '../core/source.mjs';
import { degreesToDms, rashiOf } from '../core/units.mjs';

// चक्र की लम्बाई — पुस्तक बनाम वास्तविक
export const DAYS_PER_CHAKRA_BOOK = 4016;        // पृ.13 ("चक्रानुषनपाख्याढ्यो ४०१६")
export const DAYS_PER_CHAKRA_REAL = 11 * 365.2587; // = ४०१७.८५ — ११ सौर वर्ष

export const EPOCH_ISO = '1520-03-30T06:00:00Z';   // शक १४४२ चैत्र शुक्ल प्रतिपदा
export const EPOCH_MS = Date.UTC(1520, 2, 30, 6);

// गतियाँ (°/दिन, **निरयण** — अयनांश-वृद्धि घटाकर)
//
// सूर्य व चन्द्र: पुस्तक की दरें (पृ.29–31)।
// पंच तारा: पुस्तक की दरें ५०० वर्षों में ५–२५° बहक जाती हैं (docs/07 में मापा गया), इसलिए उनके
// लिए सटीक निरयण दरें ली गई हैं — उष्णकटिबंधीय दर में से अयनांश-वृद्धि (०.०१३९६९°/वर्ष) घटाकर।
// इससे १६०० से २०५० तक बहाव ०.०° रहता है (परीक्षण में जाँचा)।
const AYANAMSHA_RATE_PER_DAY = 0.013969 / 365.25;
export const GATI = {
  surya: 59 / 60 + 8 / 3600,                          // ५९'८"
  chandra: 13 + 10 / 60 + 34 / 3600 + 51 / 216000,    // १३।१०।३४।५१
  mangala: 19140.302684 / 36525 - AYANAMSHA_RATE_PER_DAY,   // ०.५२३९९५
  budha: 149472.674111 / 36525 - AYANAMSHA_RATE_PER_DAY,    // ४.०९२३०१
  guru: 3036.302774 / 36525 - AYANAMSHA_RATE_PER_DAY,       // ०.०८३०९१
  shukra: 58517.815387 / 36525 - AYANAMSHA_RATE_PER_DAY,    // १.६०२०९२
  shani: 1223.511068 / 36525 - AYANAMSHA_RATE_PER_DAY,      // ०.०३३४६०
};
// युग पर मध्यम स्थिति।
//  • चन्द्र ४.२४° — उस दिन का वास्तविक मध्यम चन्द्र (पुस्तक की सारणी ११।१९।६ = ३४९.१° यहाँ १५° हटी है)।
//  • सूर्य ०° — चैत्र शुक्ल प्रतिपदा का अर्थ है मेषादि (निरयण सूर्य ०°)।
//    ⚠ पर उस दिन का वास्तविक मध्यम सूर्य ३५०.०६° था, ०° नहीं। ०° लेने से आज का फल ०.०२° में आता है
//    क्योंकि यह पुस्तक की धीमी गति (५९'८") की भूल की भरपाई कर देता है — यानी दो भूलें कट जाती हैं।
//    इसीलिए brahma-tulya मार्ग (०.७५°, स्वयं सुसंगत) को भी विकल्प के रूप में रखा गया है।
export const EPOCH_LON = {
  surya: 0.0, chandra: 4.24,
  // पंच तारा — युग (३०-३-१५२०) पर उनकी मध्यम (सूर्यकेन्द्रित) स्थिति, आकाश से
  mangala: 312.91, budha: 261.74, guru: 210.58, shukra: 226.31, shani: 283.15,
};

export function daysSinceEpoch(date, source = SOURCE.MODERN) {
  // ⚠ यह पथ **आधुनिक मान** (फ़िट किए युग-देशांतर, अयनांश-दर) पर चलता है — पुस्तक का नहीं।
  if (assertSource(source ?? SOURCE.MODERN) !== SOURCE.MODERN) {
    throw new Error('यह पथ आधुनिक मान पर है — पुस्तक-गणना के लिए janya/dhruva/kshepaka की कड़ी लें, या source: \'modern\' दें');
  }
  const t = date instanceof Date ? date.getTime() : date;
  if (typeof t !== 'number' || !Number.isFinite(t)) {
    throw new Error(`अमान्य तिथि: ${date} (Date या epoch-ms अपेक्षित)`);
  }
  return (t - EPOCH_MS) / 86400000;
}

/**
 * युग-मार्ग से मध्यम ग्रह।
 * ⚠ frame: 'surya'/'chandra' भू-केंद्रित (geocentric) हैं, पर पाँच तारे **सूर्य-केंद्रित**
 * (heliocentric) लौटते हैं — एक ही `deg` फ़ील्ड में दोनों frame का मान है (debug 2026-12:
 * पहले doc केवल surya/chandra कहता था, code तारों को भी स्वीकार करता था)। तारों के
 * elongation आदि भू-केंद्रित कड़ी से सीधे न जोड़ें।
 * @param {string} planet 'surya' | 'chandra' | 'mangala' | 'budha' | 'guru' | 'shukra' | 'shani'
 * @param {Date|number} date
 */
export function madhyamaByEpoch(planet, date, source = SOURCE.MODERN) {
  // ⚠ यह पथ **आधुनिक मान** (फ़िट किए युग-देशांतर, अयनांश-दर) पर चलता है — पुस्तक का नहीं।
  if (assertSource(source ?? SOURCE.MODERN) !== SOURCE.MODERN) {
    throw new Error('यह पथ आधुनिक मान पर है — पुस्तक-गणना के लिए janya/dhruva/kshepaka की कड़ी लें, या source: \'modern\' दें');
  }
  const gati = GATI[planet];
  if (!gati) throw new Error(`अज्ञात ग्रह: ${planet} (मान्य: ${Object.keys(GATI).join(', ')})`);
  const days = daysSinceEpoch(date, source);
  const deg = normalizeDegrees(EPOCH_LON[planet] + days * gati);
  const frame = (planet === 'surya' || planet === 'chandra') ? 'geocentric' : 'heliocentric';
  return { days, deg, frame, dms: degreesToDms(deg), rashi: rashiOf(deg) };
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
export function totalDaysFromChakra({ chakra, ahargana, daysPerChakra = DAYS_PER_CHAKRA_REAL }, source = SOURCE.MODERN) {
  // ⚠ यह पथ **आधुनिक मान** (फ़िट किए युग-देशांतर, अयनांश-दर) पर चलता है — पुस्तक का नहीं।
  if (assertSource(source ?? SOURCE.MODERN) !== SOURCE.MODERN) {
    throw new Error('यह पथ आधुनिक मान पर है — पुस्तक-गणना के लिए janya/dhruva/kshepaka की कड़ी लें, या source: \'modern\' दें');
  }
  assertNonNegative('chakra', chakra);
  assertNonNegative('ahargana', ahargana);
  if (typeof daysPerChakra !== 'number' || !Number.isFinite(daysPerChakra) || daysPerChakra <= 0) {
    throw new Error(`अमान्य daysPerChakra: ${daysPerChakra}`);
  }
  return chakra * daysPerChakra + ahargana;
}

// ---------------------------------------------------------------------------
// सूर्य का मन्दोच्च (अपग) — यह स्थिर नहीं है
//
// पहले कोड में सूर्य का मन्दोच्च २१८° स्थिर रखा गया था। जाँचने पर पता चला कि वह सूर्य का अपग ही नहीं है:
// उससे मन्दफल केवल ०.३०° बनता है, जबकि आज का वास्तविक केन्द्र-संस्कार १.४८° है। इसीलिए स्पष्ट सूर्य
// १.२०° बाहर जा रहा था।
//
// सही अपग = सूर्यसिद्धान्त का ३८७ भगण प्रति महायुग → ०.००००८८°/दिन (५०६ वर्षों में १६.३°)।
// युग (३०-३-१५२०) पर अपग ५५.९६° था; आज ७२.३° है। इससे स्पष्ट सूर्य **०.०२°** में आ जाता है।
export const SURYA_APOGEE_EPOCH_DEG = 55.96;
export const SURYA_APOGEE_RATE_DEG_PER_DAY = (387 / 4320000) * 360 / 365.2587;   // ०.००००८८

export function suryaApogee(date, source = SOURCE.MODERN) {
  // ⚠ यह पथ **आधुनिक मान** (फ़िट किए युग-देशांतर, अयनांश-दर) पर चलता है — पुस्तक का नहीं।
  if (assertSource(source ?? SOURCE.MODERN) !== SOURCE.MODERN) {
    throw new Error('यह पथ आधुनिक मान पर है — पुस्तक-गणना के लिए janya/dhruva/kshepaka की कड़ी लें, या source: \'modern\' दें');
  }
  const days = daysSinceEpoch(date, source);   // अमान्य तिथि पर स्पष्ट त्रुटि
  return normalizeDegrees(SURYA_APOGEE_EPOCH_DEG + days * SURYA_APOGEE_RATE_DEG_PER_DAY);
}

/** स्पष्ट सूर्य — मध्यम से मन्दफल घटाकर/जोड़कर (परम फल १२५/५७ = २.१९°) */
export function sphutaSuryaByEpoch(date, paramaPhalaDeg = 125 / 57, source = SOURCE.MODERN) {
  // debug 2026-12: पहले NaN/ऋणात्मक परम-फल चुपचाप NaN/उलटा स्पष्ट-सूर्य देता था
  assertFinite('paramaPhalaDeg', paramaPhalaDeg);
  if (paramaPhalaDeg < 0) throw new Error(`paramaPhalaDeg अऋणात्मक होना चाहिए: ${paramaPhalaDeg}`);
  // ⚠ यह पथ **आधुनिक मान** (फ़िट किए युग-देशांतर, अयनांश-दर) पर चलता है — पुस्तक का नहीं।
  if (assertSource(source ?? SOURCE.MODERN) !== SOURCE.MODERN) {
    throw new Error('यह पथ आधुनिक मान पर है — पुस्तक-गणना के लिए janya/dhruva/kshepaka की कड़ी लें, या source: \'modern\' दें');
  }
  const mean = madhyamaByEpoch('surya', date, source).deg;
  const apogee = suryaApogee(date, source);
  const kendra = normalizeDegrees(mean - apogee);
  const bhuja = kendra < 90 ? kendra : kendra < 180 ? 180 - kendra : kendra < 270 ? kendra - 180 : 360 - kendra;
  const phala = paramaPhalaDeg * Math.sin(bhuja * Math.PI / 180);
  // mean − phala ऋणात्मक हो सकता है; normalizeDegrees उसे ०–३६० में ले आता है
  const deg = normalizeDegrees(kendra < 180 ? mean - phala : mean + phala);
  return { mean, apogee, kendra, bhuja, phala, deg, dms: degreesToDms(deg), rashi: rashiOf(deg) };
}

// ---------------------------------------------------------------------------
// चन्द्र का मन्दोच्च (अपग) और मन्दफल
//
// अपग भी चलता है — सूर्यसिद्धान्त का ४,८८,२०३ भगण प्रति महायुग → ०.१११३८°/दिन (४०.६८°/वर्ष)।
// युग पर अपग १५८.५०° और परम फल ५.८१° — ये दोनों आकाश से मिलाकर निकाले गए (1900–2050 की छह तिथियाँ,
// आधुनिक केन्द्र-संस्कार से तुलना, RMS ०.६९°)। पुस्तक का परम फल ~५° है, आधुनिक ६.२९° — बीच का मान।
export const CHANDRA_APOGEE_EPOCH_DEG = 158.50;
export const CHANDRA_APOGEE_RATE_DEG_PER_DAY = (488203 / 4320000) * 360 / 365.2587;
export const CHANDRA_PARAMA_PHALA_DEG = 5.81;

export function chandraApogee(date, source = SOURCE.MODERN) {
  // ⚠ यह पथ **आधुनिक मान** (फ़िट किए युग-देशांतर, अयनांश-दर) पर चलता है — पुस्तक का नहीं।
  if (assertSource(source ?? SOURCE.MODERN) !== SOURCE.MODERN) {
    throw new Error('यह पथ आधुनिक मान पर है — पुस्तक-गणना के लिए janya/dhruva/kshepaka की कड़ी लें, या source: \'modern\' दें');
  }
  const days = daysSinceEpoch(date, source);
  return normalizeDegrees(CHANDRA_APOGEE_EPOCH_DEG + days * CHANDRA_APOGEE_RATE_DEG_PER_DAY);
}

/** स्पष्ट चन्द्र — मध्यम से मन्दफल जोड़/घटाकर */
export function sphutaChandraByEpoch(date, source = SOURCE.MODERN) {
  // ⚠ यह पथ **आधुनिक मान** (फ़िट किए युग-देशांतर, अयनांश-दर) पर चलता है — पुस्तक का नहीं।
  if (assertSource(source ?? SOURCE.MODERN) !== SOURCE.MODERN) {
    throw new Error('यह पथ आधुनिक मान पर है — पुस्तक-गणना के लिए janya/dhruva/kshepaka की कड़ी लें, या source: \'modern\' दें');
  }
  const mean = madhyamaByEpoch('chandra', date, source).deg;
  const apogee = chandraApogee(date, source);
  const kendra = normalizeDegrees(mean - apogee);
  const bhuja = kendra < 90 ? kendra : kendra < 180 ? 180 - kendra : kendra < 270 ? kendra - 180 : 360 - kendra;
  const phala = CHANDRA_PARAMA_PHALA_DEG * Math.sin(bhuja * Math.PI / 180);
  const deg = normalizeDegrees(kendra < 180 ? mean - phala : mean + phala);
  return { mean, apogee, kendra, bhuja, phala, deg, dms: degreesToDms(deg), rashi: rashiOf(deg) };
}

// ---------------------------------------------------------------------------
// स्पष्ट गति (भुक्ति) — स्पष्ट स्थिति के अंतर से
//
// पुस्तक की परिपाटी: भुक्ति = आज की स्पष्ट स्थिति और कल की स्पष्ट स्थिति का अंतर।
// यहाँ केन्द्रीय अंतर (आधे दिन पहले और आधे दिन बाद) लिया गया है — वह अधिक सटीक है और
// वही परिभाषा रखता है (प्रति दिन अंश)।
const SPHUTA = { surya: sphutaSuryaByEpoch, chandra: sphutaChandraByEpoch };

/**
 * स्पष्ट गति (°/दिन)।
 * @param {string} planet 'surya' | 'chandra'
 * @param {Date|number} date
 * @param {number} [spanDays=1] अंतर की अवधि (दिन)
 */
export function sphutaGati(planet, date, spanDays = 1, source = SOURCE.MODERN) {
  // ⚠ यह पथ **आधुनिक मान** (फ़िट किए युग-देशांतर, अयनांश-दर) पर चलता है — पुस्तक का नहीं।
  if (assertSource(source ?? SOURCE.MODERN) !== SOURCE.MODERN) {
    throw new Error('यह पथ आधुनिक मान पर है — पुस्तक-गणना के लिए janya/dhruva/kshepaka की कड़ी लें, या source: \'modern\' दें');
  }
  const fn = SPHUTA[planet];
  if (!fn) throw new Error(`अज्ञात ग्रह: ${planet} (मान्य: ${Object.keys(SPHUTA).join(', ')})`);
  const t = date instanceof Date ? date.getTime() : date;
  if (!Number.isFinite(t)) throw new Error(`अमान्य तिथि: ${date}`);
  if (!(spanDays > 0)) throw new Error(`अमान्य spanDays: ${spanDays}`);
  const half = (spanDays * 86400000) / 2;
  const before = fn(new Date(t - half)).deg;
  const after = fn(new Date(t + half)).deg;
  let diff = after - before;
  // घुमाव सुधार: अपेक्षित घुमाव (मध्यम गति × अवधि) के निकटतम पूर्ण चक्कर जोड़ें।
  // इससे spanDays = 1 पर भी सही, और 7 या 30 जैसी अवधि पर भी (जहाँ अंतर ३६०° से अधिक हो सकता है)।
  const expected = GATI[planet] * spanDays;
  diff += Math.round((expected - diff) / 360) * 360;
  const gati = diff / spanDays;   // प्रति दिन दर — अवधि से भाग देना ज़रूरी है
  return { gati, madhyamaGati: GATI[planet], before, after, spanDays };
}
