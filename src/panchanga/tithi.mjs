// तिथि-गणना — सूर्य और चन्द्र के स्पष्ट रेखांश से (शुद्ध अंकगणित, किसी ग्रन्थ-विशेष का नियम नहीं;
// ग्रहलाघव भी यही परिभाषा मानता है — चन्द्र − सूर्य का १२ अंश पर एक तिथि)।
//
// उपयोग: जब अधिकार 2 से स्पष्ट सूर्य और स्पष्ट चन्द्र दोनों निकल आएँ, तब यह मॉड्यूल उनसे तिथि देगा —
// और तब पंचांग से मिलान (पहला भविष्यवाणी-स्तर का टेस्ट) सम्भव होगा।
import { assertNonNegative } from '../core/validate.mjs';

export const TITHI_NAMES = ['प्रतिपदा','द्वितीया','तृतीया','चतुर्थी','पंचमी','षष्ठी','सप्तमी','अष्टमी','नवमी','दशमी',
  'एकादशी','द्वादशी','त्रयोदशी','चतुर्दशी','पूर्णिमा',
  'प्रतिपदा','द्वितीया','तृतीया','चतुर्थी','पंचमी','षष्ठी','सप्तमी','अष्टमी','नवमी','दशमी',
  'एकादशी','द्वादशी','त्रयोदशी','चतुर्दशी','अमावस्या'];

/**
 * स्पष्ट सूर्य व चन्द्र के रेखांश से तिथि।
 * @param {number} sunDeg   स्पष्ट सूर्य (निरयण, अंश)
 * @param {number} moonDeg  स्पष्ट चन्द्र (निरयण, अंश)
 */
export function tithiFromLongitudes(sunDeg, moonDeg) {
  assertNonNegative('sunDeg', sunDeg);
  assertNonNegative('moonDeg', moonDeg);
  const diff = ((moonDeg - sunDeg) % 360 + 360) % 360;
  const index = Math.floor(diff / 12) + 1;          // १…३०
  return {
    elongation: diff,
    index,
    name: TITHI_NAMES[index - 1],
    paksha: index <= 15 ? 'शुक्ल' : 'कृष्ण',
    elapsedTithis: Math.floor(diff / 12),           // गत तिथियाँ (प्रतिपदा पर ०)
    fraction: (diff % 12) / 12,                     // चालू तिथि कितनी बीती
  };
}

export const STATUS = 'IMPLEMENTED';
