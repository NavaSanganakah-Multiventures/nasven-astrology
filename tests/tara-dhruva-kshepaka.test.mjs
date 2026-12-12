// पाँच ताराओं के ध्रुव व क्षेपक — Director से पुष्ट अंकों के साथ मिलान
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dhruva, dhruvaSanskarita, dhruvaSanskaritaTimesChakra, DHRUVA_SANSKARA, chakraFromAhargana, chakraFromShaka, DAYS_PER_CHAKRA, SHAKA_EPOCH } from '../src/madhyamadhikara/dhruva.mjs';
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

// --- संस्कार पहले, चक्र से गुणा बाद में (Director की पुष्टि) ---
test('बुध ध्रुव ४।३।२७ में +० कला ४ विकला → ४।३।२७।४', () => {
  assert.deepEqual(DHRUVA_SANSKARA.budhaKendra, { kala: 0, vikala: 4 });
  const d = dhruvaSanskarita('budhaKendra');
  assert.deepEqual([d.rashi, d.amsha, d.kala, d.vikala], [4, 3, 27, 4]);
});

test('शुक्र ध्रुव १।१४।२ में −२ कला → १।१४।०', () => {
  assert.deepEqual(DHRUVA_SANSKARA.shukraKendra, { kala: -2, vikala: 0 });
  const d = dhruvaSanskarita('shukraKendra');
  assert.deepEqual([d.rashi, d.amsha, d.kala, d.vikala], [1, 14, 0, 0]);
});

test('संस्कार गुणा से पहले लगता है — (ध्रुव + संस्कार) × चक्र, ध्रुव × चक्र + संस्कार नहीं', () => {
  const withSanskarFirst = dhruvaSanskaritaTimesChakra('shukraKendra', 8);
  const base = dhruva('shukraKendra');
  const baseDeg = (base.rashi * 30 + base.amsha + base.kala / 60 + base.vikala / 3600) * 8;
  // अंतर = संस्कार × चक्र = (−२ कला) × ८ = −१६ कला
  const diff = withSanskarFirst.productDeg - baseDeg;
  assert.ok(Math.abs(diff - (-2 / 60) * 8) < 1e-9, String(diff * 60));
});

test('बाकी ग्रहों पर कोई संस्कार नहीं', () => {
  const d = dhruvaSanskarita('guru');
  assert.equal(d.sanskara, null);
  assert.deepEqual([d.rashi, d.amsha, d.kala, d.vikala], [0, 26, 18, 0]);
});

// --- चक्र अहर्गण से निकलता है (Director का संकेत) ---
test('११ वर्ष = एक चक्र ≈ ४०१७.८५ दिन', () => {
  assert.ok(Math.abs(DAYS_PER_CHAKRA - 4017.84) < 0.05, String(DAYS_PER_CHAKRA));
});

test('चक्र = floor(अहर्गण ÷ ४०१७.८५) — स्थिर नहीं, अहर्गण से', () => {
  assert.equal(chakraFromAhargana(0), 0);
  assert.equal(chakraFromAhargana(4000), 0);
  assert.equal(chakraFromAhargana(4018), 1);
  assert.equal(chakraFromAhargana(32143), 8);
  assert.equal(chakraFromAhargana(36161), 9);
});

test('✅ पुस्तक के गुरु-उदाहरण का चक्र ८ अब बनता है — शक १५२१ से (Director का नियम)', () => {
  // Director: चक्र = ceil((शक − १४४२) ÷ ११)
  // शक १५२१ → ७९ ÷ ११ = ७.१८ → ceil = ८ ✓ — पुस्तक के उदाहरण का चक्र
  assert.equal(SHAKA_EPOCH, 1442);
  assert.equal(chakraFromShaka(1521), 8);
  // और यह अहर्गण-नियम से भी मेल खाता है: शक १५२१ का अहर्गण ≈ ३२,००० → चक्र ८
  assert.equal(chakraFromAhargana(32458), 8);
});

test('चक्र की सीमाएँ — शक १४४२ पर ०, १४५३ पर १, १५३० पर ८', () => {
  assert.equal(chakraFromShaka(1442), 0);
  assert.equal(chakraFromShaka(1453), 1);
  assert.equal(chakraFromShaka(1530), 8);
});

test('सुरक्षा — युग से पहले का शक अस्वीकार', () => {
  assert.throws(() => chakraFromShaka(1440), /युग/);
  assert.throws(() => chakraFromShaka(NaN), /अमान्य शक/);
});

test('सुरक्षा — अमान्य अहर्गण पर त्रुटि', () => {
  assert.throws(() => chakraFromAhargana(-1), /अमान्य कुल दिन/);   // debug 2026-12: argument अब कुल-दिन है (doc देखें)
  assert.throws(() => chakraFromAhargana(NaN), /अमान्य कुल दिन/);
});
