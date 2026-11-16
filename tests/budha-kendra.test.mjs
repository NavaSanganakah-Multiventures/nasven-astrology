import { test } from 'node:test';
import assert from 'node:assert/strict';
import { budhaKendra } from '../src/madhyamadhikara/budha-kendra.mjs';

test('पृ.14 — अहर्गण १५२१ × ३ = ४५६३ (पुस्तक का अंक)', () => {
  assert.equal(budhaKendra(1521).A, 4563);
});

test('अंशादि = A ÷ २८ और कलादि = A ÷ ३८ (पुस्तक का क्रम: जोड़ना व घटाना)', () => {
  const r = budhaKendra(1521);
  assert.ok(Math.abs(r.amshaDeg - 4563 / 28) < 1e-9);
  assert.ok(Math.abs(r.kalaDeg - 4563 / 38 / 60) < 1e-9);
  assert.ok(Math.abs(r.rawDeg - (4563 + 4563 / 28 - 4563 / 38 / 60)) < 1e-9);
});

test('परिणाम ०–३६० में और परिमित', () => {
  const r = budhaKendra(1521);
  assert.ok(r.deg >= 0 && r.deg < 360);
});

test('सुरक्षा — अमान्य अहर्गण पर त्रुटि', () => {
  assert.throws(() => budhaKendra(-5), /ahargana/);
});
