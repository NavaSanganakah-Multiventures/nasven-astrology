// ध्रुव × चक्र — ग्रहलाघव, मुद्रित (1925 खेमराज) पन्ना 28 के राहु-उदाहरण से
//
// पृ.28 का पाठ: "इसमें पूर्वोक्त रीतिसे राहु के ध्रुव ७।२।५०।० को चक्र ८ से गुणा करा तब ८।२३।४०।० हुए
// इसको घटाया … इसमें राहु के क्षेपकांक ०।२७।३८।० को जोड़ा"
//
// दो बातें इससे पक्की होती हैं:
//  1. **ध्रुव × चक्र ३६०° में घुमाया जाता है** — ७।२।५० × ८ = ५६ राशि २२ अंश ४० कला, जिसे १२ राशियों
//     में घटाकर **८।२२।४०** होता है।
//     ध्यान: पुस्तक वहाँ **८।२३।४०** छापती है, जो गणित से १ अंश बढ़ा है (यह छपाई/उधार की भूल है,
//     tests/dhruva.test.mjs में todo के रूप में दर्ज)। कोड गणित से चलता है, छपी भूल से नहीं।
//  2. **ध्रुव और क्षेपक दो अलग सारणियों से आते हैं** —
//     ध्रुव   = MLBD पृ.20 की श्लोक-सारणी (राहु ७।२।५०, चन्द्र ०।३।४६।११ …)
//     क्षेपक = 1925 खेमराज पृ.24 की मानक सारणी (राहु ०।२७।३८, चन्द्र ११।१९।६ …)
//     पहले मैं इन्हें एक ही सारणी के दो नाम समझ रहा था — यही उलझन का कारण था।
import { degreesToDms, dmsToDegrees, rashiOf } from '../core/units.mjs';
import { assertNonNegative, normalizeDegrees, assertFinite } from '../core/validate.mjs';
import { kshepakaFrom } from './kshepaka.mjs';
import { assertSource } from '../core/source.mjs';
import { SHAKA_EPOCH } from '../core/ahargana-shaka.mjs';

/**
 * किसी ग्रह का ध्रुव (श्लोक-सारणी, MLBD पृ.20) — ध्रुव × चक्र के लिए।
 * मान्य `planet`: 'surya' | 'chandra' | 'chandraUchcha' | 'rahu' | 'mangala' |
 *                 'budhaKendra' | 'guru' | 'shukraKendra' | 'shani'
 * अज्ञात ग्रह पर `kshepakaFrom` स्पष्ट त्रुटि देता है।
 */
export function dhruva(planet) {
  if (typeof planet !== 'string' || planet.length === 0) {
    throw new Error(`ग्रह का नाम आवश्यक है (मिला: ${planet})`);
  }
  return kshepakaFrom('shloka', planet);
}

/**
 * ध्रुव × चक्र, ३६०° में घुमाकर — पृ.28 का राहु-उदाहरण।
 * राहु ७।२।५० × ८ = ५६।२२।४० → **८।२२।४०** (पुस्तक ८।२३।४० छापती है — १ अंश की छपाई-भूल)।
 */
export function dhruvaTimesChakra(planet, chakra) {
  assertNonNegative('chakra', chakra);
  const d = dhruva(planet);
  const deg = dmsToDegrees(d.rashi, d.amsha, d.kala, d.vikala) * chakra;
  const reduced = normalizeDegrees(deg);
  return { fullDeg: deg, reducedDeg: reduced, dms: degreesToDms(reduced), rashi: rashiOf(reduced) };
}

/** अहर्गणोत्पन्न राहु (पृ.28): अहर्गण/१९ अंश + अहर्गण/४५ कला, फिर १२ राशि से शुद्ध */
export function aharganajaRahu(ahargana) {
  assertNonNegative('ahargana', ahargana);
  const amshaDeg = ahargana / 19;              // अंश-भाग
  const kalaDeg = ahargana / (45 * 60);        // कला-भाग, अंशों में
  const sum = amshaDeg + kalaDeg;
  // पृ.28: "इसको १२ राशियों में घटाया" → ३६०° में से घटाया जाता है
  const reduced = normalizeDegrees(-sum);
  return { sumDeg: sum, reducedDeg: reduced, dms: degreesToDms(reduced), rashi: rashiOf(reduced) };
}

export const STATUS = 'IMPLEMENTED';

/**
 * मध्यम ग्रह की पूरी कड़ी — पृ.28 के चन्द्रोच्च उदाहरण से:
 *   मध्यम = (अहर्गणोत्पन्न) − (ध्रुव × चक्र, ३६०° में) + (क्षेपक)
 *
 * Director की पुष्टि: **ध्रुव और क्षेपक दोनों अलग हैं और दोनों लगाने हैं।**
 *   ध्रुव   = श्लोक-सारणी (MLBD पृ.20)   — पृ.28: "राहु के ध्रुव ७।२।५०"
 *   क्षेपक = खेमराज 1925 पृ.24 की सारणी — पृ.28: "राहु के क्षेपकांक ०।२७।३८"
 *
 * @param {object} o
 * @param {number} o.aharganaBornDeg  अहर्गणोत्पन्न ग्रह (अंश)
 * @param {string} o.planet           ध्रुव के लिए ग्रह-कुंजी (kshepaka.mjs)
 * @param {number} o.chakra           चक्र
 * @param {number} [o.kshepakaDeg]    क्षेपक अंशों में (न दे तो खेमराज सारणी से उसी ग्रह का)
 */
export function madhyamaFromParts({ aharganaBornDeg, planet, chakra, kshepakaDeg, source }) {
  assertNonNegative('aharganaBornDeg', aharganaBornDeg);
  const src = assertSource(source);
  if (kshepakaDeg !== undefined) assertFinite('kshepakaDeg', kshepakaDeg); // debug 2026-12: पहले NaN चुपचाप फैलता था
  // debug 2026-12: बुध/शुक्र पर Director-पुष्ट संस्कार ((ध्रुव+संस्कार)×चक्र) production-chain में भी लगे —
  // पहले यह फ़ंक्शन plain ध्रुव लेता था और sanskarita-रूप केवल test में रह गया था (शुक्र पर 1.53° अंतर, चक्र 46)।
  const dc = DHRUVA_SANSKARA[planet]
    ? dhruvaSanskaritaTimesChakra(planet, chakra)
    : dhruvaTimesChakra(planet, chakra);
  // **Director से पुष्ट (2026-11-16):** क्षेपक वही है जो 'modern1847' नाम से है —
  //   मङ्गल १०।७।८, बुध ८।२९।३३, गुरु ७।२।१६, शुक्र ७।२०।९, शनि ९।१५।२१
  // और 'shloka' (MLBD पृ.20) वाली सारणी वास्तव में **ध्रुव** है, क्षेपक नहीं — इसीलिए वह ध्रुव के
  // बराबर निकलती थी (यह दोष पकड़ा गया था)। इसलिए क्षेपक के लिए वह कभी न लें।
  const table = 'modern1847';   // दोनों source पर वही — यही ग्रन्थ की सारणी है
  const ks = kshepakaDeg !== undefined
    ? kshepakaDeg
    : dmsToDegrees(...Object.values(kshepakaFrom(table, planet)).slice(0, 4));
  const total = aharganaBornDeg - dc.reducedDeg + ks;
  const reduced = ((total % 360) + 360) % 360;
  return { totalDeg: total, reducedDeg: reduced, dms: degreesToDms(reduced), rashi: rashiOf(reduced),
           dhruvaChakraDeg: dc.reducedDeg, kshepakaDeg: ks, source: src, kshepakaTable: kshepakaDeg !== undefined ? 'बाहर से दिया (सारणी नहीं)' : table };
}

// ---------------------------------------------------------------------------
// बुध व शुक्र के ध्रुव पर **संस्कार** — Director से पुष्ट (2026-11-16)
//
// Director: "बुध व शुक्र सूर्य और पृथ्वी के मध्य होते हैं, इसलिए इनका सीधा केन्द्र दिया हुआ है…
//   बुध क्षेत्र-ध्रुव ०४।०३।२७ में **+०।४ कला-विकला** का संस्कार किया गया है,
//   शुक्र क्षेत्र-ध्रुव ०१।१४।०२ में **−२।० कला-विकला** का संस्कार किया गया है।"
//
// और क्रम (Director की पुष्टि): संस्कार **पहले** — यानी दिए हुए ध्रुव में ही जुड़ता है, चक्र से गुणा
// करने से **पहले**। इसलिए:  (ध्रुव + संस्कार) × चक्र
// ---------------------------------------------------------------------------
export const DHRUVA_SANSKARA = {
  budhaKendra:  { kala: 0,  vikala: 4 },    // +० कला ४ विकला
  shukraKendra: { kala: -2, vikala: 0 },    // −२ कला ० विकला
};

/**
 * संस्कार सहित ध्रुव — बुध व शुक्र पर लागू, बाकी पर जैसा है वैसा।
 * @param {string} planet
 */
export function dhruvaSanskarita(planet) {
  const base = dhruva(planet);
  const sk = DHRUVA_SANSKARA[planet];
  if (!sk) return { ...base, sanskara: null };
  const deg = dmsToDegrees(base.rashi, base.amsha, base.kala, base.vikala)
            + sk.kala / 60 + sk.vikala / 3600;
  const d = degreesToDms(deg);
  return { rashi: d.rashi, amsha: d.amsha, kala: d.kala, vikala: d.vikala, sanskara: sk };
}

/**
 * संस्कार सहित ध्रुव × चक्र — संस्कार **पहले**, गुणा बाद में (Director की पुष्टि)।
 */
export function dhruvaSanskaritaTimesChakra(planet, chakra) {
  const d = dhruvaSanskarita(planet);
  const deg = dmsToDegrees(d.rashi, d.amsha, d.kala, d.vikala) * chakra;
  return { dhruva: d, productDeg: deg, reducedDeg: normalizeDegrees(deg) };
}

// ---------------------------------------------------------------------------
// चक्र — अहर्गण से निकलता है (Director का संकेत)
//
// "चक्र हमेशा स्थिर नहीं होते, वे अहर्गण से निकलते हैं — वही चक्र जिसे ११ से भाग देते हैं;
//  ११ वर्ष का एक चक्र बनता है; यह गणना को आसान करने वाला है, इसलिए इसे करण-ग्रंथ कहते हैं।"
//
// यानी: चक्र = floor(अहर्गण ÷ (११ वर्ष के दिन)) = floor(अहर्गण ÷ ४०१७.८५)
// ---------------------------------------------------------------------------
export const DAYS_PER_CHAKRA = 11 * 365.2585;   // ≈ ४०१७.८५ दिन
// SHAKA_EPOCH अब यहाँ दोबारा परिभाषित नहीं — एक ही स्रोत: core/ahargana-shaka.mjs
export { SHAKA_EPOCH };

/**
 * चक्र — **वर्तमान शक से**: (शक − १४४२) ÷ ११, और भागफल **ऊपर की ओर** (ceil)।
 *
 * Director: "चक्र वह है जो हम वर्तमान शक में से १४४२ घटाकर, शेष में ११ का भाग देते हैं;
 * जो भागफल हो वही चक्र है। … यह १४४२वें शक के ग्रह हैं — क्षेपक उस समय का मध्यम ग्रह है, और ध्रुवांक
 * ११ वर्षों में बचे मध्यम ग्रह को पूरा करने के लिए है, इसलिए घटाना होता है।"
 *
 * पुस्तक के गुरु-उदाहरण से पुष्ट: शक १५२१ → (१५२१−१४४२)=७९ → ७९÷११=७.१८ → **ceil = ८** ✓
 * (नीचे की ओर ७ आता, जो उदाहरण के चक्र ८ से मेल नहीं खाता।)
 */
/**
 * चक्र — (शक − १४४२) ÷ ११, भागफल **ऊपर की ओर** (ceil)।
 *
 * ⚠ ध्यान: `core/ahargana-shaka.mjs` का `chakraFromShaka(book, shaka)` **floor** लेता है (पृ.5 का
 * अहर्गण-उदाहरण: शक १५३४ → ९२÷११ = ८.३६ → ८)। यहाँ **ceil** चाहिए, क्योंकि पृ.15 का गुरु-उदाहरण
 * शक १५२१ → ७९÷११ = ७.१८ → **८** देता है। दोनों अपने-अपने उदाहरण से पुष्ट हैं, इसलिए दोनों रखे गए हैं —
 * शक १९४८ पर (५०६÷११ = ४६ पूरा) दोनों एक ही उत्तर देते हैं।
 */
export function chakraFromShaka(shaka) {
  if (typeof shaka !== 'number' || !Number.isFinite(shaka)) {
    throw new Error(`अमान्य शक वर्ष: ${shaka}`);
  }
  if (shaka < SHAKA_EPOCH) {
    throw new Error(`शक ${shaka} युग (${SHAKA_EPOCH}) से पहले है — चक्र ऋणात्मक होगा`);
  }
  return Math.ceil((shaka - SHAKA_EPOCH) / 11);
}

/**
 * अहर्गण से चक्र — पूरे ११-वर्षीय चक्रों की संख्या।
 * @param {number} ahargana
 */
export function chakraFromAhargana(totalDaysSinceEpoch) {
  // ⚠ debug 2026-12: यहाँ argument **युग (शक १४४२) से कुल दिन** है — repo का सामान्य
  // "ahargana" (चक्र के भीतर book-सावन-गिनती, जैसे 1521) नहीं। book-अहर्गण डालने पर चक्र 0 आकर
  // ध्रुव-पद चुपचाप शून्य हो जाता था। चक्र शक-वर्ष से चाहिए तो chakraFromShaka(shaka) लें।
  if (typeof totalDaysSinceEpoch !== 'number' || !Number.isFinite(totalDaysSinceEpoch) || totalDaysSinceEpoch < 0) {
    throw new Error(`अमान्य कुल दिन (युग से): ${totalDaysSinceEpoch}`);
  }
  return Math.floor(totalDaysSinceEpoch / DAYS_PER_CHAKRA);
}
