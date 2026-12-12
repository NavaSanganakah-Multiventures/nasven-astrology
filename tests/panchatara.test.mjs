// पञ्चतारास्पष्टीकरणाधिकार — ग्रहलाघव 1925, मुद्रित पृ.88–94 (PDF = मुद्रित + १३)
// हर अपेक्षित अङ्क पन्ने से पढ़ा गया है; जो पढ़ा नहीं जा सका वह यहाँ दावा नहीं किया गया।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  TARA_PLANETS, BAHYA_TARA, PARAMA_SHIGHRA_PHALA,
  shighrochcha, shighraKendra, shighraPhala, mandaPhalaTara, dwitiyaShighraPhala, sphutaTara,
} from '../src/panchatara/shighra.mjs';
import { SHIGHRA_ANKA } from '../src/madhyamadhikara/anka-table.mjs';
import { taraChain } from '../src/madhyamadhikara/tara-chain.mjs';

// पृ.88–89 की सारणियाँ (श्लोक १–५) — ०° से १८०° तक १५° के चरण पर, दसवें अंश में
const BOOK_TABLES = {
  mangala: [0, 58, 117, 174, 228, 279, 325, 365, 393, 400, 368, 249, 0],
  budha:   [0, 41, 81, 117, 150, 178, 199, 212, 212, 195, 155, 89, 0],
  guru:    [0, 25, 47, 68, 89, 98, 106, 108, 102, 89, 66, 36, 0],
  shukra:  [0, 60, 126, 186, 246, 302, 354, 402, 420, 461, 483, 326, 0],
  shani:   [0, 15, 28, 39, 48, 54, 57, 53, 45, 33, 18, 8, 0],
};

test('पृ.88–89: पाँचों सारणियाँ १३ अङ्कों की, ०°–१८०° तक १५° चरण पर', () => {
  for (const p of TARA_PLANETS) {
    assert.equal(SHIGHRA_ANKA[p].length, 13, `${p}: ${SHIGHRA_ANKA[p].length}`);
    assert.deepEqual(SHIGHRA_ANKA[p], BOOK_TABLES[p], p);
  }
});

test('पृ.88–89: १५° के प्रत्येक खाने पर सारणी का अङ्क सीधे मिलता है (कोई अंतर्वेशन नहीं)', () => {
  for (const p of TARA_PLANETS) {
    for (let i = 0; i < 13; i++) {
      const got = shighraPhala(p, i * 15).phalaMagnitude;
      const want = BOOK_TABLES[p][i] / 10;
      assert.ok(Math.abs(got - want) < 1e-9, `${p} ${i * 15}°: ${got} vs ${want}`);
    }
  }
});

test('पृ.91: परम शीघ्रफल सारणी के शिखर से मिलता है (मङ्गल, बुध, गुरु, शनि)', () => {
  // शुक्र यहाँ नहीं — उसकी सारणी का शिखर ४८.३° है और टीका का परम ४६°६' (दोनों में अंतर,
  // docs/28-panchatara-1925.md में दर्ज; पन्ना दोबारा पढ़ना बाकी है)।
  for (const p of ['mangala', 'budha', 'guru', 'shani']) {
    const peak = Math.max(...BOOK_TABLES[p]) / 10;
    assert.ok(Math.abs(peak - PARAMA_SHIGHRA_PHALA[p]) < 1e-9, `${p}: ${peak} vs ${PARAMA_SHIGHRA_PHALA[p]}`);
  }
});

test('पृ.91–92: शीघ्रोच्च — बाह्यों का मध्यम रवि, बुध-शुक्र का स्वयं ग्रह', () => {
  assert.deepEqual(BAHYA_TARA, ['mangala', 'guru', 'shani']);
  const o = { madhyamaRavi: 100, madhyamaGraha: 40 };
  for (const p of BAHYA_TARA) assert.equal(shighrochcha(p, o).uchcha, 100);
  for (const p of ['budha', 'shukra']) assert.equal(shighrochcha(p, o).uchcha, 40);
});

test('पृ.91–92: केन्द्र की दिशा — मङ्गल/गुरु/शनि = रवि − ग्रह, बुध/शुक्र = ग्रह − रवि', () => {
  const o = { madhyamaRavi: 100, madhyamaGraha: 40 };
  assert.equal(shighraKendra('mangala', o).kendra, 60);
  assert.equal(shighraKendra('guru', o).kendra, 60);
  assert.equal(shighraKendra('shani', o).kendra, 60);
  assert.equal(shighraKendra('budha', o).kendra, 300);   // ४० − १०० = −६० → ३००
  assert.equal(shighraKendra('shukra', o).kendra, 300);
});

test('पृ.92: चिह्न — मेषादि (०–१८०°) धन, तुलादि (१८०–३६०°) ऋण', () => {
  assert.ok(shighraPhala('guru', 45).phala > 0);
  assert.ok(shighraPhala('guru', 200).phala < 0);
  assert.equal(shighraPhala('guru', 45).phala, -shighraPhala('guru', 315).phala);
});

test('पृ.92: मन्दांक सारणियाँ — मङ्गल ०,२९,५७,८५,१०९,१२४,१३०; बुध ०,१२,२१,२८,३३,३५,३६', () => {
  const o = { madhyamaRavi: 0, madhyamaGraha: 0 };
  for (const [i, v] of [0, 29, 57, 85, 109, 124, 130].entries()) {
    const kendra = 120 + i * 15;                       // मन्दोच्च ४ राशि = १२०°
    const got = mandaPhalaTara('mangala', kendra).phalaMagnitude;
    assert.ok(Math.abs(got - v / 10) < 1e-9, `मङ्गल ${i}: ${got} vs ${v / 10}`);
  }
  for (const [i, v] of [0, 12, 21, 28, 33, 35, 36].entries()) {
    const got = mandaPhalaTara('budha', 210 + i * 15).phalaMagnitude;   // मन्दोच्च ७ राशि = २१०°
    assert.ok(Math.abs(got - v / 10) < 1e-9, `बुध ${i}: ${got} vs ${v / 10}`);
  }
  assert.ok(o);
});

test('सुरक्षा — दूसरा argument छूटे तो destructure TypeError नहीं, स्पष्ट त्रुटि (debug 2026-12)', () => {
  assert.throws(() => shighrochcha('guru'), /परिमित/);
  assert.throws(() => shighraKendra('guru', null), /परिमित/);
  assert.throws(() => dwitiyaShighraPhala('guru'), /परिमित/);
});

test('mandaPhalaTara — कुंजी uchcha है (ochcha नहीं, debug 2026-12)', () => {
  const r = mandaPhalaTara('mangala', 120);
  assert.equal(r.uchcha, 120);
  assert.equal(r.ochcha, undefined);
});

test('पृ.94 श्लोक १०: कड़ी — आधा शीघ्र, पूरा मन्द, फिर पूरा द्वितीय शीघ्र', () => {
  const r = dwitiyaShighraPhala('guru', { madhyamaRavi: 204.61, madhyamaGraha: 120.5 });
  // पहला शीघ्रफल आधा ही जुड़ता है
  assert.ok(Math.abs(r.withHalf - (120.5 + r.shighra1 / 2)) < 1e-9);
  // मन्दफल मध्यम पर पूरा जुड़ता है (आधे-शीघ्र वाली स्थिति पर नहीं — पृ.96 का गुरु-उदाहरण)
  assert.ok(Math.abs(r.mandaSanskrta - (120.5 + r.mandaPhala)) < 1e-9);
  // दृक्केन्द्र = प्रथम शीघ्रकेन्द्र − मन्दफल (पृ.96 की टीका)
  assert.ok(Math.abs(r.kendra2 - ((r.kendra1 - r.mandaPhala + 360) % 360)) < 1e-9);
  // अंतिम स्पष्ट = मन्द-संस्कृत + **पूरा** द्वितीय शीघ्रफल ("शेष-आधा" का शब्दार्थ यहाँ नहीं)
  assert.ok(Math.abs(r.sphuta - ((r.mandaSanskrta + r.shighra2 + 360) % 360)) < 1e-9);
});

test('पृ.95–96: गुरु का हल किया उदाहरण — शक १५३०, अहर्गण २३८ (1925 खेमराज)', () => {
  const D = (r, a, k = 0, v = 0) => r * 30 + a + k / 60 + v / 3600;
  const amp = (got, want) => {
    let d = Math.abs((((got - want) % 360) + 360) % 360);
    if (d > 180) d = 360 - d;
    return d * 60;                     // कला (arcmin)
  };
  const close = (got, want, tolArcmin, label) =>
    assert.ok(amp(got, want) <= tolArcmin, `${label}: ${got} vs ${want} (${amp(got, want).toFixed(1)}')`);

  const r = dwitiyaShighraPhala('guru', {
    madhyamaRavi: D(1, 4, 13, 42),
    madhyamaGraha: D(4, 8, 15, 17),
  });

  close(r.kendra1, D(8, 25, 58, 25), 0.5, 'प्रथम शीघ्रकेन्द्र');
  assert.ok(r.shighra1 < 0, 'प्रथम शीघ्रफल ऋण (तुलादि)');
  close(Math.abs(r.shighra1), D(0, 10, 39, 13), 0.5, 'प्रथम शीघ्रफल');
  close(r.withHalf, D(4, 2, 55, 41), 0.5, 'आधे शीघ्र के साथ');
  // पुस्तक मन्दकेन्द्र विपरीत दिशा से लेती है (मन्दोच्च − ग्रह), इसलिए वह हमारा पूरक है
  close((360 - r.mandaKendra) % 360, D(1, 27, 4, 19), 0.5, 'मन्दकेन्द्र (पूरक)');
  close(r.mandaPhala, D(0, 4, 37, 27), 0.5, 'मन्दफल');
  close(r.mandaSanskrta, D(4, 12, 52, 44), 0.5, 'मन्दस्पष्ट गुरु');
  close(r.kendra2, D(8, 21, 20, 58), 0.5, 'द्वितीय शीघ्रकेन्द्र');
  assert.ok(r.shighra2 < 0, 'द्वितीय शीघ्रफल ऋण');
  close(Math.abs(r.shighra2), D(0, 10, 42, 55), 0.5, 'द्वितीय शीघ्रफल');
  // पुस्तक का छपा अंतिम अंक ४।२।१९।४९ है; हमारी कड़ी ४।२।९।४९ देती है — १० कला का अंतर।
  // शुक्र (पृ.97) के उदाहरण में कड़ी विकला तक मिलती है, इसलिए यहाँ १२ कला की सहनशीलता रखी है
  // (पुस्तक की छपाई/पाठ-भूल जैसा; docs/29 में दर्ज)।
  close(r.sphuta, D(4, 2, 19, 49), 12, 'स्पष्ट गुरु (पुस्तक का छपा अंक)');
});

test('पृ.96: शुक्र के हल किए उदाहरण के चरण — द्वितीय शीघ्रफल पूरा जुड़ता है', () => {
  const D = (r, a, k = 0, v = 0) => r * 30 + a + k / 60 + v / 3600;
  const near = (got, want, tolArcsec, label) =>
    assert.ok(Math.abs(got - want) * 3600 <= tolArcsec, `${label}: ${got} vs ${want}`);

  // प्रागानीत शीघ्रकेन्द्र ३।५।४१।३५ से शीघ्रफल (पुस्तक: ३७।१३।१८)
  near(shighraPhala('shukra', D(3, 5, 41, 35)).phala, D(0, 37, 13, 18), 2, 'शीघ्रफल');
  // मध्यम १।४।१३।४२ + अर्ध फल १।३६।३९ = १।२२।५०।२१
  const withHalf = D(1, 22, 50, 21);
  const mp = mandaPhalaTara('shukra', withHalf);
  near(mp.phala, D(0, 1, 11, 43), 2, 'मन्दफल');
  const mandaSanskrta = D(1, 4, 13, 42) + mp.phala;
  near(mandaSanskrta, D(1, 5, 25, 25), 2, 'मन्दस्पष्ट शुक्र');
  // दृक्केन्द्र = प्रथम केन्द्र − मन्दफल (पुस्तक: ३।४।२९।५२)
  const kendra2 = ((D(3, 5, 41, 35) - mp.phala) % 360 + 360) % 360;
  near(kendra2, D(3, 4, 29, 52), 2, 'दृक्केन्द्र');
  const sh2 = shighraPhala('shukra', kendra2).phala;
  near(sh2, D(0, 36, 50, 21), 2, 'द्वितीय शीघ्रफल');
  // पूरा फल जोड़ने पर पुस्तक का स्पष्ट २।१२।१५।४६; आधा जोड़ने पर नहीं
  near(mandaSanskrta + sh2, D(2, 12, 15, 46), 2, 'स्पष्ट शुक्र (पूरा फल)');
  assert.ok(Math.abs(mandaSanskrta + sh2 / 2 - D(2, 12, 15, 46)) > 0.1, 'आधा फल गलत होगा');
});

test('ऊपर की कड़ी (taraChain) भी यही दिशा देती है — बुध का केन्द्र भी विलोम', () => {
  // पहले taraChain अपनी अलग नकल चलाती थी और बुध-शुक्र का केन्द्र उलटा नहीं लेती थी;
  // अब वह सीधे इसी फ़ाइल की कड़ी बुलाती है — यह टेस्ट उस जुड़ाव को पकड़ता है।
  const o = { madhyamaRavi: 100, madhyamaGraha: 40 };
  assert.equal(taraChain('budha', o).kendra1, 300);
  assert.equal(taraChain('shukra', o).kendra1, 300);
  assert.equal(taraChain('mangala', o).kendra1, 60);
  for (const p of TARA_PLANETS) {
    const a = sphutaTara(p, o).sphuta;
    assert.ok(Math.abs(a - taraChain(p, o).sphuta) < 1e-9, p);
  }
});

test('अज्ञात ग्रह और अमान्य अंक पर स्पष्ट त्रुटि', () => {
  assert.throws(() => shighraPhala('rahu', 45), /अज्ञात/);
  assert.throws(() => shighraPhala('guru', NaN), /परिमित/);
  assert.throws(() => shighraKendra('guru', { madhyamaRavi: 10 }), /परिमित/);
});
