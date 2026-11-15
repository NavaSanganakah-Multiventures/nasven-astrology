// मध्यम शुक्रकेन्द्र — ग्रहलाघव, मुद्रित पन्ना 38–39
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { madhyamaShukraKendra, SHUKRA_KENDRA_GATI_DEG } from '../src/madhyamadhikara/shukra-kendra.mjs';

test('पृ.39 — ३ × ३३२८ = ९९८४; ÷५ = १९९६।४८ और ÷१८१ = ५५।९', () => {
  const r = madhyamaShukraKendra(3328);
  assert.equal(Math.floor(r.pancha), 1996);
  assert.ok(Math.abs((r.pancha - 1996) * 60 - 48) < 1e-6, String((r.pancha - 1996) * 60));
  assert.equal(Math.floor(r.ekashityadhika), 55);
  assert.ok(Math.abs((r.ekashityadhika - 55) * 60 - 9) < 2, String((r.ekashityadhika - 55) * 60));
});

test('पृ.39 — दोनों फलों का योग २०५१ अंश (अंशों में, कला में नहीं)', () => {
  const r = madhyamaShukraKendra(3328);
  assert.equal(Math.floor(r.totalDeg), 2051);
  const m = (r.totalDeg - 2051) * 60;
  assert.ok(Math.abs(m - 57) < 2, String(m));    // २०५१।५७
});

test('पृ.39 — नियम-जनित गति ०.६१६५७५ अंश/दिन, उपपत्ति के ३६\'५९" के निकट', () => {
  const printed = 36 / 60 + 59 / 3600;           // ३६'५९"
  assert.ok(Math.abs(SHUKRA_KENDRA_GATI_DEG - printed) < 5e-4,
    `rule ${SHUKRA_KENDRA_GATI_DEG} vs printed ${printed}`);
});

test('सुरक्षा — अमान्य अहर्गण पर स्पष्ट त्रुटि', () => {
  assert.throws(() => madhyamaShukraKendra(-1), /ahargana/);
  assert.throws(() => madhyamaShukraKendra(NaN), /ahargana/);
});
