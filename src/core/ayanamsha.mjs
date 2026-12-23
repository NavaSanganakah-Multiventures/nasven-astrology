// ग्रहलाघव 1925 खेमराज, मुद्रित पृ.22–23 (PDF 38–39), श्लोक 21.
// शक में 444 घटाकर प्राप्त कला में 60 का भाग देने पर अयनांश।
import { assertInteger } from './validate.mjs';
export function ayanamshaFromShaka(shaka) {
  assertInteger('shaka', shaka, { min: 444 });
  const kala = shaka - 444;
  return { kala, degrees: kala / 60, amsha: Math.floor(kala / 60), remainingKala: kala % 60 };
}
