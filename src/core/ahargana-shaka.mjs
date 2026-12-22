// शक-चक्र और पुराना वार helper. अहर्गण की एकमात्र मास-गणना ./ahargana.mjs में है.
// Director का निर्णय: उदाहरण पर fitted aharganaFromShaka हटाया गया।
import { assertInteger } from './validate.mjs';

export const SHAKA_EPOCH = 1442;

/**
 * शक वर्ष से चक्र — (शक − १४४२) ÷ ११, **नीचे की ओर** (पुस्तक: शक १५३४ → ९२÷११ = ८.३६ → ८)।
 */
export function chakraFromShaka(book, shaka) {
  if (typeof shaka !== 'number' || !Number.isFinite(shaka)) throw new Error(`अमान्य शक: ${shaka}`);
  if (shaka < SHAKA_EPOCH) throw new Error(`शक ${shaka} युग (${SHAKA_EPOCH}) से पहले`);
  const diff = shaka - SHAKA_EPOCH;
  return { chakra: Math.floor(diff / 11), remainder: diff % 11, diff };
}

// पुराना वार helper अलग समीक्षा के लिए PARTIAL है।
export const STATUS = 'PARTIAL';

/** पुराना वार helper (PARTIAL; मूल पृ.4–5 का चक्र-सहित नियम नहीं)। */
export function varaFromAhargana(ahargana) {
  assertInteger('ahargana', ahargana, { min: 0 }); // debug: पहले भिन्नांश पर vara:undefined आता था
  const total = ahargana * 8 + 40;
  const rem = ((total % 7) + 7) % 7;
  const names = ['सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि'];
  return { rem, vara: names[rem] };
}
