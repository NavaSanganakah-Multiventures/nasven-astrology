// मध्यम ग्रह — ग्रहलाघव, अधिकार 1, श्लोक ९ (पृ.22) व उपपत्ति (पृ.24–25)
//
// श्लोक ९ (पृ.22): "दिनगणभवखेटश्चक्रनिघ्नध्रुवोनो दिवसकृदुदये स्वक्षेपयुड् मध्यमः स्यात्"
// उपपत्ति (पृ.24–25) का सार:
//   "दिनगण भवग्रह + (१२ × च − ध्रु × च) + क्षेपक ... १२ × च का प्रयोजनाभाव होने से
//    दिनगण भवग्रह + ध्रु × च + क्षेप = अभीष्ट दिन में मध्यम ग्रह"
//   और (पृ.24): "इस अहर्गणोपन्न ग्रह में, चक्र गुणित अपने ध्रुव से प्राप्त राश्यादिक फल को घटाना चाहिए ...
//    सृष्टि के आरम्भ दिन रविवार से १४४२ शकाब्दारम्भ के सूर्योदय के समय पूर्व में जो क्षेपक पड़ आए हैं
//    उस उस ग्रह को राश्यादिक संख्या उक्त ग्रह में जोड़ देने से यह मध्यम ग्रह ... सिद्ध हो जाता है।"
//
// अर्थ: मध्यम = (अहर्गण × दैनिक गति) + (ध्रुव × चक्र) + क्षेपक — यह रेखादेशीय (उज्जयिनी) सूर्योदय का मध्यम है।
// स्थिति: PARTIAL — ढाँचा तैयार, पर ग्रहों की दैनिक गति (भुक्ति) के अंक पृ.25–27 से अभी नहीं निकाले गए,
// इसलिए पुस्तक के किसी उदाहरण से पूरा मिलान नहीं हुआ। गति आने पर IMPLEMENTED होगा।
import { kshepakaFrom } from './kshepaka.mjs';
import { dmsToDegrees, degreesToDms, rashiOf } from '../core/units.mjs';
import { assertNonNegative } from '../core/validate.mjs';

/**
 * मध्यम ग्रह (रेखादेशीय सूर्योदय कालिक)।
 * @param {object} o
 * @param {number} o.ahargana   अहर्गण
 * @param {number} o.gati       दैनिक गति, दशमलव अंश में (भुक्ति) — पृ.25–27 से लेनी है
 * @param {string} o.planet     'surya' | 'chandra' | ... (kshepaka.mjs की कुंजियाँ)
 * @param {number} [o.chakra]   चक्र (ध्रुव × चक्र के लिए); न दे तो 0
 * @param {string} [o.table]    क्षेपक-सारणी: 'shloka' (पृ.20) | 'bija' (पृ.21) | 'modern1847' (पृ.22)
 */
export function madhyamaGraha({ ahargana, gati, planet, chakra = 0, table = 'khemraj' }) {
  if (gati === undefined) throw new Error('gati (दैनिक गति) देना आवश्यक है — पृ.25–27 से');
  assertNonNegative('ahargana', ahargana);
  assertNonNegative('gati', gati);
  assertNonNegative('chakra', chakra);
  const k = kshepakaFrom(table, planet);
  const dhruvaDeg = dmsToDegrees(k.rashi, k.amsha, k.kala, k.vikala);
  const total = ahargana * gati + dhruvaDeg * chakra + dhruvaDeg;
  // rashis = कुल राशियाँ (असंक्षिप्त), rashi = राशि-चिह्न 0–11 — बाकी मॉड्यूलों जैसा ही आकार
  return { degrees: ((total % 360) + 360) % 360, totalDeg: total, dms: degreesToDms(total),
           rashis: Math.floor(total / 30), rashi: rashiOf(total), kshepakaDeg: dhruvaDeg };
}

/** देशान्तर संस्कार — पृ.24: "अपने देशीय खमध्य व रेखादेशीय खमध्यों के अन्तर योजन में ६ का भाग" */
export function deshantaraSamskara(yojanaAntara) {
  return yojanaAntara / 6;   // कला में संस्कार; पश्चिम में धन, पूर्व में ऋण (पृ.24)
}

export const STATUS = 'PARTIAL';
