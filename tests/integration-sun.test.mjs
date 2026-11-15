// ग्रहलाघव की पूरी श्रृंखला: अहर्गण → ब्रह्मतुल्य अहर्गण → मध्यम सूर्य → मन्दफल → स्पष्ट सूर्य
// और उसकी तुलना आधुनिक ephemeris से (लाहिरी निरयण) — दोनों पक्ष ग्रहलाघव के ही नियमों से।
//
// सुधार-क्रम (Director की पकड़ के बाद):
//  1. पहले यहाँ रोमक/पञ्चसिद्धान्तिका का अहर्गण ५५५७७१ डाला गया था — वह गलत ग्रन्थ था, हटाया।
//  2. फिर ग्रहलाघव का अहर्गण ३३८ डाला, पर उससे मध्यम सूर्य ३३३° आया — क्योंकि वर्षों का भार चक्र उठाता है।
//  3. अब पृ.13 का श्लोक ४–५ लगाया: ब्रह्मतुल्य अहर्गण = (अहर्गण + १२३१३१३) + चक्र × ४०१६।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ahargana } from '../src/core/ahargana.mjs';
import { brahmaTulyaAhargana } from '../src/madhyamadhikara/brahma-tulya.mjs';
import { SURYA_GATI_DEG, madhyamaSuryaBudhaShukra } from '../src/madhyamadhikara/surya-budha-shukra.mjs';
import { sphutaRavi } from '../src/sphutadhikara/manda.mjs';
import { kshepakaDegrees } from '../src/madhyamadhikara/kshepaka.mjs';

// 15-11-2026, सूर्योदय, सुथलिया — शक १९४८, कार्तिक शुक्ल षष्ठी, चैत्रादि गतमास ८
const A = ahargana({ shaka: 1948, gataMasa: 8, gataTithi: 6 });
const BT = brahmaTulyaAhargana({ ahargana: A.ahargana, chakra: A.chakra });
const MADHYA = (BT.total * SURYA_GATI_DEG) % 360;
const SPHUTA = sphutaRavi(MADHYA);
const ENGINE_TRUE_SUN = 208.449;    // आधुनिक इंजन, निरयण (लाहिरी), उसी सूर्योदय पर

test('अहर्गण ३३८, चक्र ४६ → ब्रह्मतुल्य अहर्गण १४१६३८७', () => {
  assert.equal(A.ahargana, 338);
  assert.equal(A.chakra, 46);
  assert.equal(BT.total, 1416387);
});

test('मध्यम सूर्य = ब्रह्मतुल्य अहर्गण × ५९\'८" → २०८.०८°', () => {
  assert.ok(Math.abs(MADHYA - 208.077) < 0.01, String(MADHYA));
});

test('स्पष्ट सूर्य (ग्रहलाघव) ≈ २०७.७०°', () => {
  assert.ok(Math.abs((SPHUTA.totalDeg % 360) - 207.696) < 0.01, String(SPHUTA.totalDeg % 360));
});

test('आधुनिक ephemeris से अंतर १.५° के भीतर — ०.७५°', () => {
  let diff = Math.abs(((SPHUTA.totalDeg % 360) - ENGINE_TRUE_SUN + 540) % 360 - 180);
  assert.ok(diff < 1.5, `अंतर ${diff.toFixed(3)}°`);
  assert.ok(diff < 1.0, `अंतर ${diff.toFixed(3)}° (अपेक्षा १° से कम)`);
});

test('क्षेपक ब्रह्मतुल्य मार्ग में नहीं जोड़ा जाता — जोड़ने पर ११° बिगड़ता है', () => {
  // खेमराज 1925 पृ.24 का सूर्य-क्षेपक ११।१९।४१ = ३४९.६८° है, यानी शक १४४२ के समय की स्थिति।
  // वह *युग-आधारित* मार्ग (चक्र × ४०१६ + अहर्गण) का संस्कार है; ब्रह्मतुल्य मार्ग में १२३१३१३
  // पहले ही वह काम कर देता है। इसलिए यहाँ जोड़ने पर फल बिगड़ता है — यह जान-बूझकर दर्ज है।
  const withKs = sphutaRavi((MADHYA + kshepakaDegrees('surya')) % 360);
  assert.ok(Math.abs((withKs.totalDeg % 360) - 197.001) < 0.05, String(withKs.totalDeg % 360));
  const diff = Math.abs(((withKs.totalDeg % 360) - ENGINE_TRUE_SUN + 540) % 360 - 180);
  assert.ok(diff > 10, 'क्षेपक जोड़ने पर अंतर १०° से अधिक हो जाता है');
});

test('पृ.28–29 की ÷७०/÷१५० विधि बड़े पैमाने पर नहीं चलती (यह छोटी अहर्गण की लघु-विधि है)', () => {
  const shortcut = madhyamaSuryaBudhaShukra(BT.total).totalDeg % 360;
  assert.ok(Math.abs(shortcut - 275.52) < 0.05, String(shortcut));
  // अंतर ६७° — क्योंकि उस विधि की दर (०.९८५६०३) और ५९'८" (०.९८५५५६) में सूक्ष्म अंतर है,
  // जो १४ लाख दिनों पर ६७° बन जाता है। इसलिए ब्रह्मतुल्य पैमाने पर सीधी गति ही लगानी होगी।
});
