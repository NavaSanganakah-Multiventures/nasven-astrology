import { test } from 'node:test';
import assert from 'node:assert/strict';
import { budhaKendra } from '../src/madhyamadhikara/budha-kendra.mjs';

test('पृ.14 — अहर्गण १५२१ × ३ = ४५६३ (पुस्तक का अंक)', () => {
  assert.equal(budhaKendra(1521).A, 4563);
});

test('मुद्रित पृ.14–15: 4563 ÷ 28 और मूल 1521 ÷ 38 कला, पूर्ण विकला', () => {
  const r = budhaKendra(1521);
  assert.ok(Math.abs(r.amshaDeg - (162 + 57 / 60 + 51 / 3600)) < 1e-9);
  assert.ok(Math.abs(r.kalaDeg - (40 / 60 + 1 / 3600)) < 1e-9);
  assert.deepEqual(r.dms, { rashi: 1, amsha: 15, kala: 17, vikala: 50 });
});

test('परिणाम ०–३६० में और परिमित', () => {
  const r = budhaKendra(1521);
  assert.ok(r.deg >= 0 && r.deg < 360);
});

test('सुरक्षा — अमान्य अहर्गण पर त्रुटि', () => {
  assert.throws(() => budhaKendra(-5), /ahargana/);
});
