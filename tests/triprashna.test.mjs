// त्रिप्रश्नाधिकार — ग्रहलाघव 1925, मुद्रित पृ.116–123 (इस भाग में PDF = मुद्रित + 12)
// हर अपेक्षित अंक पन्ने से पढ़ा गया है (docs/29)।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LANKA_UDAYA_PAL, AYANAMSHA_EXAMPLE_DEG,
  udayaManam, dinamana, sayanaFromNirayana, nirayanaFromSayana,
} from '../src/triprashna/udaya.mjs';
import { dmsToDegrees } from '../src/core/units.mjs';

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`);

test('पृ.116 श्लोक १: लङ्कोदय — मेष २७८, वृष २९९, मिथुन ३२३; कर्कादि उलटे; तुलादि भी', () => {
  assert.deepEqual(LANKA_UDAYA_PAL, [278, 299, 323, 323, 299, 278, 278, 299, 323, 323, 299, 278]);
  // पहले छह का जोड़ १८०० पल = ३० घटी (आधा दिन) — पन्ने के अंकों से
  assert.equal(LANKA_UDAYA_PAL.slice(0, 6).reduce((a, b) => a + b, 0), 1800);
  assert.equal(LANKA_UDAYA_PAL.reduce((a, b) => a + b, 0), 3600);
});

test('पृ.118: चरदल ५७,४६,१९,१९,४६,५७ → उदय २२१,२५३,३०४,३४२,३४५,३३५ (दूसरा छह उलटा)', () => {
  const got = udayaManam([57, 46, 19, 19, 46, 57]);
  assert.deepEqual(got, [221, 253, 304, 342, 345, 335, 335, 345, 342, 304, 253, 221]);
});

test('पृ.123: दिनार्ध = १५ ± चर/६० — चर ९५ पल से दिनमान ३३।१० (उत्तर)', () => {
  near(dinamana(95, { uttaraGola: true }), 33 + 10 / 60);
  // दक्षिण गोल में उतना ही घटता है: २६।५०
  near(dinamana(95, { uttaraGola: false }), 26 + 50 / 60);
  near(dinamana(0), 30);
});

test('पृ.121: निरयण लग्न ३।६।२।३७ + अयनांश १८।१० = सायन ३।२४।१२।३७', () => {
  const nirayana = dmsToDegrees(3, 6, 2, 37);
  const sayana = dmsToDegrees(3, 24, 12, 37);
  near(AYANAMSHA_EXAMPLE_DEG, dmsToDegrees(0, 18, 10));
  near(sayanaFromNirayana(nirayana, AYANAMSHA_EXAMPLE_DEG), sayana);
  near(nirayanaFromSayana(sayana, AYANAMSHA_EXAMPLE_DEG), nirayana);
});

test('अमान्य इनपुट पर स्पष्ट त्रुटि', () => {
  assert.throws(() => udayaManam([1, 2, 3]), /छह/);
  assert.throws(() => udayaManam([1, 2, 3, 4, 5, -6]), /अऋणात्मक/);
  assert.throws(() => dinamana(NaN), /परिमित/);
  assert.throws(() => sayanaFromNirayana(10, NaN), /परिमित/);
});
