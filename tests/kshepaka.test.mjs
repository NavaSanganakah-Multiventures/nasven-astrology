// क्षेपक (ध्रुव) — ग्रहलाघव, मुद्रित पन्ना 20 (PDF 107) की सारणी
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KSEPAKA, KSEPAKA_BIJA, KSEPAKA_MODERN_1847, kshepaka, kshepakaDegrees, kshepakaFrom } from '../src/madhyamadhikara/kshepaka.mjs';
// ध्यान: डिफ़ॉल्ट सारणी अब 'khemraj' (1925, पृ.24) है। यहाँ जो टेस्ट MLBD पृ.20 की श्लोक-सारणी के हैं,
// वे सारणी को स्पष्ट रूप से देते हैं।
import { dmsToDegrees, degreesToDms } from '../src/core/units.mjs';

test('MLBD पृ.20 (श्लोक-सारणी) — नौ क्षेपक जैसे छपे हैं', () => {
  const printed = {
    surya: [0, 1, 49, 11], chandra: [0, 3, 46, 11], chandraUchcha: [9, 2, 45, 0],
    rahu: [7, 2, 50, 0], mangala: [1, 25, 32, 0], budhaKendra: [4, 3, 27, 0],
    guru: [0, 26, 18, 0], shukraKendra: [1, 14, 2, 0], shani: [7, 15, 42, 0],
  };
  for (const [k, v] of Object.entries(printed)) {
    const g = kshepakaFrom('shloka', k);
    assert.deepEqual([g.rashi, g.amsha, g.kala, g.vikala], v, k);
  }
});

test('MLBD पृ.20 — सूर्य की ध्रुवा ०।१।४९।११ = १.८१९७ अंश', () => {
  assert.ok(Math.abs(kshepakaDegrees('surya', 'shloka') - dmsToDegrees(0, 1, 49, 11)) < 1e-12);
  assert.ok(Math.abs(kshepakaDegrees('surya', 'shloka') - 1.819722) < 1e-5);
});

test('units — dms ↔ degrees एक-दूसरे के उलटे हैं (वृत्तीय अंतर, १ विकला = ०.०००२७८° तक)', () => {
  // विकला पूर्णांक में दिया जाता है, इसलिए अधिकतम त्रुटि आधा विकला (≈0.000139°) है
  for (const d of [0, 1.819722, 123.4567, 359.9999, 89.5, 270.25]) {
    const { rashi, amsha, kala, vikala } = degreesToDms(d);
    const back = dmsToDegrees(rashi, amsha, kala, vikala);
    let diff = Math.abs(back - d) % 360;
    if (diff > 180) diff = 360 - diff;          // 0° और 360° एक ही हैं
    assert.ok(diff < 1e-3, `${d} → ${back}`);
  }
});

test('पृ.21 — बीज संस्कृत ध्रुव चक्र की सारणी जैसी छपी है', () => {
  const printed = {
    surya: [0, 1, 38, 25], chandra: [0, 3, 35, 29], chandraUchcha: [9, 2, 35, 57],
    rahu: [7, 2, 39, 54], mangala: [1, 25, 19, 47], budhaKendra: [4, 3, 0, 1],
    guru: [0, 25, 9, 2], shukraKendra: [1, 15, 41, 24], shani: [7, 15, 28, 24],
  };
  for (const [k, v] of Object.entries(printed)) {
    const g = kshepakaFrom('bija', k);
    assert.deepEqual([g.rashi, g.amsha, g.kala, g.vikala], v, k);
  }
});

test('पृ.22 — शके १८४७ के नवीन गणित की सारणी जैसी छपी है', () => {
  const printed = {
    surya: [11, 19, 41, 0], chandra: [11, 19, 6, 0], chandraUchcha: [5, 17, 33, 0],
    rahu: [0, 27, 38, 0], mangala: [10, 7, 8, 0], budhaKendra: [8, 29, 33, 0],
    guru: [7, 2, 16, 0], shukraKendra: [7, 20, 9, 0], shani: [9, 15, 21, 0],
  };
  for (const [k, v] of Object.entries(printed)) {
    const g = kshepakaFrom('modern1847', k);
    assert.deepEqual([g.rashi, g.amsha, g.kala, g.vikala], v, k);
  }
});

test('तीनों सारणियाँ एक-दूसरे से भिन्न हैं (यह जानना ज़रूरी है)', () => {
  assert.notDeepEqual(KSEPAKA.surya, KSEPAKA_BIJA.surya);
  assert.notDeepEqual(KSEPAKA.surya, KSEPAKA_MODERN_1847.surya);
});

test('units — कोई घटक सीमा से बाहर नहीं (vikala 0–59, kala 0–59, amsha 0–29, rashi 0–11)', () => {
  const edge = [0, 29.999999, 59.99999999, 89.9999999, 179.9999999, 269.9999999, 359.9999999, 360, 719.9999999, -0.0000001];
  const many = [...edge];
  for (let i = 0; i < 2000; i++) many.push(Math.random() * 720 - 360);
  for (const d of many) {
    const { rashi, amsha, kala, vikala } = degreesToDms(d);
    assert.ok(rashi >= 0 && rashi <= 11, `rashi ${rashi} @ ${d}`);
    assert.ok(amsha >= 0 && amsha <= 29, `amsha ${amsha} @ ${d}`);
    assert.ok(kala >= 0 && kala <= 59, `kala ${kala} @ ${d}`);
    assert.ok(vikala >= 0 && vikala <= 59, `vikala ${vikala} @ ${d}`);
  }
});

test('units — 29.999999 अंश ०।२९।५९।६० नहीं, बल्कि १।०।०।० के निकट होना चाहिए', () => {
  const r = degreesToDms(29.999999);
  assert.equal(r.vikala < 60, true);
  // सन्निकटन से 30 अंश पूरे हो जाते हैं, इसलिए राशि 1, अंश 0
  assert.deepEqual([r.rashi, r.amsha, r.kala, r.vikala], [1, 0, 0, 0]);
});
