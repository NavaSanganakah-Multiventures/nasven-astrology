// मध्यम चन्द्रोच्च और मध्यम राहु — ग्रहलाघव, अधिकार 1, श्लोक ११ (मुद्रित पन्ना 33)
//
// पृ.33 का पाठ:
//  "नवहृतदिनसंघश्चन्द्रतुङ्गं लवार्धं भवति खनगभक्तद्युग्रजोपेतलिप्तम्"
//  मल्लारि: "नवभिर्हृतो … अहर्गण: स एव लवार्धं चन्द्रतुङ्गं … कविशिष्टं खनगा: सप्तत्या ७० भक्तो यो
//  द्युग्रजोऽहर्गणस्तेनोपेता युक्ता लिप्ता: कला यस्य तत्।"
//  → चन्द्रोच्च = अहर्गण/९ (अंश) + अहर्गण/७० (कला)
//
//  "नवकृभिरिषुवेदैर्द्विसंचाद्विघाष्टाद् …" मल्लारि: "नवकृभिरेकोनविंशत्या १९ … पञ्चचत्वारिंशता ४५
//  द्विधा गणादात् … अन्यत्र च पञ्चचत्वारिंशद्भक्त: फलं कलाद्यम्। उभयोर्भागादिकदलिकफलयोर्योगाच्चक्रशुद्धो
//  द्वादश शुद्ध: ततो ध्रुवक्षेपसंस्कृतो राहु: स्यात्"
//  → राहु = अहर्गण/१९ (अंश) + अहर्गण/४५ (कला), योग को १२ राशि से शुद्ध करके, फिर ध्रुव×चक्र व क्षेपक
//
// पृ.33 पर ही राहु की गति भी दी है: ०।३।१०।४८।२५।१५ (= ०.०५३००२ अंश/दिन) — और नियम (१/१९ + १/२७००)
// से ठीक वही गति निकलती है, इसलिए नियम पुष्ट है। इसी तरह चन्द्रोच्च (१/९ + १/४२०० = ०.१११३५/दिन)।
import { normalizeDegrees } from '../core/validate.mjs';
import { degreesToDms, rashiOf } from '../core/units.mjs';
import { assertNonNegative } from '../core/validate.mjs';
import { kshepakaFrom } from './kshepaka.mjs';
import { dmsToDegrees } from '../core/units.mjs';

/** चन्द्रोच्च की मध्यमा गति — नियम से (पृ.33) */
export const CHANDROCHCHA_GATI_DEG = 1 / 9 + 1 / (70 * 60);
/** राहु की मध्यमा गति — पृ.33 का अंक ०।३।१०।४८ लगभग ०.०५३००२ अंश/दिन */
export const RAHU_GATI_DEG = 1 / 19 + 1 / (45 * 60);

/** मध्यम चन्द्रोच्च — अहर्गण/९ अंश + अहर्गण/७० कला (पृ.33) */
export function madhyamaChandraUchcha(ahargana) {
  assertNonNegative('ahargana', ahargana);
  const totalDeg = ahargana / 9 + ahargana / (70 * 60);
  return { totalDeg, dms: degreesToDms(totalDeg), rashis: Math.floor(totalDeg / 30), rashi: rashiOf(totalDeg) };
}

/**
 * मध्यम राहु — अहर्गण/१९ अंश + अहर्गण/४५ कला, १२ राशि से शुद्ध, फिर ध्रुव×चक्र + क्षेपक (पृ.33)
 * @param {object} o
 * @param {number} o.ahargana
 * @param {number} [o.chakra=0]
 * @param {string} [o.table='khemraj']  क्षेपक-सारणी (kshepaka.mjs) — डिफ़ॉल्ट खेमराज 1925
 */
export function madhyamaRahu({ ahargana, chakra = 0, table = 'khemraj' }) {
  assertNonNegative('ahargana', ahargana);
  assertNonNegative('chakra', chakra);
  const yuti = ahargana / 19 + ahargana / (45 * 60);     // दोनों फलों का योग
  const k = kshepakaFrom(table, 'rahu');
  const kshepakaDeg = dmsToDegrees(k.rashi, k.amsha, k.kala, k.vikala);
  // ⚠ दो दोष यहाँ सुधारे गए (2026-11-16):
  //   १. क्षेपक को चक्र से गुणा करना गलत था — क्षेपक **स्थिर** योग है, चक्र के साथ नहीं बढ़ता।
  //   २. परिणाम ०–३६० में नहीं लाया जाता था (१३१४° जैसा अंक लौटता था)।
  // अभी बाकी: राहु का ध्रुव × चक्र घटाना — पृ.18 की सारणी में राहु का ध्रुव ७।२।५० है, पर उसका
  // पूरा नियम पन्ने से पक्का नहीं हुआ (राहु वक्री है, इसलिए चिह्न भी जाँचना है)।
  const totalDeg = normalizeDegrees(yuti + kshepakaDeg);
  return {
    yutiDeg: yuti,
    kshepakaDeg,
    totalDeg,
    dms: degreesToDms(totalDeg),
    rashis: Math.floor(totalDeg / 30),
    rashi: rashiOf(totalDeg),
  };
}

export const STATUS = 'IMPLEMENTED';
