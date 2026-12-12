// स्व-जाँच: वही कड़ियाँ जो समीक्षाओं में पकड़ी गई थीं, अब हर मॉड्यूल पर लागू हैं या नहीं
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rashiOf } from '../src/core/units.mjs';
import { madhyamaChandraUchcha, madhyamaRahu } from '../src/madhyamadhikara/chandrochcha-rahu.mjs';
import { madhyamaMangala, madhyamaBudhaKendra } from '../src/madhyamadhikara/tara-madhyama.mjs';
import { madhyamaGraha } from '../src/madhyamadhikara/madhyama.mjs';
import { madhyamaChandra } from '../src/madhyamadhikara/chandra.mjs';

const modules = {
  chandrochcha: A => madhyamaChandraUchcha(A),
  rahu: A => madhyamaRahu({ ahargana: A, chakra: 41 }),
  mangala: A => madhyamaMangala(A),
  budhaKendra: A => madhyamaBudhaKendra(A),
  chandra: A => madhyamaChandra(A),
  graha: A => madhyamaGraha({ ahargana: A, gati: 0.9856, planet: 'surya', chakra: 41 }),
};

test('rashiOf — ऋणात्मक अंश पर भी 0–11', () => {
  assert.equal(rashiOf(-30), 11);
  assert.equal(rashiOf(-1), 11);
  assert.equal(rashiOf(0), 0);
  assert.equal(rashiOf(359.9), 11);
});

test('हर मॉड्यूल की rashi 0–11 में रहती है (बड़े अहर्गण पर भी)', () => {
  for (const [name, fn] of Object.entries(modules)) {
    for (const A of [0, 1, 3328, 200000, 1234567]) {
      const r = fn(A);
      assert.ok(Number.isInteger(r.rashi), `${name} A=${A} rashi=${r.rashi}`);
      assert.ok(r.rashi >= 0 && r.rashi <= 11, `${name} A=${A} rashi=${r.rashi}`);
    }
  }
});

test('हर मॉड्यूल अमान्य अहर्गण पर त्रुटि देता है (NaN चुपचाप नहीं)', () => {
  for (const [name, fn] of Object.entries(modules)) {
    assert.throws(() => fn(-1), /ahargana/, name);
    assert.throws(() => fn(NaN), /ahargana/, name);
    assert.throws(() => fn(undefined), /ahargana/, name);
  }
});

test('chakra अमान्य हो तो राहु और सामान्य मध्यम दोनों त्रुटि देते हैं', () => {
  assert.throws(() => madhyamaRahu({ ahargana: 100, chakra: -1 }), /chakra/);
  assert.throws(() => madhyamaRahu({ ahargana: 100, chakra: NaN }), /chakra/);
  assert.throws(() => madhyamaGraha({ ahargana: 100, gati: 0.98, planet: 'surya', chakra: -2 }), /chakra/);
  // debug 2026-12: ऋणात्मक गति (राहु) अब वैध है — पहले assertNonNegative से फँसती थी
  assert.doesNotThrow(() => madhyamaGraha({ ahargana: 100, gati: -0.05, planet: 'rahu', chakra: 8 }));
});

test('हर मॉड्यूल में rashis % 12 === rashi (कुल राशि और राशि-चिह्न का संबंध)', () => {
  for (const [name, fn] of Object.entries(modules)) {
    for (const A of [0, 1, 3328, 4332, 20000]) {
      const r = fn(A);
      // गणितीय mod (ऋणात्मक कुल राशियों पर JS का % ऋण देता है — debug 2026-12)
      assert.equal(r.rashi, ((r.rashis % 12) + 12) % 12, `${name} A=${A} rashis=${r.rashis} rashi=${r.rashi}`);
    }
  }
});
