// क्षेपक (ध्रुव) — ग्रहलाघव, मुद्रित पन्ना 20 (PDF 107) की सारणी
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KSEPAKA, KSEPAKA_BIJA, KSEPAKA_MODERN_1847, kshepaka, kshepakaDegrees, kshepakaFrom } from '../src/madhyamadhikara/kshepaka.mjs';
import { dmsToDegrees, degreesToDms } from '../src/core/units.mjs';

test('पृ.20 — सारणी के नौ क्षेपक जैसे छपे हैं', () => {
  const printed = {
    surya: [0, 1, 49, 11], chandra: [0, 3, 46, 11], chandraUchcha: [9, 2, 45, 0],
    rahu: [7, 2, 50, 0], mangala: [1, 25, 32, 0], budhaKendra: [4, 3, 27, 0],
    guru: [0, 26, 18, 0], shukraKendra: [1, 14, 2, 0], shani: [7, 15, 42, 0],
  };
  for (const [k, v] of Object.entries(printed)) {
    const g = kshepaka(k);
    assert.deepEqual([g.rashi, g.amsha, g.kala, g.vikala], v, k);
  }
});

test('पृ.20 — सूर्य की ध्रुवा ०।१।४९।११ = १.८१९७ अंश', () => {
  assert.ok(Math.abs(kshepakaDegrees('surya') - dmsToDegrees(0, 1, 49, 11)) < 1e-12);
  assert.ok(Math.abs(kshepakaDegrees('surya') - 1.819722) < 1e-5);
});

test('units — dms ↔ degrees एक-दूसरे के उलटे हैं', () => {
  for (const d of [0, 1.819722, 123.4567, 359.9999]) {
    const { rashi, amsha, kala, vikala } = degreesToDms(d);
    assert.ok(Math.abs(dmsToDegrees(rashi, amsha, kala, vikala) - d) < 1e-4, String(d));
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
