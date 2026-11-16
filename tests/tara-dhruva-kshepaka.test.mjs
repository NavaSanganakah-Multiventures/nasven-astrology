// पाँच ताराओं के ध्रुव व क्षेपक — Director से पुष्ट अंकों के साथ मिलान
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dhruva } from '../src/madhyamadhikara/dhruva.mjs';
import { kshepakaFrom } from '../src/madhyamadhikara/kshepaka.mjs';

const KEY = { mangala: 'mangala', budha: 'budhaKendra', guru: 'guru', shukra: 'shukraKendra', shani: 'shani' };

test('ध्रुव (श्लोक-सारणी) — Director के अंकों से मेल', () => {
  assert.deepEqual(dhruva(KEY.mangala), { rashi: 1, amsha: 25, kala: 32, vikala: 0 });
  assert.deepEqual(dhruva(KEY.budha), { rashi: 4, amsha: 3, kala: 27, vikala: 0 });    // ०४।०३।२७
  assert.deepEqual(dhruva(KEY.guru), { rashi: 0, amsha: 26, kala: 18, vikala: 0 });     // ०।२६।१८
  assert.deepEqual(dhruva(KEY.shukra), { rashi: 1, amsha: 14, kala: 2, vikala: 0 });    // ०१।१४।०२
});

test('क्षेपक (आधुनिक १८४७ सारणी) — Director के अंकों से मेल', () => {
  assert.deepEqual(kshepakaFrom('modern1847', KEY.budha), { rashi: 8, amsha: 29, kala: 33, vikala: 0 });   // ८।२९।३३
  assert.deepEqual(kshepakaFrom('modern1847', KEY.shukra), { rashi: 7, amsha: 20, kala: 9, vikala: 0 });   // ७।२०।०९
});

test('बुध व शुक्र के क्षेपक दो सारणियों में अलग हैं — कौन-सी लें, यह दर्ज होना चाहिए', () => {
  const shlokaBudha = kshepakaFrom('shloka', KEY.budha);
  const modernBudha = kshepakaFrom('modern1847', KEY.budha);
  assert.notDeepEqual(shlokaBudha, modernBudha);
  // Director के अंक आधुनिक १८४७ सारणी से मिलते हैं
  assert.equal(modernBudha.rashi, 8);
  assert.equal(shlokaBudha.rashi, 4);
});
