// गुरु का मध्यम — पुस्तक का पूरा उदाहरण (1925, मुद्रित पृ.15)
//
// पुस्तक के छपे अंक (520 dpi पर पढ़े):
//   १५२१ ÷ १२ = १२६ अं. ४५ क. ० वि.        → १५२१ ÷ ७० = २१ क. ४३ वि.
//   अंतर = १२६ अं. २३ क. १७ वि.             → ४ रा. ६ अं. २३ क. १७ वि.  (अहर्गणोत्पन्न गुरु)
//   ध्रुव ०।२६।१८।० को चक्र ८ से गुणा → ३।३०।२४
//   अहर्गणोत्पन्न गुरु में घटाया → ९।१५।५९।१७
//   क्षेपक ७।३।१६।० जोड़ा → ४।१९।१५।१७   (मध्यम गुरु)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { taraJanya } from '../src/madhyamadhikara/tara-janya.mjs';
import { dmsToDegrees, degreesToDms } from '../src/core/units.mjs';

const dms = (r, a, k, v = 0) => dmsToDegrees(r, a, k, v);

test('पृ.15 — अहर्गणोत्पन्न गुरु ४ रा. ६ अं. २३ क. १७ वि. (हमारा वही)', () => {
  const r = taraJanya('guru', 1521);
  const book = dms(4, 6, 23, 17);
  assert.ok(Math.abs(r.deg - book) < 2 / 3600, `हमारा ${r.deg.toFixed(6)} vs पुस्तक ${book.toFixed(6)}`);
});

test('पृ.15 — अंतिम चरण: ९।१५।५९।१७ + क्षेपक ७।३।१६।० = ४।१९।१५।१७ (पुस्तक का जोड़ सही है)', () => {
  const before = dms(9, 15, 59, 17);
  const kshepaka = dms(7, 3, 16, 0);
  const sum = before + kshepaka;                       // = १६।१९।१५।१७
  const book = dms(4, 19, 15, 17);
  assert.ok(Math.abs(((sum % 360) + 360) % 360 - book) < 1e-6,
    `जोड़ ${degreesToDms(sum).rashi}रा ${degreesToDms(sum).amsha}अं vs पुस्तक ४रा१९अं`);
});

test('पृ.15 — ध्रुव × चक्र की पंक्ति अभी नहीं मिली (खुला अंतर, दर्ज है)', () => {
  // पुस्तक: ४।६।२३।१७ में से (०।२६।१८ × ८ = ३।३०।२४) घटाकर ९।१५।५९।१७ लिखती है।
  // गणित: ४।६।२३।१७ − ३।३०।२४ = ४।२।५२।५३ — पुस्तक के ९।१५।५९।१७ से मेल नहीं।
  // यानी ध्रुव/चक्र की पंक्ति का पाठ या उसका क्रम अभी पक्का नहीं; इसलिए यहाँ जाँच नहीं, केवल दर्ज।
  const born = dms(4, 6, 23, 17), dhruvaChakra = dms(0, 26, 18, 0) * 8;
  const ours = born - dhruvaChakra;
  const book = dms(9, 15, 59, 17);
  assert.notEqual(Math.round(ours * 3600), Math.round(book * 3600),
    'यह टेस्ट तब टूटेगा जब पंक्ति सुलझ जाए — तब इसे बदलकर सही अभिकथन लिखें');
});
