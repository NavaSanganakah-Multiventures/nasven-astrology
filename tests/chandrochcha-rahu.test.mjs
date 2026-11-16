// चन्द्रोच्च व राहु — ग्रहलाघव, मुद्रित पन्ना 33
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { madhyamaChandraUchcha, madhyamaRahu, CHANDROCHCHA_GATI_DEG, RAHU_GATI_DEG } from '../src/madhyamadhikara/chandrochcha-rahu.mjs';
import { kshepakaDegrees } from '../src/madhyamadhikara/kshepaka.mjs';

test('पृ.33 — राहु का नियम (१/१९ + १/४५ कला) पुस्तक की गति ०।३।१०।४८ से मिलता है', () => {
  const printed = 3 / 60 + 10 / 3600 + 48 / 216000;   // ०।३।१०।४८
  assert.ok(Math.abs(RAHU_GATI_DEG - printed) < 2e-6, `rule ${RAHU_GATI_DEG} vs printed ${printed}`);
});

test('पृ.33 — चन्द्रोच्च की गति (१/९ + १/७० कला) ≈ ०.१११३५ अंश/दिन', () => {
  assert.ok(Math.abs(CHANDROCHCHA_GATI_DEG - 0.111349) < 1e-5, String(CHANDROCHCHA_GATI_DEG));
});

test('चन्द्रोच्च — अहर्गण × नियम = प्रति-दिन गति (बड़े अहर्गण पर भी)', () => {
  for (const A of [100, 3328, 50000]) {
    assert.ok(Math.abs(madhyamaChandraUchcha(A).totalDeg / A - CHANDROCHCHA_GATI_DEG) < 1e-12);
  }
});

test('राहु — चक्र ० पर क्षेपक जुड़ता है और फल 0–360 में रहता है', () => {
  const r = madhyamaRahu({ ahargana: 0 });
  assert.ok(Math.abs(r.totalDeg - kshepakaDegrees('rahu')) < 1e-9);
  for (const A of [0, 1, 500, 3328, 200000]) {
    const x = madhyamaRahu({ ahargana: A, chakra: 41 });
    assert.ok(x.totalDeg >= 0, `A=${A}`);
    assert.ok(x.rashi >= 0 && x.rashi <= 11, `A=${A} rashi=${x.rashi}`);
  }
});

test('राहु — नियम: (क्षेपक − ध्रुव×चक्र) में से yuti घटाओ (वक्री)', () => {
  const r = madhyamaRahu({ ahargana: 303, chakra: 46 });
  // ध्रुव ७।२।५० = २१२.८३३३ × ४६ → ७०.३३३३
  assert.ok(Math.abs(r.dhruvaChakraDeg - 70.3333333) < 1e-6, String(r.dhruvaChakraDeg));
  // क्षेपक २७.६३३३ − ७०.३३३३ = ३१७.३०
  assert.ok(Math.abs(r.kshepakaMinusDhruva - 317.3) < 1e-6, String(r.kshepakaMinusDhruva));
  // Director का वास्तविक राहु १०रा १अं १४क ≈ ३०१.२३ — हमारा ३०१.२४ (आधा कला के भीतर)
  assert.ok(Math.abs(r.totalDeg - 301.234) < 0.02, String(r.totalDeg));
  // केतु = राहु + १८०
  assert.ok(Math.abs(((r.totalDeg + 180) % 360) - r.ketuDeg) < 1e-9);
  // परिणाम सदा ०–३६० में
  assert.ok(r.totalDeg >= 0 && r.totalDeg < 360);
});

test('सुरक्षा — अमान्य अहर्गण पर स्पष्ट त्रुटि', () => {
  assert.throws(() => madhyamaChandraUchcha(-1), /ahargana/);
  assert.throws(() => madhyamaRahu({ ahargana: NaN }), /ahargana/);
});
