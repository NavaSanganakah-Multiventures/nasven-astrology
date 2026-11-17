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

test('चरखंड — पलभा के ×१०, ×८, ×३ अनुपात (पृ.44)', () => {
  const k = charaKhanda(6);       // पलभा ६ अंगुल
  assert.equal(k.length, 3);
  assert.ok(Math.abs(k[0].angula + k[0].vikala / 60 - 6) < 1e-9);    // ×१०/१०
  assert.ok(Math.abs(k[1].angula + k[1].vikala / 60 - 4.8) < 1e-9);  // ×८/१०
  assert.ok(Math.abs(k[2].angula + k[2].vikala / 60 - 1.8) < 1e-9);  // ×३/१०
});

test('सुरक्षा — अमान्य अक्षांश/पलभा', () => {
  assert.throws(() => palabhaAngula(NaN), /अमान्य अक्षांश/);
  assert.throws(() => palabhaAngula(90), /९०°/);
  assert.throws(() => charaKhanda(NaN), /अमान्य पलभा/);
});
