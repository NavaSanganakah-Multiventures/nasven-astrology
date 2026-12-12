// मंगल की पूरी कड़ी — ग्रहलाघव 1925, सब पुस्तक के क्रम से
//
//   १. अहर्गणोत्पन्न मंगल   — पृ.29: A = अहर्गण×१०; A÷१९ (अंश) − A÷७३ (कला)
//   २. मध्यम मंगल           — ध्रुव×चक्र घटाकर, क्षेपक जोड़कर (पृ.23–24 की सारणियाँ)
//   ३. **आधा शीघ्रफल पहले** — पृ.39 (मुद्रित), श्लोक १०: "प्राङ्मध्यमे चलफलस्य दलं विदध्यात्…
//      तस्माच्च मान्दं फलं साधयेत्… द्राक्केन्द्रकेऽपि च विलोममतः शीघ्रं सर्वं च तत्र विदध्यात्"
//      टीका: "पहले शीघ्रफलका आधा करके… अहर्गणोत्पन्न मध्यम ग्रहमें धन/ऋण कर देय। तब जो आवे उससे
//      मन्दफल साधे… उस सम्पूर्ण मन्दफलको अहर्गणोत्पन्न मध्यम ग्रहमें… ऋण/धन कर देय। और उस मन्दफलको
//      द्राक्केन्द्र में विपरीत रीतिसे… फिर शीघ्र… स्पष्ट"
//      यानी क्रम है: आधा शीघ्र → मन्द → बाकी आधा शीघ्र। (एक ही बार में सब लगाना पुस्तक का क्रम नहीं।)
import { taraAharganaja } from './tara-aharganaja.mjs';
import { madhyamaFromParts } from './dhruva.mjs';
import { phalaFromAnkaTable } from './anka-table.mjs';
import { taraShighraKendra, taraShighraPhala } from './tara-shighra.mjs';
import { normalizeDegrees } from '../core/validate.mjs';
import { degreesToDms, rashiOf } from '../core/units.mjs';

// पृ.52 — "यह भौमके मन्दांक हैं" (सारणी); मन्दोच्च १२०° पृ.40 से ("भौमके मन्दोच्च ४ राशिको")
const MARS_MANDA_ANKA = [0, 29, 57, 85, 109, 124, 130];

/**
 * मंगल की कड़ी — प्रत्येक चरण अलग-अलग लौटता है, ताकि पुस्तक के किसी भी मध्य-अंक से मिलान हो सके।
 * @param {object} o
 * @param {number} o.ahargana अहर्गण
 * @param {number} o.chakra चक्र की संख्या (आवश्यक — debug 2026-12: पहले डिफ़ॉल्ट 4017.85 था,
 *        जो दिन-प्रति-चक्र है, चक्र-संख्या नहीं; caller वह मान भूलकर देता तो ध्रुव-पद हज़ारों अंश बिगड़ जाता)
 * @param {number} o.madhyamaRaviDeg मध्यम सूर्य (पुस्तक की विधि से या बहन-मॉड्यूल से)
 * @param {number} [o.mangalaApogee=120] मन्दोच्च — पुस्तक (मुद्रित पृ.40): "भौमके मन्दोच्च ४ राशिको" = १२०°
 */
export function mangalaChain({ ahargana, chakra, madhyamaRaviDeg, mangalaApogee = 120 }) {
  // इनपुट की जाँच — चुपचाप NaN फैलने से रोकने के लिए
  for (const [k, v] of Object.entries({ ahargana, chakra, madhyamaRaviDeg, mangalaApogee })) {
    if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`${k} अमान्य: ${v} (परिमित संख्या अपेक्षित)`);
  }
  if (chakra <= 0) throw new Error(`chakra धनात्मक होना चाहिए: ${chakra}`);
  const born = taraAharganaja(ahargana);
  const madhyama = madhyamaFromParts({ aharganaBornDeg: born.deg, planet: 'mangala', chakra });
  const mean = madhyama.reducedDeg;

  // १) पहले **आधा शीघ्रफल** मध्यम में (पृ.39, श्लोक १०)
  const kendra1 = taraShighraKendra(madhyamaRaviDeg, mean);
  const sh1 = taraShighraPhala('mangala', kendra1).phala;
  const withHalf = normalizeDegrees(mean + sh1 / 2);

  // २) उससे मन्दफल साधकर **पूरा मन्दफल** अहर्गणोत्पन्न मध्यम में
  // केन्द्र = मन्दोच्च − ग्रह (पुस्तक के उदाहरण से पुष्ट: ४ राशि से घटाकर धन फल आता है)
  const mk = normalizeDegrees(mangalaApogee - withHalf);
  const mt = phalaFromAnkaTable(mk, MARS_MANDA_ANKA);
  const mandaPhala = mt.phala * mt.sign;
  const mandaSanskrta = normalizeDegrees(mean + mandaPhala);

  // ३) मन्दफल का द्राक्केन्द्र में **विपरीत** प्रयोग → शेष आधा शीघ्र
  //    (पृ.39: "उस मन्दफलको द्राक्केन्द्र में विपरीत रीतिसे धन और ऋण करे" — यानी केन्द्र बनाते समय
  //     मन्दफल उलटा लगता है; इसीलिए यहाँ `withHalf − mandaPhala`)
  const kendra2 = taraShighraKendra(madhyamaRaviDeg, normalizeDegrees(withHalf - mandaPhala));
  const sh2 = taraShighraPhala('mangala', kendra2).phala;
  const sphuta = normalizeDegrees(mandaSanskrta + sh2 / 2);
  return {
    bornDeg: born.deg, bornDms: born.dms,
    madhyamaDeg: madhyama.reducedDeg, madhyamaDms: madhyama.dms,
    dhruvaChakraDeg: madhyama.dhruvaChakraDeg, kshepakaDeg: madhyama.kshepakaDeg,
    // लौटाया गया केन्द्र repo-परिपाटी (ग्रह − मन्दोच्च) में — आंतरिक `mk` (मन्दोच्च − ग्रह) phala-चिह्न के
    // लिए पृ.53-उदाहरण की दिशा में रखा है; दोनों का phala एक ही निकलता है (क्षेत्र convention-टिप्पणी: muddled दिशा-विवाद todo)
    mandaKendra: normalizeDegrees(withHalf - mangalaApogee), mandaPhala, mandaSanskrta,
    // दोनों शीघ्र अपने-अपने केन्द्र के साथ, नाम से साफ — कौन-सा किस केन्द्र का है, भ्रम न रहे
    kendra1, shighra1: sh1, shighra1Half: sh1 / 2,
    withHalfShighra: withHalf,
    kendra2, shighra2: sh2, shighra2Half: sh2 / 2,
    sphuta, sphutaDms: degreesToDms(sphuta), sphutaRashi: rashiOf(sphuta),
  };
}

export const STATUS = 'PARTIAL';   // कड़ी जुड़ी; पुस्तक के अंतिम स्पष्ट अंकों से मिलान बाकी
