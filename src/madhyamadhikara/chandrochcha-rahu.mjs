// चन्द्रोच्च व राहु — खेमराज 1925, रामस्वरूप भारद्वाज, मुद्रित पृ.12–13 (PDF पृ.28–29)。
// चन्द्रोच्च = अहर्गण/9 अंश + अहर्गण/70 कला; दोनों भाग की पूर्ण विकला लें।
// उदाहरण 1521: 169।0।0 + 0।21।43 = 5।19।21।43। चक्र 8 पर ध्रुव घटाकर
// और क्षेपक जोड़कर 10।14।54।43 मिलता है; मुद्रित अंतिम अंक 10।14।43।54
// मध्यवर्ती अंकों से नहीं निकलता, इसलिए मुद्रित विसंगति को सही गणित से अलग रखें।
// राहु = (अहर्गण/19 अंश + अहर्गण/45 कला) को 12 राशियों से घटाएँ,
// फिर चक्र-गुणित ध्रुव घटाकर क्षेपक जोड़ें। पृ.13 का 1521 उदाहरण 1।14।21।3 से मिलता है।
import { normalizeDegrees } from '../core/validate.mjs';
import { degreesToDms, rashiOf } from '../core/units.mjs';
import { assertNonNegative } from '../core/validate.mjs';
import { dhruva } from './dhruva.mjs';
import { kshepakaFrom } from './kshepaka.mjs';
import { dmsToDegrees } from '../core/units.mjs';

/** चन्द्रोच्च की मध्यमा गति — नियम से (मुद्रित पृ.12) */
export const CHANDROCHCHA_GATI_DEG = 1 / 9 + 1 / (70 * 60);
/** राहु की मध्यमा गति — नियम की निरन्तर प्रति-दिन दर (मुद्रित पृ.13)। */
export const RAHU_GATI_DEG = 1 / 19 + 1 / (45 * 60);

/** मध्यम चन्द्रोच्च — अहर्गण/९ अंश + अहर्गण/७० कला (मुद्रित पृ.12) */
export function madhyamaChandraUchcha(ahargana) {
  assertNonNegative('ahargana', ahargana);
  const amshaVikala = Math.floor(ahargana * 3600 / 9);
  const kalaVikala = Math.floor(ahargana * 60 / 70);
  const totalDeg = (amshaVikala + kalaVikala) / 3600;
  return { totalDeg, dms: degreesToDms(totalDeg), rashis: Math.floor(totalDeg / 30), rashi: rashiOf(totalDeg) };
}

/**
 * मध्यम राहु — अहर्गण/१९ अंश + अहर्गण/४५ कला, १२ राशि से शुद्ध, फिर ध्रुव×चक्र + क्षेपक (पृ.33)
 * @param {object} o
 * @param {number} o.ahargana
 * @param {number} [o.chakra=0]
 * @param {string} [o.table='khemraj']  क्षेपक-सारणी (kshepaka.mjs) — डिफ़ॉल्ट खेमराज 1925
 */
export function madhyamaRahu({ ahargana, chakra = 0, table = 'khemraj' }) {
  assertNonNegative('ahargana', ahargana);
  assertNonNegative('chakra', chakra);
  // debug 2026-12: 'shloka' सारणी वास्तव में ध्रुव है (dhruva.mjs) — क्षेपक के रूप में लेने पर
  // चुपचाप गलत राहु (~185° अंतर) आता था। अब स्पष्ट त्रुटि।
  if (table === 'shloka') {
    throw new Error(`सारणी 'shloka' ध्रुव-सारणी है, क्षेपक नहीं — क्षेपक के लिए 'khemraj'/'modern1847' (या 'bija') दें`);
  }
  // ── Director का नियम (2026-11-16) ─────────────────────────────────────────
  //   १. राहु का ध्रुव × चक्र
  //   २. उसे **क्षेपक में से घटाओ**
  //   ३. और उस (क्षेपक − ध्रुव×चक्र) का योग/अंतर yuti के साथ करो
  //   राहु **वक्री** है — इसलिए yuti घटता है (जाँच: वास्तविक राहु १०रा १अं १४क से मिलता है)
  const yuti = ahargana / 19 + ahargana / (45 * 60);     // दोनों फलों का योग
  const k = kshepakaFrom(table, 'rahu');
  const kshepakaDeg = dmsToDegrees(k.rashi, k.amsha, k.kala, k.vikala);
  const d = dhruva('rahu');
  const dhruvaDeg = dmsToDegrees(d.rashi, d.amsha, d.kala, d.vikala);
  const dhruvaChakra = normalizeDegrees(dhruvaDeg * chakra);
  const kshepakaMinusDhruva = normalizeDegrees(kshepakaDeg - dhruvaChakra);
  const rawTotal = kshepakaMinusDhruva - yuti;   // rashis इसी असंक्षिप्त कुल से (चन्द्रोच्च जैसा ही अर्थ — debug 2026-12)
  const totalDeg = normalizeDegrees(rawTotal);
  return {
    yutiDeg: yuti,
    kshepakaDeg,
    dhruvaDeg,
    dhruvaChakraDeg: dhruvaChakra,
    kshepakaMinusDhruva,
    totalDeg,
    dms: degreesToDms(totalDeg),
    rashis: Math.floor(rawTotal / 30),
    rashi: rashiOf(totalDeg),
    ketuDeg: normalizeDegrees(totalDeg + 180),
  };
}

export const STATUS = 'IMPLEMENTED';
