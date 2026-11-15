// क्षेपक (ध्रुव) — ग्रहलाघव, मुद्रित पन्ना 20 (PDF 107) की सारणी
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KSEPAKA, kshepaka, kshepakaDegrees } from '../src/madhyamadhikara/kshepaka.mjs';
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
