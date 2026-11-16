// किसी भी तारे की पूरी कड़ी — मध्यम से स्पष्ट तक, सब पुस्तक के क्रम से
//
//   १. आधा शीघ्रफल मध्यम में            (पृ.39, श्लोक १०)
//   २. उससे मन्दकेन्द्र → पूरा मन्दफल     (पृ.38: "शीघ्रफल दल स्पष्ट ग्रहमें घटा देय… वही मन्दकेन्द्र")
//   ३. पूरा मन्दफल मध्यम में
//   ४. मन्दफल का द्राक्केन्द्र में विपरीत प्रयोग → शेष आधा शीघ्र → स्पष्ट
//
// ध्यान: यहाँ **इनपुट मध्यम** है (अहर्गण से निकला), तारीख़ नहीं — Director का निर्देश:
// "अंग्रेज़ी तारीख़ छोड़ दो, अभी केवल निर्मल तरीके से (पुस्तक के इनपुट से) काम करेंगे।"
import { normalizeDegrees } from '../core/validate.mjs';
import { degreesToDms, rashiOf } from '../core/units.mjs';
import { TARA_MANDOCHCHA, TARA_MANDA_ANKA, taraMandaPhala } from './tara-mandoccha.mjs';
import { taraShighraKendra, taraShighraPhala } from './tara-shighra.mjs';
import { assertSource } from '../core/source.mjs';

/**
 * किसी तारे की पूरी कड़ी।
 * @param {string} planet
 * @param {object} o
 * @param {number} o.madhyamaGraha मध्यम ग्रह (डिग्री)
 * @param {number} o.madhyamaRavi  मध्यम सूर्य (डिग्री)
 */
export function taraChain(planet, { madhyamaGraha, madhyamaRavi, source }) {
  const src = assertSource(source);
  for (const [k, v] of Object.entries({ madhyamaGraha, madhyamaRavi })) {
    if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`${k} अमान्य: ${v}`);
  }
  if (TARA_MANDOCHCHA[planet] === undefined) throw new Error(`अज्ञात ग्रह: ${planet}`);
  const mean = normalizeDegrees(madhyamaGraha);

  // १) आधा शीघ्र मध्यम में
  const kendra1 = taraShighraKendra(madhyamaRavi, mean);
  const sh1 = taraShighraPhala(planet, kendra1).phala;
  const withHalf = normalizeDegrees(mean + sh1 / 2);

  // २–३) मन्दफल (पूरा) मध्यम में
  const manda = taraMandaPhala(planet, withHalf);
  const mandaSanskrta = normalizeDegrees(mean + manda.phala);

  // ४) विपरीत मन्द के साथ शेष आधा शीघ्र
  const kendra2 = taraShighraKendra(madhyamaRavi, normalizeDegrees(withHalf - manda.phala));
  const sh2 = taraShighraPhala(planet, kendra2).phala;
  const sphuta = normalizeDegrees(mandaSanskrta + sh2 / 2);

  return {
    planet, source: src, mean, madhyamaRavi: normalizeDegrees(madhyamaRavi),
    kendra1, shighra1: sh1, shighra1Half: sh1 / 2, withHalf,
    mandaKendra: manda.kendra, mandaPhala: manda.phala, mandaSanskrta,
    kendra2, shighra2: sh2, shighra2Half: sh2 / 2,
    sphuta, dms: degreesToDms(sphuta), rashi: rashiOf(sphuta),
  };
}
