// ताराओं का शीघ्रफल — पुस्तक की सारणी व विधि (आकाश से तुलना नहीं, किताब के आधार पर)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { taraShighraPhala, taraShighraKendra, taraSphuta, SHIGHRA_TABLES } from '../src/madhyamadhikara/tara-shighra.mjs';
import { SHIGHRA_ANKA, phalaFromTable180 } from '../src/madhyamadhikara/anka-table.mjs';

test('पाँचों तारे जुड़े हैं', () => {
  assert.deepEqual(SHIGHRA_TABLES.sort(), ['budha', 'guru', 'mangala', 'shani', 'shukra']);
});

test('केन्द्र ०° और १८०° पर शीघ्रफल ० (सारणी के सिरे)', () => {
  for (const p of SHIGHRA_TABLES) {
    assert.ok(Math.abs(taraShighraPhala(p, 0).phala) < 1e-9, p);
    assert.ok(Math.abs(taraShighraPhala(p, 180).phala) < 1e-9, p);
  }
});

test('सारणी का शिखर (किसी भी केन्द्र पर) पुस्तक जैसा मिलता है', () => {
  // शिखर ९०° पर नहीं है — बुध का शिखर १०५°–१२०° के बीच है, इसलिए पूरे ०°–१८०° पर खोजते हैं
  const peak = p => Math.max(...SHIGHRA_ANKA[p]) / 10;
  for (const p of SHIGHRA_TABLES) {
    let best = 0;
    for (let k = 0; k <= 180; k += 1) best = Math.max(best, taraShighraPhala(p, k).phalaMagnitude);
    assert.ok(Math.abs(best - peak(p)) < 1e-6, `${p}: ${best.toFixed(2)} vs ${peak(p)}`);
  }
});

test('चिह्न: मेषादि (०–१८०°) धन, तुलादि (१८०–३६०°) ऋण', () => {
  assert.ok(taraShighraPhala('mangala', 45).phala > 0);
  assert.ok(taraShighraPhala('mangala', 315).phala < 0);
});

test('सुरक्षा — अज्ञात ग्रह पर स्पष्ट त्रुटि', () => {
  assert.throws(() => taraShighraPhala('rahu', 45), /अज्ञात ग्रह/);
});

// --- क्रम (पृ.51 की टीका): केन्द्र = मध्यम रवि − मध्यम ग्रह ---
test('शीघ्र-केन्द्र = मध्यम रवि − मध्यम ग्रह (पुस्तक का शब्द: "मध्यम रवि में मध्यम ग्रह घटा देय")', () => {
  assert.equal(taraShighraKendra(200, 50), 150);
  assert.equal(taraShighraKendra(50, 200), 210);   // ऋणात्मक नहीं, ०–३६० में
});

test('स्पष्ट तारा = (मध्यम + मन्दफल) + शीघ्रफल — और केन्द्र मध्यम से ही बनता है', () => {
  const r = taraSphuta('mangala', 100, 200, 5);      // मध्यम १००, रवि २००, मन्दफल +५
  assert.equal(r.mandaSanskrta, 105);
  assert.equal(r.kendra, 100);                       // २०० − १०० (मन्द-संस्कृत १०५ से नहीं!)
  const expectSh = taraShighraPhala('mangala', 100).phala;
  assert.ok(Math.abs(r.shighraPhala - expectSh) < 1e-9);
  assert.ok(Math.abs(r.sphuta - ((105 + expectSh) % 360 + 360) % 360) < 1e-9);
});

test('बुध/शुक्र का शीघ्र-केन्द्र विलोम (ग्रह − रवि) — debug 2026-12', () => {
  for (const p of ['budha', 'shukra']) {
    const r = taraSphuta(p, 100, 200, 5);
    assert.equal(r.kendra, 260); // 100 − 200 → 260 (रवि−ग्रह = 100 नहीं)
  }
  const m = taraSphuta('mangala', 100, 200, 5);
  assert.equal(m.kendra, 100);   // बाह्य: रवि − ग्रह
});

test('मन्दफल बदलने से शीघ्र-केन्द्र नहीं बदलता (पुस्तक का क्रम)', () => {
  const a = taraSphuta('mangala', 100, 200, 5);
  const b = taraSphuta('mangala', 100, 200, -5);
  assert.equal(a.kendra, b.kendra);
  assert.notEqual(a.sphuta, b.sphuta);
});

test('ऋणात्मक कोण मुड़ जाता है (अस्वीकार नहीं), पर असंख्य/NaN अस्वीकार', () => {
  assert.equal(taraShighraKendra(50, 200), 210);          // ५० − २०० = −१५० → २१०
  assert.throws(() => taraShighraKendra(NaN, 100), /अमान्य/);
  assert.throws(() => taraShighraKendra(100, Infinity), /अमान्य/);
});

test('phalaFromTable180 अमान्य scale अस्वीकार करता है', () => {
  const t = SHIGHRA_ANKA.shani;
  assert.throws(() => phalaFromTable180(45, t, 0), /scale/);
  assert.throws(() => phalaFromTable180(45, t, -5), /scale/);
});

// --- पुस्तक का पूरा उदाहरण (मुद्रित पृ.39–40): मध्यम रवि १रा४अं१३क४२वि, मध्यम मंगल ९रा२९अं५५क१३वि ---
test('पृ.39 उदाहरण: शीघ्र-केन्द्र = ३ रा. ४ अं. १८ क. २९ वि. (पुस्तक का अंक)', () => {
  const ravi = 1 * 30 + 4 + 13 / 60 + 42 / 3600;      // ३४.२२८°
  const mangal = 9 * 30 + 29 + 55 / 60 + 13 / 3600;   // २९९.९२°
  const k = taraShighraKendra(ravi, mangal);
  const book = 3 * 30 + 4 + 18 / 60 + 29 / 3600;      // ९४.३०८°
  assert.ok(Math.abs(k - book) < 0.001, `हमारा ${k.toFixed(3)} vs पुस्तक ${book.toFixed(3)}`);
});

test('पृ.39 उदाहरण: केन्द्र ९४.३१° पर लब्धि ६, अङ्क ३२५ व ३६५, अंतर ४० — और फल ~३३.६°', () => {
  const k = 3 * 30 + 4 + 18 / 60 + 29 / 3600;
  const r = phalaFromTable180(k, SHIGHRA_ANKA.mangala);
  assert.equal(r.idx, 6);                        // ६०°–७५°... नहीं, ९०°–१०५° का खाना
  assert.deepEqual(r.ankaUsed, [325, 365]);      // पुस्तक: "छठा शीघ्राङ्क ३२५… सातवाँ ३६५… अन्तर ४०"
  assert.ok(r.phala > 33 && r.phala < 34.5, String(r.phala));
});
