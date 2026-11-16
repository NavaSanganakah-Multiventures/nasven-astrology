// ताराओं का मन्दफल — **केवल ग्रहलाघव** (Director का निर्णय: संरचना और अंक दोनों पुस्तक से)
//
// पहले यह फ़ाइल `epoch-path.mjs` से मध्यम लेती थी — वह आधुनिक (फ़िट किए) मान थे। अब मध्यम **पुस्तक की
// अपनी कड़ी** से आता है:
//   जन्य (पृ.14) → ध्रुव × चक्र घटाकर + क्षेपक (पृ.20–24) → मध्यम → मन्द (पृ.38/52)
//
// बाहर से कोई अंक नहीं — न युग-देशांतर, न अयनांश-दर, न भगण।
import { degreesToDms, rashiOf } from '../core/units.mjs';
import { normalizeDegrees } from '../core/validate.mjs';
import { taraJanya } from './tara-janya.mjs';
import { madhyamaFromParts } from './dhruva.mjs';
import { taraMandaPhala } from './tara-mandoccha.mjs';
import { assertSource } from '../core/source.mjs';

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
  if (typeof ahargana !== 'number' || !Number.isFinite(ahargana)) throw new Error(`ahargana अमान्य: ${ahargana}`);
  if (typeof chakra !== 'number' || !Number.isFinite(chakra)) throw new Error(`chakra अमान्य: ${chakra}`);
  const born = taraJanya(planet, ahargana);
  const key = DHRUVA_KEY[planet];
  if (!key) throw new Error(`इस ग्रह का ध्रुव/क्षेपक नहीं जुड़ा: ${planet}`);
  const madhyama = madhyamaFromParts({ aharganaBornDeg: born.deg, planet: key, chakra, source: src });
  const manda = taraMandaPhala(planet, madhyama.reducedDeg);
  const deg = normalizeDegrees(madhyama.reducedDeg + manda.phala);
  return {
    planet, source: src,
    bornDeg: born.deg, madhyamaDeg: madhyama.reducedDeg,
    dhruvaChakraDeg: madhyama.dhruvaChakraDeg, kshepakaDeg: madhyama.kshepakaDeg,
    mandaKendra: manda.kendra, mandaPhala: manda.phala,
    deg, dms: degreesToDms(deg), rashi: rashiOf(deg),
  };
}

export const TARA_MANDA_PLANETS = ['mangala', 'budha', 'guru', 'shukra', 'shani'];
export const STATUS = 'PARTIAL';   // शीघ्र भी इसी कड़ी में जोड़ना बाकी (tara-chain.mjs करता है)
