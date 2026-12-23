// मध्यम ग्रह — ग्रहलाघव, अधिकार 1, श्लोक ९ (पृ.22) व उपपत्ति (पृ.24–25)
//
// श्लोक ९ (पृ.22): "दिनगणभवखेटश्चक्रनिघ्नध्रुवोनो दिवसकृदुदये स्वक्षेपयुड् मध्यमः स्यात्"
// अर्थात् मध्यम = अहर्गणोत्पन्न − (ध्रुव × चक्र) + क्षेपक।
// उपपत्ति (पृ.24): "इस अहर्गणोपन्न ग्रह में, चक्र गुणित अपने ध्रुव से प्राप्त राश्यादिक फल को
// घटाना चाहिए ... जो क्षेपक पड़ आए हैं उस उस ग्रह को ... उक्त ग्रह में जोड़ देने से यह मध्यम
// ग्रह ... सिद्ध हो जाता है।"
//
// ⚠ debug 2026-12: पहले यहाँ एक ही (क्षेपक) सारणी-मान दोनों पदों में जुड़ रहा था और ध्रुव-पद
// '+' से लग रहा था — दोनों गलत थे। अब सही कड़ी: ध्रुव = श्लोक-सारणी (dhruva.mjs), क्षेपक =
// caller की `table` (डिफ़ॉल्ट खेमराज) — वही कड़ी जो madhyamaFromParts लगाती है, केवल यहाँ
// अहर्गणोत्पन्न = अहर्गण × गति (पृ.29 की दूसरी विधि) से आता है।
//
// स्थिति: PARTIAL — कड़ी सही है, पर गति caller देता है (भुक्ति-सारणी इस फ़ंक्शन में नहीं);
// पुस्तक-उदाहरण का पूरा मिलान madhyamaFromParts (भाग-विधि) से है।
import { kshepakaFrom } from './kshepaka.mjs';
import { dhruva } from './dhruva.mjs';
import { dmsToDegrees, degreesToDms, rashiOf } from '../core/units.mjs';
import { assertNonNegative, assertFinite } from '../core/validate.mjs';

/**
 * मध्यम ग्रह (रेखादेशीय सूर्योदय कालिक) = अहर्गण×गति − ध्रुव×चक्र + क्षेपक।
 * @param {object} o
 * @param {number} o.ahargana   अहर्गण
 * @param {number} o.gati       दैनिक गति, दशमलव अंश में (भुक्ति; राहु के लिए ऋणात्मक चलेगा)
 * @param {string} o.planet     'surya' | 'chandra' | ... (kshepaka.mjs की कुंजियाँ)
 * @param {number} [o.chakra]   चक्र (ध्रुव × चक्र के लिए); न दे तो 0
 * @param {string} [o.table]    क्षेपक-सारणी (डिफ़ॉल्ट 'khemraj', 1925 खेमराज)
 */
export function madhyamaGraha({ ahargana, gati, planet, chakra = 0, table = 'khemraj' }) {
  if (gati === undefined) throw new Error('gati (दैनिक गति) देना आवश्यक है — पृ.25–27 से');
  assertNonNegative('ahargana', ahargana);
  assertFinite('gati', gati);
  assertNonNegative('chakra', chakra);
  const d = dhruva(planet);
  const dhruvaDeg = dmsToDegrees(d.rashi, d.amsha, d.kala, d.vikala);
  const k = kshepakaFrom(table, planet);
  const kshepakaDeg = dmsToDegrees(k.rashi, k.amsha, k.kala, k.vikala);
  const born = ahargana * gati;
  const total = born - dhruvaDeg * chakra + kshepakaDeg;
  // rashis = कुल राशियाँ (असंक्षिप्त; ऋणात्मक कुल पर भी गणितीय mod से rashi मिलती है),
  // rashi = राशि-चिह्न 0–11
  const rashis = Math.floor(total / 30);
  return { degrees: ((total % 360) + 360) % 360, totalDeg: total, dms: degreesToDms(total),
           rashis, rashi: ((rashis % 12) + 12) % 12,
           dhruvaDeg, kshepakaDeg };
}

/** देशान्तर संस्कार — 1925 खेमराज मुद्रित पृ.9 (PDF25), श्लोक 9: "अपने देशीय खमध्य व रेखादेशीय खमध्यों के अन्तर योजन में ६ का भाग" */
export function deshantaraSamskara(yojanaAntara) {
  assertFinite('yojanaAntara', yojanaAntara);
  return yojanaAntara / 6;   // कला में संस्कार; पश्चिम में धन, पूर्व में ऋण (मुद्रित पृ.9, PDF25)
}

export const STATUS = 'PARTIAL';
