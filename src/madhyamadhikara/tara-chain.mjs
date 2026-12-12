// किसी भी तारे की पूरी कड़ी — मध्यम से स्पष्ट तक, सब पुस्तक के क्रम से
//
//   १. आधा शीघ्रफल मध्यम में            (पृ.91 श्लोक ६ व पृ.94 श्लोक १०)
//   २. उससे मन्दकेन्द्र → पूरा मन्दफल     (पृ.92)
//   ३. पूरा मन्दफल मध्यम में
//   ४. दृक्केन्द्र में विपरीत मन्द → शेष आधा शीघ्र → स्पष्ट
//
// ⚠ **अब यह कड़ी एक ही जगह लिखी है** — `src/panchatara/shighra.mjs` (अधिकार 3) में। पहले यहाँ
// अपनी नकल थी और उसमें बुध-शुक्र का शीघ्रकेन्द्र उलटा नहीं लिया जाता था, जिससे `sapta-graha.mjs`
// से बुध/शुक्र का स्पष्ट गलत दिशा में जाता। समीक्षा (kilo-code-bot) ने यही पकड़ा था; अब यहाँ से
// सीधे अधिकार-3 की कड़ी बुलाई जाती है, इसलिए दोनों की दिशा एक ही है।
//
// ध्यान: यहाँ **इनपुट मध्यम** है (अहर्गण से निकला), तारीख़ नहीं — Director का निर्देश:
// "अंग्रेज़ी तारीख़ छोड़ दो, अभी केवल निर्मल तरीके से (पुस्तक के इनपुट से) काम करेंगे।"
import { TARA_MANDOCHCHA } from './tara-mandoccha.mjs';
import { assertSource } from '../core/source.mjs';
import { dwitiyaShighraPhala } from '../panchatara/shighra.mjs';

/**
 * किसी तारे की पूरी कड़ी।
 * @param {string} planet
 * @param {object} o
 * @param {number} o.madhyamaGraha मध्यम ग्रह (डिग्री)
 * @param {number} o.madhyamaRavi  मध्यम सूर्य (डिग्री)
 */
export function taraChain(planet, { madhyamaGraha, madhyamaRavi, source } = {}) {
  const src = assertSource(source);
  // debug 2026-12: dwitiyaShighraPhala में source नहीं जाता — 'modern' stamp करके वही book-फल
  // लौटाना भ्रामक था। इस कड़ी का modern रूप है ही नहीं, इसलिए स्पष्ट त्रुटि।
  if (src !== 'book') throw new Error(`taraChain केवल book कड़ी है — source: 'modern' का यहाँ कोई रूप नहीं (source: 'book' दें)`);
  for (const [k, v] of Object.entries({ madhyamaGraha, madhyamaRavi })) {
    if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`${k} अमान्य: ${v}`);
  }
  if (TARA_MANDOCHCHA[planet] === undefined) throw new Error(`अज्ञात ग्रह: ${planet}`);

  // असली गणना अधिकार-3 की एक ही जगह से — यहाँ कोई दूसरी नकल नहीं
  const r = dwitiyaShighraPhala(planet, { madhyamaRavi, madhyamaGraha });
  return {
    planet, source: src, mean: r.mean, madhyamaRavi: r.madhyamaRavi,
    kendra1: r.kendra1, shighra1: r.shighra1, shighra1Half: r.shighra1 / 2, withHalf: r.withHalf,
    mandaKendra: r.mandaKendra, mandaPhala: r.mandaPhala, mandaSanskrta: r.mandaSanskrta,
    kendra2: r.kendra2, shighra2: r.shighra2, shighra2Half: r.shighra2 / 2,
    sphuta: r.sphuta, dms: r.dms, rashi: r.rashi,
  };
}

export const STATUS = 'PARTIAL';   // कड़ी अधिकार-3 (3-04) पर टिकी है — उसका पुस्तक-उदाहरण बाकी है
