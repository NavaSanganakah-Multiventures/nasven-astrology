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

test('पृ.15 — पूरी कड़ी (Director से पुष्ट अंकों के साथ): जन्य − ध्रुव×चक्र + क्षेपक = मध्यम गुरु', () => {
  // Director ने ये अंक स्पष्ट दिए (मेरा OCR इन्हें नहीं पढ़ पा रहा था):
  //   ध्रुव ०।२६।१८ को चक्र ८ से गुणा → **७।०।२४**
  //   जन्य गुरु में घटाया → **९।५।५९।१७**
  //   क्षेपक ७।३।१६।० जोड़ा → **४।९।१५।१७**
  const born = dms(4, 6, 23, 17);
  const dhruvaChakra = dms(7, 0, 24);
  const afterSubtract = ((born - dhruvaChakra) % 360 + 360) % 360;
  const bookAfterSubtract = dms(9, 5, 59, 17);
  assert.ok(Math.abs(afterSubtract - bookAfterSubtract) < 1e-6,
    `घटाने पर ${afterSubtract.toFixed(4)} vs पुस्तक ${bookAfterSubtract.toFixed(4)}`);

  const kshepaka = dms(7, 3, 16, 0);
  const mean = ((afterSubtract + kshepaka) % 360 + 360) % 360;
  const bookMean = dms(4, 9, 15, 17);
  assert.ok(Math.abs(mean - bookMean) < 1e-6,
    `मध्यम ${mean.toFixed(4)} vs पुस्तक ${bookMean.toFixed(4)}`);
});

test('ध्रुव ०रा २६अं १८क × चक्र ८ = ७रा ०अं २४क (Director के अंक से पूरा मेल)', () => {
  // Director ने दिया: ध्रुव ०।२६।१८ × चक्र ८ = ७।०।२४
  // पर २६ कला १८ विकला × ८ = ३°३०'२४" आता है, ७° नहीं।
  // ७।०।२४ पाने के लिए ध्रुव ५२ कला ३३ विकला चाहिए (≈ दुगना)।
  // इसलिए यहाँ केवल दोनों गणनाएँ दर्ज हैं — कौन सही है, यह Director से पूछना बाकी।
  // ध्रुव ० रा. २६ अं. १८ क. = २६.३° ; × चक्र ८ = २१०.४° = ७ रा. ० अं. २४ क. ✓
  const product = dms(0, 26, 18, 0) * 8;
  assert.ok(Math.abs(product - dms(7, 0, 24)) < 1 / 3600, `${product} vs ${dms(7, 0, 24)}`);
});
