// अहर्गण — पुस्तक के पूरे क्रम से (1925, मुद्रित पृ.5)। पुस्तक का ही उदाहरण: शक १५३४ → अहर्गण १५२१
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chakraFromShaka, varaFromAhargana, SHAKA_EPOCH } from '../src/core/ahargana-shaka.mjs';
import { ahargana } from '../src/core/ahargana.mjs';
const example = () => ahargana({ shaka: 1534, gataMasa: 1, gataTithi: 14 });

test('पृ.5 — शक १५३४: (१५३४−१४४२) = ९२, ९२÷११ = ८ चक्र, शेष ४', () => {
  assert.equal(SHAKA_EPOCH, 1442);
  const c = chakraFromShaka(null, 1534);
  assert.equal(c.diff, 92);
  assert.equal(c.chakra, 8);
  assert.equal(c.remainder, 4);
});

test('पृ.5 — शेष ४ × १२ + १ = ४९ मध्यममासगण', () => {
  assert.equal(example().masa, 49);
});

test('पृ.5 — ४९ + २ अधिकमास = ५१ मासगण', () => {
  const r = example();
  assert.equal(r.adhimasa, 2);
  assert.equal(r.totalMasa, 51);
});

test('पृ.5 — ५१ × ३० + १४ = १५४४, + १ = १५४५ मध्यम, − २४ = १५२१ अहर्गण', () => {
  const r = example();
  assert.equal(r.tithi, 1545);
  assert.equal(r.kshaya, 24);
  assert.equal(r.ahargana, 1521);
});

test('पुराना वार helper — पूर्व व्यवहार (मूल स्रोत सत्यापन नहीं)', () => {
  const v = varaFromAhargana(1521);
  assert.equal(v.rem, 0);
  assert.equal(v.vara, 'सोम');
});

test('सुरक्षा — युग से पहले का शक अस्वीकार', () => {
  assert.throws(() => chakraFromShaka(null, 1440), /युग/);
  assert.throws(() => chakraFromShaka(null, NaN), /अमान्य शक/);
});

// मूल पृ.5 का नियम: मध्यममास + 2×चक्र + 10, फिर 33 से भाग।
test('गत मास बदलने पर मानक अहर्गण की गणना स्वतंत्र रहती है', () => {
  const r = ahargana({ shaka: 1534, gataMasa: 2, gataTithi: 0 });
  assert.equal(r.masa, 50);
  assert.equal(r.adhimasaNiyam, 2);
  assert.equal(r.tithi, 1561);
  assert.equal(r.kshaya, 24);
  assert.equal(r.ahargana, 1537);
});
