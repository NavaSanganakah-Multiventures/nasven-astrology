// मन्दकेन्द्र, भुजांश, मन्दफल — ग्रहलाघव, मुद्रित पन्ना 53–56
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mandaKendra, bhujamsha, mandaPhala, sphutaRavi, MANDOCCA_RAVI_DEG } from '../src/sphutadhikara/manda.mjs';

test('पृ.53 — सूर्य का मन्दोच्च ७८° है', () => {
  assert.equal(MANDOCCA_RAVI_DEG, 78);
});

test('मन्दकेन्द्र = मन्दोच्च − ग्रह (पुस्तक की परिपाठी, तारों जैसी)', () => {
  assert.equal(mandaKendra(300).kendra, 138);         // ७८ − ३०० = −२२२ → १३८
  assert.equal(mandaKendra(100).kendra, 338);         // ७८ − १०० = −२२ → ३३८
  assert.equal(mandaKendra(78).kendra, 0);
});

test('पृ.53 — भुजांश ०–९० में, और मेषादि धन / तुलादि ऋण', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);
  near(bhujamsha(42.8378).bhuja, 42.8378);
  assert.equal(bhujamsha(42.8378).sign, +1);
  near(bhujamsha(137.1622).bhuja, 42.8378);
  assert.equal(bhujamsha(137.1622).sign, +1);
  near(bhujamsha(222.8378).bhuja, 42.8378);
  assert.equal(bhujamsha(222.8378).sign, -1);
  near(bhujamsha(317.1622).bhuja, 42.8378);
  assert.equal(bhujamsha(317.1622).sign, -1);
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
  // ग्रह मन्दोच्च से आगे (३०० > ७८) → केन्द्र १३८ → भुज ४२, मेषादि → धन
  const r = sphutaRavi(300);
  assert.ok(r.totalDeg > 300, String(r.totalDeg));
  // ग्रह मन्दोच्च से पीछे (१००) → केन्द्र ३३८ → भुज २२, तुलादि → ऋण
  const q = sphutaRavi(100);
  assert.ok(q.totalDeg < 100, String(q.totalDeg));
});

test('ज्ञात अंतर — पृ.53–54 का हल किया उदाहरण अभी नहीं जोड़ा गया', { todo: 'स्कैन के मध्यवर्ती अंक भरोसे से नहीं पढ़े गए; ४०० dpi पर दोबारा पढ़कर उदाहरण-मिलान करना है' }, () => {
  assert.fail('TODO');
});

test('दिशा-रक्षक — केन्द्र सदा मन्दोच्च − ग्रह (उलटा कभी नहीं)', () => {
  // ग्रह ३००, मन्दोच्च ७८ → ७८ − ३०० = −२२२ → १३८ (उलटी दिशा में २२२ होता, जो गलत है)
  assert.equal(mandaKendra(300).kendra, 138);
  // ग्रह मन्दोच्च से पीछे (५०) → ७८ − ५० = २८
  assert.equal(mandaKendra(50).kendra, 28);
  // मन्दोच्च पर ही → ०
  assert.equal(mandaKendra(78).kendra, 0);
  // चिह्न: केन्द्र ०–१८० में धन, १८०–३६० में ऋण
  assert.equal(bhujamsha(28).sign, +1);
  assert.equal(bhujamsha(138).sign, +1);
  assert.equal(bhujamsha(222).sign, -1);
});

test('धनात्मक विधि — ग्रह बड़ा हो तो मन्दोच्च में ३६० जोड़कर घटाओ (ऋण अंकगणित नहीं)', () => {
  // Director: "360 डिग्री 78 में जोड़ देंगे… गणित की क्रिया माइनस में नहीं जाती"
  assert.equal(mandaKendra(300, 78).kendra, (78 + 360) - 300);   // १३८
  assert.equal(mandaKendra(50, 78).kendra, 78 - 50);              // २८
  assert.equal(mandaKendra(78, 78).kendra, 0);
  // हर स्थिति में ०–३६० में, और कभी ऋणात्मक नहीं
  for (let m = 0; m < 360; m += 7) {
    const k = mandaKendra(m, 78).kendra;
    assert.ok(k >= 0 && k < 360, `${m} → ${k}`);
  }
});
