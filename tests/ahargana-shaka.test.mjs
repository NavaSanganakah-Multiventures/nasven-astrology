// अहर्गण — पुस्तक के पूरे क्रम से (1925, मुद्रित पृ.5)। पुस्तक का ही उदाहरण: शक १५३४ → अहर्गण १५२१
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aharganaFromShaka, chakraFromShaka, varaFromAhargana, SHAKA_EPOCH } from '../src/core/ahargana-shaka.mjs';

test('पृ.5 — शक १५३४: (१५३४−१४४२) = ९२, ९२÷११ = ८ चक्र, शेष ४', () => {
  assert.equal(SHAKA_EPOCH, 1442);
  const c = chakraFromShaka(null, 1534);
  assert.equal(c.diff, 92);
  assert.equal(c.chakra, 8);
  assert.equal(c.remainder, 4);
});

test('पृ.5 — शेष ४ × १२ + १ = ४९ मध्यममासगण', () => {
  assert.equal(aharganaFromShaka(1534).madhyamaMasagana, 49);
});

test('पृ.5 — ४९ + २ अधिकमास = ५१ मासगण', () => {
  const r = aharganaFromShaka(1534);
  assert.equal(r.adhika, 2);
  assert.equal(r.masagana, 51);
});

test('पृ.5 — ५१ × ३० + १४ = १५४४, + १ = १५४५ मध्यम, − २४ = १५२१ अहर्गण', () => {
  const r = aharganaFromShaka(1534);
  assert.equal(r.days, 1530 + 14);
  assert.equal(r.madhyamaAhargana, 1545);
  assert.equal(r.kshayaDivas, 24);
  assert.equal(r.ahargana, 1521);
});

test('पृ.5 — वार: १५२१ × ८ + ४० = १२२०८, ÷ ७ शेष ० → सोमवार', () => {
  const v = varaFromAhargana(1521);
  assert.equal(v.rem, 0);
  assert.equal(v.vara, 'सोम');
});

test('सुरक्षा — युग से पहले का शक अस्वीकार', () => {
  assert.throws(() => chakraFromShaka(null, 1440), /युग/);
  assert.throws(() => chakraFromShaka(null, NaN), /अमान्य शक/);
});
