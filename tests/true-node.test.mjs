import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trueNodeFromState, trueKetu, TRUE_NODE_AMPLITUDE_DEG } from '../src/core/true-node.mjs';

test('ज्ञात कक्षा से नोड व झुकाव ठीक निकलते हैं (Ω=३०°, i=५°)', () => {
  const O = 30 * Math.PI / 180, I = 5 * Math.PI / 180;
  // आरोही दिशा u, और कक्षा-तल में लंबवत w
  const u = [Math.cos(O), Math.sin(O), 0];
  const w = [-Math.sin(O) * Math.cos(I), Math.cos(O) * Math.cos(I), Math.sin(I)];
  const n = trueNodeFromState(u, w);
  assert.ok(Math.abs(n.nodeDeg - 30) < 1e-6, String(n.nodeDeg));
  assert.ok(Math.abs(n.inclinationDeg - 5) < 1e-6, String(n.inclinationDeg));
});

test('केतु = नोड + १८०°', () => {
  assert.ok(Math.abs(trueKetu(30) - 210) < 1e-9);
  assert.ok(Math.abs(trueKetu(300) - 120) < 1e-9);
});

test('झुकाव — कक्षा तल क्रान्तिवृत्त से ५° झुका हो तो वही मिले', () => {
  const i = 5 * Math.PI / 180;
  const r = [1, 0, 0];
  const v = [0, Math.cos(i), Math.sin(i)];
  const n = trueNodeFromState(r, v);
  assert.ok(Math.abs(n.inclinationDeg - 5) < 1e-6, String(n.inclinationDeg));
});

test('सुरक्षा — अमान्य स्थिति/वेग, और समांतर सदिश', () => {
  assert.throws(() => trueNodeFromState([1, 0], [0, 1, 0]), /तीन परिमित/);
  assert.throws(() => trueNodeFromState([1, 0, 0], [2, 0, 0]), /शून्य कोणीय संवेग/);
  assert.throws(() => trueKetu(NaN), /अमान्य नोड/);
});

test('झुकाव शून्य हो तो नोड अपरिभाषित — 180° नहीं लौटता (debug 2026-12)', () => {
  assert.throws(() => trueNodeFromState([1, 0, 0], [0, 1, 0]), /नोड अपरिभाषित/);
});

test('आयाम स्थिरांक — १°४०′', () => {
  assert.ok(Math.abs(TRUE_NODE_AMPLITUDE_DEG - 1.6667) < 1e-3);
});
