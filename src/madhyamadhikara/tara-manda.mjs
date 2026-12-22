// ताराओं का मन्दफल — **केवल ग्रहलाघव** (Director का निर्णय: संरचना और अंक दोनों पुस्तक से)
//
// पहले यह फ़ाइल `epoch-path.mjs` से मध्यम लेती थी — वह आधुनिक (फ़िट किए) मान थे। अब मध्यम **पुस्तक की
// अपनी कड़ी** से आता है:
//   जन्य (पृ.14) → ध्रुव × चक्र घटाकर + क्षेपक (पृ.20–24) → मध्यम → मन्द (पृ.38/52)
//
// बाहर से कोई अंक नहीं — न युग-देशांतर, न अयनांश-दर, न भगण।
import { degreesToDms, rashiOf } from '../core/units.mjs';
import { taraJanya } from './tara-janya.mjs';
import { madhyamaFromParts } from './dhruva.mjs';
import { assertSource } from '../core/source.mjs';
import { madhyamaSuryaBudhaShukra } from './surya-budha-shukra.mjs';
import { ANTASSTHA_TARA, dwitiyaShighraPhala, sphutaTaraFromMeanCenter } from '../panchatara/shighra.mjs';

/**
 * तारे की मन्द-संस्कृत स्थिति — पुस्तक की पूरी कड़ी से (जन्य → ध्रुव/क्षेपक → मन्द)।
 * @param {string} planet
 * @param {object} o
 * @param {number} o.ahargana अहर्गण (पृ.5 की विधि से)
 * @param {number} o.chakra चक्र (पृ.5: (शक − १४४२) ÷ ११)
 * @param {string} [o.source='book']
 */
// बुध व शुक्र सूर्य-पृथ्वी के मध्य हैं, इसलिए ध्रुव/क्षेपक सारणियों में उनकी कुंजी **केन्द्र** वाली है
const DHRUVA_KEY = { mangala: 'mangala', budha: 'budhaKendra', guru: 'guru',
                     shukra: 'shukraKendra', shani: 'shani' };

export function taraMandaSphuta(planet, { ahargana, chakra, source }) {
  const src = assertSource(source);
  // debug 2026-12: इस कड़ी का कोई 'modern' रूप नहीं है — source stamp करके चुपचाप book चलाना भ्रामक था।
  if (src !== 'book') throw new Error(`taraMandaSphuta केवल book कड़ी है — source: 'modern' का यहाँ कोई रूप नहीं (source: 'book' दें)`);
  if (typeof ahargana !== 'number' || !Number.isFinite(ahargana)) throw new Error(`ahargana अमान्य: ${ahargana}`);
  if (typeof chakra !== 'number' || !Number.isFinite(chakra)) throw new Error(`chakra अमान्य: ${chakra}`);
  const born = taraJanya(planet, ahargana);
  const key = DHRUVA_KEY[planet];
  if (!key) throw new Error(`इस ग्रह का ध्रुव/क्षेपक नहीं जुड़ा: ${planet}`);
  const madhyama = madhyamaFromParts({ aharganaBornDeg: born.deg, planet: key, chakra, source: src });
  // debug 2026-12: मन्दफल श्लोक-१० के क्रम से **आधे शीघ्र सहित** स्थिति पर सधता है, plain मध्यम पर नहीं
  // (पहले plain मध्यम पर सधता था — अपने ही tara-mandoccha दस्तावेज़ के पूर्व-शर्त का उल्लंघन)।
  const ms = madhyamaSuryaBudhaShukra(ahargana);
  const suMean = madhyamaFromParts({ aharganaBornDeg: ms.totalDeg % 360, planet: 'surya', chakra, source: src });
  // पृ.36, 40–44: बुध/शुक्र का मध्यम साधित मान केन्द्र है, देशांतर नहीं।
  const inner = ANTASSTHA_TARA.includes(planet);
  const chain = inner
    ? sphutaTaraFromMeanCenter(planet, {madhyamaRavi:suMean.reducedDeg, madhyamaKendra:madhyama.reducedDeg})
    : dwitiyaShighraPhala(planet, {madhyamaRavi:suMean.reducedDeg, madhyamaGraha:madhyama.reducedDeg});
  const deg = chain.mandaSanskrta;
  return {
    planet, source: src,
    bornDeg: born.deg, madhyamaDeg: madhyama.reducedDeg,
    dhruvaChakraDeg: madhyama.dhruvaChakraDeg, kshepakaDeg: madhyama.kshepakaDeg,
    madhyamaRaviDeg: suMean.reducedDeg, madhyamaBaseDeg:chain.mean,
    madhyamaKendraDeg:inner ? madhyama.reducedDeg : null,
    withHalfShighra: chain.withHalf, mandaKendra: chain.mandaKendra, mandaPhala: chain.mandaPhala,
    shighraKendra:chain.kendra1, sphutaDeg:chain.sphuta,
    deg, dms: degreesToDms(deg), rashi: rashiOf(deg),
  };
}

export const TARA_MANDA_PLANETS = ['mangala', 'budha', 'guru', 'shukra', 'shani'];
export const STATUS = 'PARTIAL';   // शीघ्र भी इसी कड़ी में जोड़ना बाकी (tara-chain.mjs करता है)
