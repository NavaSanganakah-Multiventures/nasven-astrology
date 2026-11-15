// मध्यम चन्द्र — ग्रहलाघव, मुद्रित पन्ना 27
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { madhyamaChandra, chandraGatiFromRule, CHANDRA_GATI_DEG } from '../src/madhyamadhikara/chandra.mjs';

test('पृ.27 — चन्द्र की मध्यमा गति १३।१०।३४।५१ = १३.१७६३४७ अंश', () => {
  assert.ok(Math.abs(CHANDRA_GATI_DEG - 13.176347) < 1e-5, String(CHANDRA_GATI_DEG));
});

test('पृ.27 — नियम (१४ − १४/१७ − १/१४० कला) से वही गति निकलती है', () => {
  assert.ok(Math.abs(chandraGatiFromRule() - CHANDRA_GATI_DEG) < 5e-5,
    `rule ${chandraGatiFromRule()} vs gati ${CHANDRA_GATI_DEG}`);
});

test('पृ.27 — बड़े अहर्गण पर भी प्रति-दिन गति वही रहती है', () => {
  for (const A of [1000, 3328, 100000]) {
    const g = madhyamaChandra(A).totalDeg / A;
    assert.ok(Math.abs(g - CHANDRA_GATI_DEG) < 5e-5, `A=${A} g=${g}`);
  }
});

test('चन्द्र की गति सूर्य से लगभग १३.३७ गुनी है (सामान्य ज्ञान की जाँच)', () => {
  assert.ok(CHANDRA_GATI_DEG / (59 / 60 + 8 / 3600) > 13.3);
});

test('अहर्गण ० पर मध्यम चन्द्र ०', () => {
  assert.equal(madhyamaChandra(0).totalDeg, 0);
});

test('सुरक्षा — अमान्य अहर्गण पर स्पष्ट त्रुटि (NaN चुपचाप नहीं)', () => {
  assert.throws(() => madhyamaChandra(), /ahargana/);
  assert.throws(() => madhyamaChandra(NaN), /ahargana/);
  assert.throws(() => madhyamaChandra(-5), /ahargana/);
  assert.throws(() => madhyamaChandra('100'), /ahargana/);
});

test('सुरक्षा — rashi सदा 0–11 में रहता है', () => {
  for (const A of [0, 1, 30, 1000, 3328, 100000]) {
    const r = madhyamaChandra(A);
    assert.ok(r.rashi >= 0 && r.rashi <= 11, `A=${A} rashi=${r.rashi}`);
    assert.ok(r.rashis >= 0, `A=${A} rashis=${r.rashis}`);
  }
});

// --- पृ.30 का हल किया उदाहरण (अहर्गण ३३२८), चन्द्र-साधन ---
import { madhyamaChandra as mc } from '../src/madhyamadhikara/chandra.mjs';

test('पृ.30 — ३३२८ × १४ = ४६५९२, और ४६५९२ ÷ १७ = २७४० अंश ४२ कला २१ विकला', () => {
  assert.equal(3328 * 14, 46592);                                   // "अहर्गण ३३२८ को १४ से गुणा करने से ४६५९२"
  const q = 46592 / 17;                                             // २७४०।४२।२१ (पुस्तक का अंक)
  assert.equal(Math.floor(q), 2740);
  assert.equal(Math.floor((q - 2740) * 60), 42);
  assert.ok(Math.abs(((q - 2740) * 60 - 42) * 60 - 21) < 1, String(((q - 2740) * 60 - 42) * 60));
});

test('पृ.30 — दूसरा घटाव २३ कला ४५ विकला है (यानी भाजक १४०, १५० नहीं)', () => {
  const with140 = 3328 / 140;                                       // २३।४५–४६ — पुस्तक का अंक २३।४५
  assert.equal(Math.floor(with140), 23);
  assert.ok(Math.abs((with140 - 23) * 60 - 45) < 2, String((with140 - 23) * 60));
  const with150 = 3328 / 150;                                       // २२।११ — मिलता नहीं
  assert.notEqual(Math.floor(with150), 23);
});

test('ज्ञात अंतर — पृ.30 का अंतिम अंक ४३८५१।५३।३६ में एक अंश की भूल है', { todo: 'पुस्तक ने कला-विकला घटाते समय अंश उधार नहीं लिया; सही ४३८५०।५३।३६ है' }, () => {
  const r = mc(3328);
  assert.equal(Math.floor(r.totalDeg), 43851);
});

// --- 1925 खेमराज संस्करण (पृ.27) का हल किया उदाहरण, अहर्गण १५२१ ---
test('पृ.27 (1925 खेमराज) — अहर्गण १५२१: १४×१५२१ = २१२९४; ÷१७ घटाकर; ÷१४० कला घटाकर २००४१ अंश १३ कला', () => {
  // "अहर्गण १५२१ को १४ से गुणा किया तो २१२९४ … १७ भाग देने से … १२५२ अंश ३५ कला १७ विकला को घटाया …
  //  २००४१ अंश २४ कला ४२ विकला शेष रहा … १४० भाग देकर … १० कला ५१ विकला … घटाया … २००४१।१३।५५"
  assert.equal(14 * 1521, 21294);
  const r = madhyamaChandra(1521);
  assert.ok(Math.abs(r.totalDeg - 20041.2307) < 0.01, String(r.totalDeg));
  const rem = r.totalDeg - 20041;
  assert.equal(Math.floor(rem * 60), 13);                       // १३ कला
  // विकला: हमारा ५०.५, और सही घटाव का फल ५१ है (नीचे टिप्पणी)। सहनशीलता १.५ विकला — कसी हुई।
  const vikala = (rem * 60 - 13) * 60;
  assert.ok(Math.abs(vikala - 51) < 1.5, String(vikala));
  // पुस्तक यहाँ १३।५५ छापती है, पर २००४१।२४।४२ में से १०।५१ घटाने पर ४२−५१ के लिए एक कला उधार लेनी
  // पड़ती है: १०२−५१ = ५१ विकला, और कला २३−१० = १३ → १३।५१। यानी पुस्तक का ५५ वही "उधार न लेने" की
  // भूल है जो पृ.30 (MLBD) पर मिली थी। इसलिए यहाँ ५१ सही है, ५५ नहीं।
});

test('पृ.27 (1925) — पुस्तक का "६ राशि" अंक OCR/छपाई की भूल है; सही ६६८ राशि = ८ राशि', () => {
  const r = madhyamaChandra(1521);
  assert.equal(r.rashis, 668);          // कुल राशियाँ
  assert.equal(r.rashi, 8);             // ६६८ mod १२
});
