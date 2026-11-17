// ताराओं के मन्दोच्च व मन्दफल — पुस्तक (1925 पृ.38 व ५२) के अनुसार
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TARA_MANDOCHCHA, TARA_MANDA_ANKA, taraMandaPhala } from '../src/madhyamadhikara/tara-mandoccha.mjs';

test('मन्दोच्च पुस्तक जैसे — पृ.38: भौम ४, बुध ७, गुरु ६, शुक्र ३, शनि ८ राशि', () => {
  assert.equal(TARA_MANDOCHCHA.mangala, 120);
  assert.equal(TARA_MANDOCHCHA.budha, 210);
  assert.equal(TARA_MANDOCHCHA.guru, 180);
  assert.equal(TARA_MANDOCHCHA.shukra, 90);
  assert.equal(TARA_MANDOCHCHA.shani, 240);
});

test('बुध की मन्दांक सारणी — पृ.52 (Director से पुष्ट): ०, १२, २१, २८, ३३, ३५, ३६', () => {
  assert.deepEqual(TARA_MANDA_ANKA.budha, [0, 12, 21, 28, 33, 35, 36]);
  assert.equal(Math.max(...TARA_MANDA_ANKA.budha) / 10, 3.6);   // शिखर ३.६°
});

test('पाँचों ग्रहों की मन्दांक सारणी जुड़ी हैं', () => {
  for (const p of ['mangala', 'budha', 'guru', 'shukra', 'shani']) {
    assert.ok(Array.isArray(TARA_MANDA_ANKA[p]), p);
    assert.equal(TARA_MANDA_ANKA[p].length, 7, p);
  }
});

test('मन्दांक सारणियाँ पृ.38 के कोष्ठक से', () => {
  assert.deepEqual(TARA_MANDA_ANKA.guru, [0, 14, 27, 39, 48, 55, 57]);
  assert.deepEqual(TARA_MANDA_ANKA.shukra, [0, 6, 11, 13, 14, 15, 15]);
  assert.deepEqual(TARA_MANDA_ANKA.shani, [0, 19, 40, 60, 77, 89, 93]);
});

test('पृ.53 का उदाहरण: मध्यम ९रा१३अं१५क२०वि से मन्दफल का परिमाण ३अं१३क३२वि', () => {
  const spashta = 9 * 30 + 13 + 15 / 60 + 20 / 3600;      // २८३.२५६°
  const r = taraMandaPhala('mangala', spashta);
  const book = 3 + 13 / 60 + 32 / 3600;                    // ३.२२६°
  assert.ok(Math.abs(Math.abs(r.phala) - book) < 0.005, `हमारा ${r.phala.toFixed(4)} vs पुस्तक ${book.toFixed(4)}`);
  // केन्द्र १६३.२५६ (पहली छह राशि) → फल ऋण (पंचांग-पुष्ट परिपाठी)
  assert.ok(r.phala < 0);
});

test('केन्द्र = ग्रह − मन्दोच्च (पुस्तक: "शीघ्रफल दल स्पष्ट ग्रहमें घटा देय… वही मन्दकेन्द्र")', () => {
  const r = taraMandaPhala('mangala', 100);
  assert.equal(r.kendra, 340);     // १०० + ३६० − १२०
  // पृ.53 का उदाहरण: मध्यम ९/१३/१५/२० − मन्दोच्च १२० = १६३.२५६
  const m = 9 * 30 + 13 + 15 / 60 + 20 / 3600;
  assert.ok(Math.abs(taraMandaPhala("mangala", m).kendra - 163.2556) < 1e-3, String(taraMandaPhala("mangala", m).kendra));
});

test('हर ग्रह का मन्दफल उसकी सारणी के शिखर से अधिक नहीं', () => {
  for (const p of Object.keys(TARA_MANDA_ANKA)) {
    const peak = Math.max(...TARA_MANDA_ANKA[p]) / 10;
    let best = 0;
    for (let k = 0; k < 360; k += 1) best = Math.max(best, taraMandaPhala(p, k).phalaMagnitude);
    assert.ok(Math.abs(best - peak) < 1e-6, `${p}: ${best} vs ${peak}`);
  }
});

test('सुरक्षा — अज्ञात ग्रह पर स्पष्ट त्रुटि', () => {
  assert.throws(() => taraMandaPhala('rahu', 100), /मन्दोच्च नहीं जुड़ा/);
});
