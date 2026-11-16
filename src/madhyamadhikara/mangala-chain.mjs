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

// पृ.52 — "यह भौमके मन्दांक हैं"
const MARS_MANDA_ANKA = [0, 29, 57, 85, 109, 124, 130];

/**
 * मंगल की कड़ी — प्रत्येक चरण अलग-अलग लौटता है, ताकि पुस्तक के किसी भी मध्य-अंक से मिलान हो सके।
 * @param {object} o
 * @param {number} o.ahargana अहर्गण
 * @param {number} o.chakra चक्र (डिफ़ॉल्ट 4017.85 — Director का निर्णय)
 * @param {number} o.madhyamaRaviDeg मध्यम सूर्य (पुस्तक की विधि से या बहन-मॉड्यूल से)
 * @param {number} [o.mangalaApogee=120] मन्दोच्च — पुस्तक (मुद्रित पृ.40): "भौमके मन्दोच्च ४ राशिको" = १२०°
 */
export function mangalaChain({ ahargana, chakra = 4017.85, madhyamaRaviDeg, mangalaApogee = 120 }) {
  const born = taraAharganaja('mangala', ahargana);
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
  const kendra2 = taraShighraKendra(madhyamaRaviDeg, normalizeDegrees(withHalf - mandaPhala));
  const sh2 = taraShighraPhala('mangala', kendra2).phala;
  const sphuta = normalizeDegrees(mandaSanskrta + sh2 / 2);
  const kendra = kendra1, shighra = { phala: sh2 };
  return {
    bornDeg: born.deg, bornDms: born.dms,
    madhyamaDeg: madhyama.reducedDeg, madhyamaDms: madhyama.dms,
    dhruvaChakraDeg: madhyama.dhruvaChakraDeg, kshepakaDeg: madhyama.kshepakaDeg,
    mandaKendra: mk, mandaPhala, mandaSanskrta,
    shighraKendra: kendra, shighraPhala: shighra.phala,
    shighra1: sh1, kendra2, shighra2: sh2, withHalfShighra: withHalf,
    sphuta, sphutaDms: degreesToDms(sphuta), sphutaRashi: rashiOf(sphuta),
  };
}

export const STATUS = 'PARTIAL';   // कड़ी जुड़ी; पुस्तक के अंतिम स्पष्ट अंकों से मिलान बाकी
