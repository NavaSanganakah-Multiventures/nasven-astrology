// मन्दकेन्द्र, भुजांश, मन्दफल — ग्रहलाघव, मुद्रित पन्ना 53–56
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mandaKendra, bhujamsha, mandaPhala, sphutaRavi, sphutaChandra, chandraMandaPhala, MANDOCCA_RAVI_DEG } from '../src/sphutadhikara/manda.mjs';
import { dmsToDegrees, degreesToDms } from '../src/core/units.mjs';

const near = (a, b, tol = 2 / 3600) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);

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

// ── 1925 खेमराज संस्कैन के हल किए उदाहरण (docs/28) ──────────────────────────
// यही वे गवाह हैं जिनसे 2-04/2-05 IMPLEMENTED हुए: सूत्र ही नहीं, पुस्तक के *अपने अंक* विकला तक मिलते हैं।

test('खेमराज पृ.20–21 — सूर्य का हल किया उदाहरण, विकला तक', () => {
  // “रविका मन्दोच्च २ रा. १८ अं., इसमें मध्यम रवि १ रा. ४ अं. १३ क. ४२ वि. घटाया … केन्द्र १ रा. १३ अं. ४६ क. १८ वि.”
  const madhya = dmsToDegrees(1, 4, 13, 42);
  const r = sphutaRavi(madhya, 78);
  near(r.bhuja, dmsToDegrees(0, 43, 46, 18));      // पुस्तक: भुज ४३ अं. ४६ क. १८ वि.
  assert.equal(r.sign, +1);                        // पुस्तक: “मेषादि छः राशिके भीतर है इस कारण धन”
  near(r.phala, dmsToDegrees(0, 1, 30, 28));       // पुस्तक: मन्दफल १ अं. ३० क. २८ वि.
  const d = degreesToDms(r.totalDeg);              // पुस्तक: मन्दस्पष्ट रवि १ रा. ५ अं. ४४ क. १० वि.
  assert.deepEqual([d.rashi, d.amsha, d.kala, d.vikala], [1, 5, 44, 10]);
});

test('खेमराज पृ.26–27 — चन्द्र का हल किया उदाहरण, विकला तक', () => {
  // “चन्द्रोच्च १० रा. १४ अं. ५४ क. ४२ वि. में विफलसंस्कृत चन्द्र ६ रा. १९ अं. ४२ क. १७ वि. घटाया”
  const r = sphutaChandra(dmsToDegrees(6, 19, 42, 17), dmsToDegrees(10, 14, 54, 42));
  near(r.bhuja, dmsToDegrees(0, 64, 47, 34));      // पुस्तक: भुज ६४ अं. ४७ क. ३४ वि.
  assert.equal(r.sign, +1);                        // पुस्तक: धन
  near(r.phala, dmsToDegrees(0, 4, 32, 37));       // पुस्तक: मन्दफल ४ अं. ३२ क. ३७ वि.
  const d = degreesToDms(r.totalDeg);              // पुस्तक: स्पष्ट चन्द्र ६ रा. २४ अं. १४ क. ५४ वि.
  assert.deepEqual([d.rashi, d.amsha, d.kala], [6, 24, 14]);
  assert.ok(Math.abs(d.vikala - 54) <= 2, `vikala ${d.vikala}`);
});

test('चन्द्र का सूत्र अपना है (k = भुज/६, भाजक ५६ − P/२०), और परम ५ अंश देता है', () => {
  const p = chandraMandaPhala(90);
  assert.equal(p.k, 15);
  assert.equal(p.P, 225);
  assert.equal(p.denominator, 44.75);
  assert.ok(Math.abs(p.phala - 5) < 0.05, String(p.phala));
  assert.equal(chandraMandaPhala(0).phala, 0);
});

test('सूर्य और चन्द्र का मन्दफल अलग है — चन्द्र का परम (५°) सूर्य (२.१८°) से बड़ा', () => {
  assert.ok(chandraMandaPhala(90).phala > mandaPhala(90).phala * 2);
});

test('स्पष्ट रवि सदा ०–३६० में (normalize) — पहले ३५९.९° पर ३६२° आ जाता था (debug 2026-12)', () => {
  for (let m = 0; m < 360; m += 3.7) {
    const t = sphutaRavi(m).totalDeg;
    assert.ok(t >= 0 && t < 360, `${m} → ${t}`);
  }
  const edge = sphutaRavi(359.9).totalDeg;
  assert.ok(edge >= 0 && edge < 360, String(edge));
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
