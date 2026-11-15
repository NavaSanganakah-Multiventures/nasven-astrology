// ध्रुव × चक्र — ग्रहलाघव, मुद्रित (1925 खेमराज) पन्ना 28 के राहु-उदाहरण से
//
// पृ.28 का पाठ: "इसमें पूर्वोक्त रीतिसे राहु के ध्रुव ७।२।५०।० को चक्र ८ से गुणा करा तब ८।२३।४०।० हुए
// इसको घटाया … इसमें राहु के क्षेपकांक ०।२७।३८।० को जोड़ा"
//
// दो बातें इससे पक्की होती हैं:
//  1. **ध्रुव × चक्र ३६०° में घुमाया जाता है** — ७।२।५० × ८ = ५६ राशि २२ अंश ४० कला, जिसे १२ राशियों
//     में घटाकर ८।२३।४० लिखा गया है (यानी mod 360)।
//  2. **ध्रुव और क्षेपक दो अलग सारणियों से आते हैं** —
//     ध्रुव   = MLBD पृ.20 की श्लोक-सारणी (राहु ७।२।५०, चन्द्र ०।३।४६।११ …)
//     क्षेपक = 1925 खेमराज पृ.24 की मानक सारणी (राहु ०।२७।३८, चन्द्र ११।१९।६ …)
//     पहले मैं इन्हें एक ही सारणी के दो नाम समझ रहा था — यही उलझन का कारण था।
import { degreesToDms, dmsToDegrees, rashiOf } from '../core/units.mjs';
import { assertNonNegative } from '../core/validate.mjs';
import { kshepakaFrom } from './kshepaka.mjs';

/** किसी ग्रह का ध्रुव (श्लोक-सारणी, MLBD पृ.20) — ध्रुव × चक्र के लिए */
export function dhruva(planet) {
  return kshepakaFrom('shloka', planet);
}

/** ध्रुव × चक्र, ३६०° में घुमाकर — पृ.28 (राहु ७।२।५० × ८ → ८।२३।४०) */
export function dhruvaTimesChakra(planet, chakra) {
  assertNonNegative('chakra', chakra);
  const d = dhruva(planet);
  const deg = dmsToDegrees(d.rashi, d.amsha, d.kala, d.vikala) * chakra;
  const reduced = ((deg % 360) + 360) % 360;
  return { fullDeg: deg, reducedDeg: reduced, dms: degreesToDms(reduced), rashi: rashiOf(reduced) };
}

/** अहर्गणोत्पन्न राहु (पृ.28): अहर्गण/१९ अंश + अहर्गण/४५ कला, फिर १२ राशि से शुद्ध */
export function aharganajaRahu(ahargana) {
  assertNonNegative('ahargana', ahargana);
  const amsha = ahargana / 19;
  const kala = ahargana / (45 * 60);
  const sum = amsha + kala;
  // पृ.28: "इसको १२ राशियों में घटाया तब शेष रहे ९।१९।२३" → ३६०° में से घटाया जाता है
  const reduced = ((360 - (sum % 360)) % 360 + 360) % 360;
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
export function madhyamaFromParts({ aharganaBornDeg, planet, chakra, kshepakaDeg }) {
  assertNonNegative('aharganaBornDeg', aharganaBornDeg);
  const dc = dhruvaTimesChakra(planet, chakra);
  const ks = kshepakaDeg !== undefined
    ? kshepakaDeg
    : dmsToDegrees(...Object.values(kshepakaFrom('khemraj', planet)).slice(0, 4));
  const total = aharganaBornDeg - dc.reducedDeg + ks;
  const reduced = ((total % 360) + 360) % 360;
  return { totalDeg: total, reducedDeg: reduced, dms: degreesToDms(reduced), rashi: rashiOf(reduced),
           dhruvaChakraDeg: dc.reducedDeg, kshepakaDeg: ks };
}
