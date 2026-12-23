// पुरानी गति और 3328 regression अलग; पुष्ट खेमराज 1925 उदाहरण मुद्रित पृ.12 नीचे है।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { madhyamaChandra, chandraGatiFromRule, CHANDRA_GATI_DEG } from '../src/madhyamadhikara/chandra.mjs';

test('पुराना गति मान — चन्द्र की मध्यमा गति १३।१०।३४।५१ = १३.१७६३४७ अंश', () => {
  assert.ok(Math.abs(CHANDRA_GATI_DEG - 13.176347) < 1e-5, String(CHANDRA_GATI_DEG));
});

test('पुराना regression — नियम (१४ − १४/१७ − १/१४० कला) से वही गति निकलती है', () => {
  assert.ok(Math.abs(chandraGatiFromRule() - CHANDRA_GATI_DEG) < 5e-5,
    `rule ${chandraGatiFromRule()} vs gati ${CHANDRA_GATI_DEG}`);
});

test('पुराना regression — बड़े अहर्गण पर भी प्रति-दिन गति वही रहती है', () => {
  for (const A of [1000, 3328, 100000]) {
    const g = madhyamaChandra(A).totalDeg / A;
    assert.ok(Math.abs(g - CHANDRA_GATI_DEG) < 5e-5, `A=${A} g=${g}`);
  }
});

test('चन्द्र की गति सूर्य से लगभग १३.३७ गुनी है (सामान्य ज्ञान की जाँच)', () => {
  assert.ok(CHANDRA_GATI_DEG / (59 / 60 + 8 / 3600) > 13.3);
});

test('अहर्गण ० पर मध्यम चन्द्र ०', () => {
  assert.equal(madhyamaChandra(0).totalDeg, 0);
});

test('सुरक्षा — अमान्य अहर्गण पर स्पष्ट त्रुटि (NaN चुपचाप नहीं)', () => {
  assert.throws(() => madhyamaChandra(), /ahargana/);
  assert.throws(() => madhyamaChandra(NaN), /ahargana/);
  assert.throws(() => madhyamaChandra(-5), /ahargana/);
  assert.throws(() => madhyamaChandra('100'), /ahargana/);
});

test('सुरक्षा — rashi सदा 0–11 में रहता है', () => {
  for (const A of [0, 1, 30, 1000, 3328, 100000]) {
    const r = madhyamaChandra(A);
    assert.ok(r.rashi >= 0 && r.rashi <= 11, `A=${A} rashi=${r.rashi}`);
    assert.ok(r.rashis >= 0, `A=${A} rashis=${r.rashis}`);
  }
});

// --- पृ.30 का हल किया उदाहरण (अहर्गण ३३२८), चन्द्र-साधन ---
import { madhyamaChandra as mc } from '../src/madhyamadhikara/chandra.mjs';

test('पुराना regression — ३३२८ × १४ = ४६५९२, और ४६५९२ ÷ १७ = २७४० अंश ४२ कला २१ विकला', () => {
  assert.equal(3328 * 14, 46592);                                   // "अहर्गण ३३२८ को १४ से गुणा करने से ४६५९२"
  const q = 46592 / 17;                                             // २७४०।४२।२१ (पुस्तक का अंक)
  assert.equal(Math.floor(q), 2740);
  assert.equal(Math.floor((q - 2740) * 60), 42);
  assert.ok(Math.abs(((q - 2740) * 60 - 42) * 60 - 21) < 1, String(((q - 2740) * 60 - 42) * 60));
});

test('पुराना regression — दूसरा घटाव २३ कला ४५ विकला है (यानी भाजक १४०, १५० नहीं)', () => {
  const with140 = 3328 / 140;                                       // २३।४५–४६ — पुस्तक का अंक २३।४५
  assert.equal(Math.floor(with140), 23);
  assert.ok(Math.abs((with140 - 23) * 60 - 45) < 2, String((with140 - 23) * 60));
  const with150 = 3328 / 150;                                       // २२।११ — मिलता नहीं
  assert.notEqual(Math.floor(with150), 23);
});

test('3328 legacy regression: actual full-vikala arithmetic, not a 1925 printed example', () => {
  const r=mc(3328);
  assert.equal(Math.round(r.totalDeg*3600),43850*3600+53*60+53);
  assert.deepEqual(r.dms,{rashi:9,amsha:20,kala:53,vikala:53});
});

// --- प्रमाणित 232-पृष्ठ खेमराज 1925, मुद्रित पृ.12 (PDF पृ.28) का उदाहरण ---
import { madhyamaFromParts } from '../src/madhyamadhikara/dhruva.mjs';
test('पृ.12 — अहर्गण 1521: अहर्गणोत्पन्न चन्द्र 8।1।13।52', () => {
  const r = madhyamaChandra(1521);
  assert.equal(Math.round(r.totalDeg*3600),21294*3600-4509317-651);
  assert.deepEqual(r.dms, { rashi: 8, amsha: 1, kala: 13, vikala: 52 });
  assert.equal(r.rashis, 668);
});
test('पृ.12 — चक्र 8, ध्रुव व क्षेपक संस्कार से मध्यम चन्द्र 6।20।10।24', () => {
  const r = madhyamaChandra(1521);
  const result = madhyamaFromParts({ aharganaBornDeg: r.totalDeg % 360, planet: 'chandra', chakra: 8 });
  assert.deepEqual(result.dms, { rashi: 6, amsha: 20, kala: 10, vikala: 24 });
});
