// मंगल की पूरी कड़ी — ग्रहलाघव 1925, सब पुस्तक के क्रम से
//
//   १. अहर्गणोत्पन्न मंगल   — पृ.29: A = अहर्गण×१०; A÷१९ (अंश) − A÷७३ (कला)
//   २. मध्यम मंगल           — ध्रुव×चक्र घटाकर, क्षेपक जोड़कर (पृ.23–24 की सारणियाँ)
//   ३. मन्दफल               — पृ.52 की मन्दांक सारणी (०, २९, ५७, ८५, १०९, १२४, १३०), अपग ३१३°
//   ४. शीघ्रफल              — पृ.50 की सारणी; केन्द्र = मध्यम रवि − **मध्यम** मंगल (पृ.51 की टीका)
//   ५. स्पष्ट मंगल          — मन्द-संस्कृत + शीघ्रफल
import { taraAharganaja } from './tara-aharganaja.mjs';
import { madhyamaFromParts } from './dhruva.mjs';
import { phalaFromAnkaTable } from './anka-table.mjs';
import { taraShighraKendra, taraShighraPhala } from './tara-shighra.mjs';
import { normalizeDegrees } from '../core/validate.mjs';
import { degreesToDms, rashiOf } from '../core/units.mjs';

// पृ.52 — "यह भौमके मन्दांक हैं"
const MARS_MANDA_ANKA = [0, 29, 57, 85, 109, 124, 130];

/**
 * मंगल की कड़ी — प्रत्येक चरण अलग-अलग लौटता है, ताकि पुस्तक के किसी भी मध्य-अंक से मिलान हो सके।
 * @param {object} o
 * @param {number} o.ahargana अहर्गण
 * @param {number} o.chakra चक्र (डिफ़ॉल्ट 4017.85 — Director का निर्णय)
 * @param {number} o.madhyamaRaviDeg मध्यम सूर्य (पुस्तक की विधि से या बहन-मॉड्यूल से)
 * @param {number} [o.mangalaApogee=313] मन्दोच्च (पृ.52 की सारणी से मिलाया गया)
 */
export function mangalaChain({ ahargana, chakra = 4017.85, madhyamaRaviDeg, mangalaApogee = 313 }) {
  const born = taraAharganaja('mangala', ahargana);
  const madhyama = madhyamaFromParts({ aharganaBornDeg: born.deg, planet: 'mangala', chakra });
  // मन्दफल **इसी कड़ी के मध्यम** से — अलग मॉड्यूल से नहीं (वरना दो मध्यम मिल जाते)
  const mk = normalizeDegrees(madhyama.reducedDeg - mangalaApogee);
  const mt = phalaFromAnkaTable(mk, MARS_MANDA_ANKA);
  const mandaPhala = mt.phala * mt.sign;
  const mandaSanskrta = normalizeDegrees(madhyama.reducedDeg + mandaPhala);
  const kendra = taraShighraKendra(madhyamaRaviDeg, madhyama.reducedDeg);
  const shighra = taraShighraPhala('mangala', kendra);
  const sphuta = normalizeDegrees(mandaSanskrta + shighra.phala);
  return {
    bornDeg: born.deg, bornDms: born.dms,
    madhyamaDeg: madhyama.reducedDeg, madhyamaDms: madhyama.dms,
    dhruvaChakraDeg: madhyama.dhruvaChakraDeg, kshepakaDeg: madhyama.kshepakaDeg,
    mandaKendra: mk, mandaPhala, mandaSanskrta,
    shighraKendra: kendra, shighraPhala: shighra.phala,
    sphuta, sphutaDms: degreesToDms(sphuta), sphutaRashi: rashiOf(sphuta),
  };
}

export const STATUS = 'PARTIAL';   // कड़ी जुड़ी; पुस्तक के अंतिम स्पष्ट अंकों से मिलान बाकी
