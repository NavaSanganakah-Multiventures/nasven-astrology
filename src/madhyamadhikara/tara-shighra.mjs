// ताराओं का शीघ्रफल — ग्रहलाघव, 1925 पृ.50 (श्लोक ६ व ८) + पृ.51 की विधि
//
// श्लोक ६ (पृ.50): "भौमार्कीज्यविहीनमध्यमरविः स्यात्स्वाशकेन्द्रं..." — शीघ्र-केन्द्र = मध्यम रवि में से
// **मध्यम** ग्रह घटाकर (नीचे टीका देखें); फिर सारणी से शीघ्रफल; मेषादि धन, तुलादि ऋण।
//
// सारणियाँ पृ.50 के कोष्ठक से (anka-table.mjs का SHIGHRA_ANKA), १३ खाने, चरण १५°, अङ्क दसवें अंश में।
//
// **क्रम (पृ.51 की टीका से, शब्दश:):**
//   "मध्यम रवि में मध्यम ग्रह (मङ्गल, गुरु, अथवा शनि) घटा देय जो शेष रहे वह तिसतिस ग्रह का
//    **शीघ्र केन्द्र** होता है।"
// यानी केन्द्र = **मध्यम रवि − मध्यम ग्रह** (मन्द-संस्कृत नहीं!)।
// फिर: "…उन अंशोंमें पन्द्रहका भाग देय… तत्परिमित ग्रहके शीघ्राङ्क ग्रहण करे… दशका भाग देय जो लब्धि
// मिले वह अंशादि **शीघ्रफल** होता है। वह यदि मेषादि केन्द्र छः राशिके अन्तर्गत होय तो धन… तुलादि… तो ऋण"
// और फल मन्द-संस्कृत स्थिति में जोड़ा जाता है (वही स्पष्ट स्थिति बनती है)।
import { phalaFromTable180, SHIGHRA_ANKA } from './anka-table.mjs';
import { normalizeDegrees } from '../core/validate.mjs';

/** कोण की जाँच — परिमाण से नहीं, वास्तविक संख्या से (ऋणात्मक कोण भी वैध हैं, वे ०–३६० में मुड़ जाते हैं) */
function assertAngle(name, v) {
  if (typeof v !== 'number' || !Number.isFinite(v)) {
    throw new Error(`${name} अमान्य: ${v} (परिमित संख्या अपेक्षित)`);
  }
}
import { degreesToDms } from '../core/units.mjs';

/**
 * किसी ग्रह का शीघ्रफल (सचिह्न) — केन्द्र देकर।
 * @param {string} planet 'mangala' | 'budha' | 'guru' | 'shukra' | 'shani'
 * @param {number} kendraDeg शीघ्र-केन्द्र — पुस्तक के अनुसार **मध्यम रवि − मध्यम ग्रह**
 */
export function taraShighraPhala(planet, kendraDeg) {
  const tbl = SHIGHRA_ANKA[planet];
  if (!tbl) throw new Error(`अज्ञात ग्रह: ${planet} (मान्य: ${Object.keys(SHIGHRA_ANKA).join(', ')})`);
  assertAngle('kendraDeg', kendraDeg);
  const r = phalaFromTable180(kendraDeg, tbl);
  const phala = r.phala * r.sign;
  return { kendra: normalizeDegrees(kendraDeg), phala, phalaMagnitude: Math.abs(phala),
           bhuja: r.pos, dms: degreesToDms(Math.abs(phala)) };
}

export const SHIGHRA_TABLES = Object.keys(SHIGHRA_ANKA);
export const STATUS = 'PARTIAL';

/**
 * शीघ्र-केन्द्र — पृ.51 की टीका के अनुसार: मध्यम रवि में से मध्यम ग्रह घटाकर।
 * (मन्द-संस्कृत ग्रह नहीं — यह पुस्तक का शब्द है, इसलिए यही लागू किया गया है।)
 * @param {number} madhyamaRaviDeg मध्यम सूर्य
 * @param {number} madhyamaGrahaDeg मध्यम ग्रह (मन्द लगाने से पहले)
 */
export function taraShighraKendra(madhyamaRaviDeg, madhyamaGrahaDeg) {
  assertAngle('madhyamaRaviDeg', madhyamaRaviDeg);
  assertAngle('madhyamaGrahaDeg', madhyamaGrahaDeg);
  return normalizeDegrees(madhyamaRaviDeg - madhyamaGrahaDeg);
}

/**
 * स्पष्ट तारा — पृ.51 की सरल विधि: मध्यम + मन्दफल = मन्द-संस्कृत; उसमें शीघ्रफल जोड़कर स्पष्ट।
 * (शीघ्र-केन्द्र मध्यम ग्रह से बनता है, मन्द-संस्कृत से नहीं — पृ.51।)
 * ⚠ debug 2026-12: यह श्लोक-१० की पूरी कड़ी (आधा शीघ्र → मन्द → आधा शीघ्र) नहीं है — वह
 * `taraChain`/`dwitiyaShighraPhala` है। यहाँ मन्दफल caller देता है, इसलिए मन्द इसी सरल क्रम का है।
 * केन्द्र-दिशा: बाह्य तारों में रवि − ग्रह; बुध/शुक्र में **विलोम** ग्रह − रवि (पृ.92 विश्वनाथ) —
 * पहले यहाँ भी रवि − ग्रह ही चलता था, जिससे बुध/शुक्र का शीघ्रफल ठीक उलटी दिशा में जाता था।
 * @param {string} planet
 * @param {number} madhyamaGrahaDeg मध्यम ग्रह
 * @param {number} madhyamaRaviDeg मध्यम सूर्य
 * @param {number} mandaPhalaDeg मन्दफल (सचिह्न, मध्यम में जोड़ने योग्य)
 */
export function taraSphuta(planet, madhyamaGrahaDeg, madhyamaRaviDeg, mandaPhalaDeg) {
  assertAngle('madhyamaGrahaDeg', madhyamaGrahaDeg);
  assertAngle('madhyamaRaviDeg', madhyamaRaviDeg);
  assertAngle('mandaPhalaDeg', mandaPhalaDeg);
  const mandaSanskrta = normalizeDegrees(madhyamaGrahaDeg + mandaPhalaDeg);
  const antahstha = planet === 'budha' || planet === 'shukra';
  const kendra = antahstha
    ? normalizeDegrees(madhyamaGrahaDeg - madhyamaRaviDeg)
    : taraShighraKendra(madhyamaRaviDeg, madhyamaGrahaDeg);
  const sh = taraShighraPhala(planet, kendra);
  const sphuta = normalizeDegrees(mandaSanskrta + sh.phala);
  return { mandaSanskrta, kendra, shighraPhala: sh.phala, sphuta,
           dms: degreesToDms(sphuta) };
}
