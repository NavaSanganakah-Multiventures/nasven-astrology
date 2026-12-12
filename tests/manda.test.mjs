// मन्दकेन्द्र, भुजांश, मन्दफल — ग्रहलाघव, मुद्रित पन्ना 53–56
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mandaKendra, bhujamsha, mandaPhala, sphutaRavi, MANDOCCA_RAVI_DEG } from '../src/sphutadhikara/manda.mjs';

test('पृ.53 — सूर्य का मन्दोच्च ७८° है', () => {
  assert.equal(MANDOCCA_RAVI_DEG, 78);
});

test('मन्दकेन्द्र = ग्रह − मन्दोच्च (पृ.38 का पाठ, पृ.53 का उदाहरण)', () => {
  assert.equal(mandaKendra(300).kendra, 222);         // ३०० − ७८
  assert.equal(mandaKendra(100).kendra, 22);          // १०० − ७८
  assert.equal(mandaKendra(78).kendra, 0);
  // पृ.53 का मंगल-उदाहरण: मध्यम ९/१३/१५/२० − मन्दोच्च ४ राशि = ५/१३/१५/२०
  const mean = 9 * 30 + 13 + 15 / 60 + 20 / 3600;
  assert.ok(Math.abs(mandaKendra(mean, 120).kendra - (5 * 30 + 13 + 15 / 60 + 20 / 3600)) < 1e-9);
});

test('भुजांश ०–९० में, और चिह्न: पहली छह राशि में ऋण / आखिरी छह में धन (पंचांग-पुष्ट)', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);
  near(bhujamsha(42.8378).bhuja, 42.8378);
  assert.equal(bhujamsha(42.8378).sign, -1);
  near(bhujamsha(137.1622).bhuja, 42.8378);
  assert.equal(bhujamsha(137.1622).sign, -1);
  near(bhujamsha(222.8378).bhuja, 42.8378);
  assert.equal(bhujamsha(222.8378).sign, +1);
  near(bhujamsha(317.1622).bhuja, 42.8378);
  assert.equal(bhujamsha(317.1622).sign, +1);
});

test('पृ.54 — भुजांश ९० पर मन्दफल लगभग परम १२५/५७ (≈२.१९३°)', () => {
  const parama = 125 / 57;
  const r = mandaPhala(90);
  assert.ok(Math.abs(r.phala - parama) / parama < 0.01, `${r.phala} vs ${parama}`);
  assert.ok(r.phala > 2.1 && r.phala < 2.2, String(r.phala));
});

test('मन्दफल शून्य पर शून्य, और बढ़ते भुज के साथ बढ़ता है', () => {
  assert.equal(mandaPhala(0).phala, 0);
  let prev = -1;
  for (const b of [0, 15, 30, 45, 60, 75, 90]) {
    const p = mandaPhala(b).phala;
    assert.ok(p > prev, `bhuja ${b}`);
    prev = p;
  }
});

test('स्पष्ट रवि = मध्यम + चिह्न-सहित मन्दफल', () => {
  // ग्रह ३०० → केन्द्र २२२ (आखिरी छह) → धन
  const r = sphutaRavi(300);
  assert.ok(r.totalDeg > 300, String(r.totalDeg));
  // ग्रह १०० → केन्द्र २२ (पहली छह) → ऋण
  const q = sphutaRavi(100);
  assert.ok(q.totalDeg < 100, String(q.totalDeg));
});

test('स्पष्ट रवि सदा ०–३६० में (normalize) — पहले ३५९.९° पर ३६२° आ जाता था (debug 2026-12)', () => {
  for (let m = 0; m < 360; m += 3.7) {
    const t = sphutaRavi(m).totalDeg;
    assert.ok(t >= 0 && t < 360, `${m} → ${t}`);
  }
  const edge = sphutaRavi(359.9).totalDeg;
  assert.ok(edge >= 0 && edge < 360, String(edge));
});

test('ज्ञात अंतर — पृ.53–54 का हल किया उदाहरण अभी नहीं जोड़ा गया', { todo: 'स्कैन के मध्यवर्ती अंक भरोसे से नहीं पढ़े गए; ४०० dpi पर दोबारा पढ़कर उदाहरण-मिलान करना है' }, () => {
  assert.fail('TODO');
});

test('दिशा-रक्षक — केन्द्र सदा ग्रह − मन्दोच्च (पृ.38)', () => {
  assert.equal(mandaKendra(300).kendra, 222);
  assert.equal(mandaKendra(50).kendra, 332);          // ५० + ३६० − ७८
  assert.equal(mandaKendra(78).kendra, 0);
  assert.equal(bhujamsha(28).sign, -1);
  assert.equal(bhujamsha(138).sign, -1);
  assert.equal(bhujamsha(222).sign, +1);
});

test('धनात्मक विधि — ग्रह छोटा हो तो ग्रह में ३६० जोड़कर घटाओ (ऋण अंकगणित नहीं)', () => {
  assert.equal(mandaKendra(300, 78).kendra, 300 - 78);            // २२२
  assert.equal(mandaKendra(50, 78).kendra, (50 + 360) - 78);      // ३३२
  assert.equal(mandaKendra(78, 78).kendra, 0);
  // हर स्थिति में ०–३६० में, और कभी ऋणात्मक नहीं
  for (let m = 0; m < 360; m += 7) {
    const k = mandaKendra(m, 78).kendra;
    assert.ok(k >= 0 && k < 360, `${m} → ${k}`);
  }
});
