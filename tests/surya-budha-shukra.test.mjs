// पुराना 3328 regression: इसे प्रमाणित 232-पृष्ठ खेमराज उदाहरण का प्रमाण न मानें।
// मुद्रित 10–11 का सत्यापित उदाहरण tests/solar-khemraj.test.mjs में है।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { madhyamaSuryaBudhaShukra, madhyamaFromGati, divideToDms, divideToKalaVikala, SURYA_GATI_DEG } from '../src/madhyamadhikara/surya-budha-shukra.mjs';

const r = madhyamaSuryaBudhaShukra(3328);

test('पुराना regression — ३३२८ ÷ ७० = ४७ अंश ३२ कला ३४ विकला', () => {
  assert.deepEqual(r.steps.q1, { amsha: 47, kala: 32, vikala: 34 });
});

test('पुराना regression — ३३२८।०।० − ४७।३२।३४ = ३२८०।२७।२६', () => {
  const a = r.steps.afterFirst;
  assert.equal(Math.floor(a), 3280);
  const m = (a - 3280) * 60;
  assert.equal(Math.floor(m), 27);
  assert.ok(Math.abs((m - 27) * 60 - 26) < 0.01, String((m - 27) * 60));
});

test('पुराना regression — ३३२८ ÷ १५० = २२ कला ११ विकला', () => {
  assert.deepEqual(r.steps.q2, { kala: 22, vikala: 11 });
});

test('पुराना regression — अंतिम फल ३२८० अंश ५ कला १५ विकला', () => {
  assert.equal(Math.floor(r.totalDeg), 3280);
  const m = (r.totalDeg - 3280) * 60;
  assert.equal(Math.floor(m), 5);
  assert.ok(Math.abs((m - 5) * 60 - 15) < 0.01, String((m - 5) * 60));
});

test('पुराना regression — ३२८० अंश = १०९ राशि, १०९ में १२ का भाग → ९ भगण, १ राशि', () => {
  assert.equal(r.rashis, 109);
  assert.equal(r.bhagana, 9);
  assert.equal(r.rashi, 1);
  assert.equal(r.dms.amsha, 10);   // १० अंश
});

test('पुराना regression — दूसरी विधि: ३३२८ × ५९।८ = ३२७९ अंश ५५ कला ४४ विकला', () => {
  const g = madhyamaFromGati(3328, SURYA_GATI_DEG);
  assert.equal(Math.floor(g.totalDeg), 3279);
  const m = (g.totalDeg - 3279) * 60;
  assert.equal(Math.floor(m), 55);
  assert.ok(Math.abs((m - 55) * 60 - 44) < 0.01, String((m - 55) * 60));
});

test('दोनों पुराने regression मार्ग एक-दूसरे के निकट हैं (ग्रंथ-सत्यापन नहीं)', () => {
  assert.ok(Math.abs(r.totalDeg - madhyamaFromGati(3328, SURYA_GATI_DEG).totalDeg) < 0.25);
});

test('divideToDms — साधारण जाँच', () => {
  assert.deepEqual(divideToDms(140, 70), { amsha: 2, kala: 0, vikala: 0 });
});

test('सुरक्षा — भाजक 0 या अमान्य पर स्पष्ट त्रुटि (चुपचाप NaN नहीं)', () => {
  assert.throws(() => divideToDms(100, 0), /भाजक/);
  assert.throws(() => divideToKalaVikala(100, -7), /भाजक/);
  assert.throws(() => divideToDms(100, NaN), /भाजक/);
});

test('सुरक्षा — ऋणात्मक या अमान्य अहर्गण पर त्रुटि', () => {
  assert.throws(() => madhyamaSuryaBudhaShukra(-1), /ahargana/);
  assert.throws(() => madhyamaSuryaBudhaShukra(NaN), /ahargana/);
  assert.throws(() => madhyamaFromGati(10, -0.5), /gatiDeg/);
  assert.throws(() => madhyamaFromGati(10), /gatiDeg/);
});

test('unmod के तीनों घटक एक ही स्रोत से हैं (अंश-सीमा के निकट भी संगत)', () => {
  const r = madhyamaSuryaBudhaShukra(3328);
  assert.deepEqual(r.unmod, { amsha: 3280, kala: 5, vikala: 15 });
  // कुल विकला से मिलान
  const totalVikala = r.unmod.amsha * 3600 + r.unmod.kala * 60 + r.unmod.vikala;
  assert.ok(Math.abs(totalVikala - r.totalDeg * 3600) < 1);
});

test('दोनों फंक्शन का साझा आकार एक जैसा है (steps केवल उदाहरण-जाँच के लिए अतिरिक्त)', () => {
  const a = madhyamaSuryaBudhaShukra(3328);
  const b = madhyamaFromGati(3328, SURYA_GATI_DEG);
  const common = ['totalDeg', 'unmod', 'rashis', 'bhagana', 'rashi', 'dms'];
  for (const k of common) {
    assert.ok(k in a, `madhyamaSuryaBudhaShukra में ${k} नहीं`);
    assert.ok(k in b, `madhyamaFromGati में ${k} नहीं`);
  }
  const extraA = Object.keys(a).filter(k => !common.includes(k));
  assert.deepEqual(extraA, ['steps']);          // केवल यही अतिरिक्त है
  assert.deepEqual(Object.keys(b).filter(k => !common.includes(k)), []);
});
