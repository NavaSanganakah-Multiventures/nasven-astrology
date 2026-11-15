// मध्यम गुरु व शनि — ग्रहलाघव, मुद्रित पन्ना 38 व 40–41
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { madhyamaGuru, madhyamaShani, GURU_GATI_DEG, SHANI_GATI_DEG } from '../src/madhyamadhikara/guru-shani.mjs';

test('पृ.38 — गुरु (गण १५२१): १५२१/१२ = १२६।४५, १५२१/७० कला = २१।४३, अन्तर १२६।२३।१७', () => {
  const r = madhyamaGuru(1521);
  assert.equal(Math.floor(r.amshaDeg), 126);
  assert.equal(Math.floor((r.amshaDeg - 126) * 60), 45);
  const kala = r.kalaDeg * 60;
  assert.equal(Math.floor(kala), 21);
  assert.ok(Math.abs(kala - 21 - 43 / 60) < 0.02, String(kala));
  assert.equal(Math.floor(r.totalDeg), 126);
  assert.equal(Math.floor((r.totalDeg - 126) * 60), 23);
});

test('पृ.38 — गुरु की नियम-जनित गति ०.०८३१ अंश/दिन (ज्ञात ४\'५९")', () => {
  assert.ok(Math.abs(GURU_GATI_DEG - (4 / 60 + 59 / 3600)) < 1e-4, String(GURU_GATI_DEG));
});

test('पृ.40 — शनि (गण ३३२८): ३३२८/३० = ११०।५६, ३३२८/१५६ कला = २१।२०, योग १११।१७।२०', () => {
  const r = madhyamaShani(3328);
  assert.equal(Math.floor(r.amshaDeg), 110);
  assert.equal(Math.floor((r.amshaDeg - 110) * 60), 56);
  const kala = r.kalaDeg * 60;
  assert.equal(Math.floor(kala), 21);
  assert.ok(Math.abs(kala - 21 - 20 / 60) < 0.02, String(kala));
  assert.equal(Math.floor(r.totalDeg), 111);
  assert.equal(Math.floor((r.totalDeg - 111) * 60), 17);
  assert.equal(r.rashi, 3);      // १११ अंश = ३ राशि २१ अंश
});

test('पृ.41 — शनि की नियम-जनित गति ०.०३३४४ अंश/दिन (ज्ञात २\'१" = ०.०३३६)', () => {
  assert.ok(Math.abs(SHANI_GATI_DEG - 0.03344) < 5e-5, String(SHANI_GATI_DEG));
  assert.ok(Math.abs(SHANI_GATI_DEG - (2 / 60 + 1 / 3600)) < 2e-4);
});

test('सुरक्षा — अमान्य अहर्गण पर स्पष्ट त्रुटि', () => {
  assert.throws(() => madhyamaGuru(-1), /ahargana/);
  assert.throws(() => madhyamaShani(NaN), /ahargana/);
});

test('अहर्गण ० पर दोनों शून्य (निचली सीमा)', () => {
  for (const [name, fn] of [['guru', madhyamaGuru], ['shani', madhyamaShani]]) {
    const r = fn(0);
    assert.equal(r.totalDeg, 0, name);
    assert.equal(r.rashis, 0, name);
    assert.equal(r.rashi, 0, name);
    assert.deepEqual(r.dms, { rashi: 0, amsha: 0, kala: 0, vikala: 0 }, name);
  }
});

test('बड़े अहर्गण पर rashis (कुल) और rashi (०–११) में संबंध बना रहता है', () => {
  for (const A of [4332, 10765, 20000, 100000]) {
    for (const [name, fn] of [['guru', madhyamaGuru], ['shani', madhyamaShani]]) {
      const r = fn(A);
      assert.equal(r.rashi, r.rashis % 12, `${name} A=${A}`);           // और चिह्न उसी का शेष
      assert.ok(r.rashi >= 0 && r.rashi <= 11, `${name} A=${A} rashi=${r.rashi}`);
    }
  }
});
