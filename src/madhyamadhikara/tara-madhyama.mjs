// मंगल और बुधकेन्द्र के पुराने API — खेमराज 1925, रामस्वरूप भारद्वाज,
// मुद्रित पृ.14–15। बुध का अहर्गणोत्पन्न सूत्र (3×अहर्गण) + (3×अहर्गण)/28
// − मूल अहर्गण/38 कला है; एक ही गणना taraJanya में है।
// मंगल का legacy निरन्तर-भाग रूप अनुकूलता हेतु सुरक्षित है; पूर्ण विकला वाला
// पुष्ट अहर्गणोत्पन्न रूप taraJanya('mangala', ...) में है।
import { degreesToDms, rashiOf } from '../core/units.mjs';
import { assertNonNegative } from '../core/validate.mjs';
import { taraJanya } from './tara-janya.mjs';

export const MANGALA_GATI_DEG = 10 / 19 - 10 / (73 * 60);
export const BUDHA_KENDRA_GATI_DEG = 3 + 3 / 28 - 1 / (38 * 60);

/** मध्यम मंगल — १०×अहर्गण/१९ अंश − १०×अहर्गण/७३ कला (मुद्रित पृ.14–15) */
export function madhyamaMangala(ahargana) {
  assertNonNegative('ahargana', ahargana);
  const base = 10 * ahargana;
  const amsha = base / 19;
  const kala = base / (73 * 60);
  const totalDeg = amsha - kala;
  return { totalDeg, amshaDeg: amsha, kalaDeg: kala, dms: degreesToDms(totalDeg),
           rashis: Math.floor(totalDeg / 30), rashi: rashiOf(totalDeg) };
}

/** मध्यम बुधकेन्द्र — ३×अहर्गण + (३×अहर्गण)/२८ − अहर्गण/३८ कला (मुद्रित पृ.14–15) */
export function madhyamaBudhaKendra(ahargana) {
  const r = taraJanya('budha', ahargana);
  return { totalDeg: r.rawDeg, base: r.A, vimshatiAshta: r.amshaDeg,
           kalaDeg: r.kalaDeg, dms: r.dms,
           rashis: Math.floor(r.rawDeg / 30), rashi: r.rashi };
}

// पुष्ट खेमराज मुद्रित पृ.14–15 में मूल अहर्गण/38 कला स्पष्ट है।
// बुधकेन्द्र के सभी API अब एक taraJanya गणना से चलते हैं। मंगल का legacy रूप अलग समीक्षा में है।
export const STATUS = 'PARTIAL';
