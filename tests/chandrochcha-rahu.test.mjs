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

test('राहु — क्षेपक स्थिर योग है, चक्र के साथ नहीं बढ़ता (दोष सुधारा)', () => {
  const a = madhyamaRahu({ ahargana: 1000, chakra: 0 });
  const b = madhyamaRahu({ ahargana: 1000, chakra: 46 });
  // चक्र बदलने से परिणाम नहीं बदलना चाहिए — क्षेपक स्थिर है
  assert.ok(Math.abs(a.totalDeg - b.totalDeg) < 1e-9, `${a.totalDeg} vs ${b.totalDeg}`);
  // और परिणाम सदा ०–३६० में
  assert.ok(a.totalDeg >= 0 && a.totalDeg < 360);
});

test('सुरक्षा — अमान्य अहर्गण पर स्पष्ट त्रुटि', () => {
  assert.throws(() => madhyamaChandraUchcha(-1), /ahargana/);
  assert.throws(() => madhyamaRahu({ ahargana: NaN }), /ahargana/);
});
