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

test('पृ.94 श्लोक १०: कड़ी — आधा शीघ्र, पूरा मन्द, शेष आधा शीघ्र', () => {
  const r = dwitiyaShighraPhala('guru', { madhyamaRavi: 204.61, madhyamaGraha: 120.5 });
  // पहला शीघ्रफल आधा ही जुड़ता है
  assert.ok(Math.abs(r.withHalf - (120.5 + r.shighra1 / 2)) < 1e-9);
  // मन्दफल मध्यम पर पूरा जुड़ता है (आधे-शीघ्र वाली स्थिति पर नहीं)
  assert.ok(Math.abs(r.mandaSanskrta - (120.5 + r.mandaPhala)) < 1e-9);
  // अंतिम स्पष्ट = मन्द-संस्कृत + शेष आधा शीघ्रफल
  assert.ok(Math.abs(r.sphuta - (r.mandaSanskrta + r.shighra2 / 2)) < 1e-9);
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
