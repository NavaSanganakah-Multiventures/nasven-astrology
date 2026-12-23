import { test } from 'node:test';
import assert from 'node:assert/strict';
import { palabhaAngula, charaKhanda, UJJAIN_LAT_DEG, LANKA_LAT_DEG, ANGULA_PER_PALABHA } from '../src/core/akshansha.mjs';

test('पलभा = १२ × tan(अक्षांश) — लंका पर ०, उज्जैन पर ~५.१६ अंगुल', () => {
  assert.equal(ANGULA_PER_PALABHA, 12);
  assert.ok(Math.abs(palabhaAngula(LANKA_LAT_DEG)) < 1e-12);
  const uj = palabhaAngula(UJJAIN_LAT_DEG);
  // शास्त्रीय उज्जैन-पलभा ५.१६ अंगुल; हमारा ५.१४ (अक्षांश २३.१७६° पर)
  assert.ok(uj > 5.0 && uj < 5.3, String(uj));
  // ४५° पर पलभा ठीक १२ अंगुल
  assert.ok(Math.abs(palabhaAngula(45) - 12) < 1e-9);
});

test('चरखंड — खेमराज पृ.21 का काशी उदाहरण: पलभा 5 अंगुल 45 प्रत्यंगुल', () => {
  const k = charaKhanda(5 + 45 / 60);
  const values = k.map(x => x.angula + x.vikala / 60);
  assert.ok(Math.abs(values[0] - 57.5) < 1e-9);
  assert.ok(Math.abs(values[1] - 46) < 1e-9);
  assert.ok(Math.abs(values[2] - (19 + 10 / 60)) < 1e-9);
});

test('सुरक्षा — अमान्य अक्षांश/पलभा', () => {
  assert.throws(() => palabhaAngula(NaN), /अमान्य अक्षांश/);
  assert.throws(() => palabhaAngula(90), /९०°/);
  assert.throws(() => charaKhanda(NaN), /अमान्य पलभा/);
});
