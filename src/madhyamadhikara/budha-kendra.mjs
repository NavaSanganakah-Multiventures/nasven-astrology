// बुधकेन्द्र — ग्रहलाघव 1925, मुद्रित पृ.14 (श्लोक १२)
//
// शब्दश: "अहर्गणको ३ तीनसे गुणा करके जो गुणन फल हो उसको अंशात्मक माने, उसमें २८ का भाग दिया तब जो
// लब्धि मिले उसको अंशादि माने, वह उस पूर्वोक्त गुणन फलमें युक्त कर देय और उसमें ३८ का भाग देकर जो
// कलादि लब्धि मिले उसको घटा देय जो शेष रहे सो अहर्गणोत्पन्न बुधकेन्द्र होता है ॥१२॥"
//
//   A = अहर्गण × ३
//   अंशादि = A ÷ २८  (डिग्री, जोड़ना)
//   कलादि  = A ÷ ३८  (कला, घटाना)
//   जन्य बुधकेन्द्र = A + अंशादि − कलादि
//
// पुस्तक का उदाहरण: अहर्गण १५२१ → A = ४५६३ ✓ ("अहर्गण १५२१ को ३ से गुणा किया तब ४५६३ अंशात्मक हुए")
import { normalizeDegrees, assertNonNegative } from '../core/validate.mjs';
import { degreesToDms, rashiOf } from '../core/units.mjs';

export const BUDHA_KENDRA_GUNAK = { gunaka: 3, amshaDivisor: 28, kalaDivisor: 38 };

export function budhaKendra(ahargana) {
  assertNonNegative('ahargana', ahargana);
  const A = ahargana * BUDHA_KENDRA_GUNAK.gunaka;
  const amsha = A / BUDHA_KENDRA_GUNAK.amshaDivisor;
  const kalaDeg = A / BUDHA_KENDRA_GUNAK.kalaDivisor / 60;
  const raw = A + amsha - kalaDeg;
  const deg = normalizeDegrees(raw);
  return { A, amshaDeg: amsha, kalaDeg, rawDeg: raw, deg, dms: degreesToDms(deg), rashi: rashiOf(deg) };
}

export const STATUS = 'PARTIAL';   // विधि पढ़ी; पुस्तक के अंतिम अंक से मिलान बाकी (OCR कमज़ोर)
