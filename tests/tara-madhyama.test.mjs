// मध्यम मंगल व बुधकेन्द्र — ग्रहलाघव, मुद्रित पन्ना 36–37
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { madhyamaMangala, madhyamaBudhaKendra, MANGALA_GATI_DEG, BUDHA_KENDRA_GATI_DEG } from '../src/madhyamadhikara/tara-madhyama.mjs';

test('पृ.37 — मंगल: १० × ३३२८ = ३३२८०; ÷१९ = १७५१।३४।४४ और ÷७३ कला = ७।३५।५३', () => {
  const r = madhyamaMangala(3328);
  assert.equal(Math.floor(r.amshaDeg), 1751);
  assert.equal(Math.floor((r.amshaDeg - 1751) * 60), 34);
  assert.equal(Math.floor(r.kalaDeg), 7);
  assert.equal(Math.floor((r.kalaDeg - 7) * 60), 35);
});

test('पृ.37 — अंतर १७४३ अंश ५८ कला ५१ विकला', () => {
  const r = madhyamaMangala(3328);
  assert.equal(Math.floor(r.totalDeg), 1743);
  const m = (r.totalDeg - 1743) * 60;
  assert.equal(Math.floor(m), 58);
  assert.ok(Math.abs((m - 58) * 60 - 51) < 1, String((m - 58) * 60));
});

test('पृ.37 — मंगल की नियम-जनित गति ०.५२४ अंश/दिन (ज्ञात ३१\'२६")', () => {
  assert.ok(Math.abs(MANGALA_GATI_DEG - (31 / 60 + 26 / 3600)) < 2e-4, String(MANGALA_GATI_DEG));
});

test('पृ.37 — बुधकेन्द्र: ३ × ३३२८ = ९९८४, ÷२८ = ३५६।३४।१७, योग १०३४०।३४।१७', () => {
  const r = madhyamaBudhaKendra(3328);
  assert.equal(r.base, 9984);
  assert.equal(Math.floor(r.vimshatiAshta), 356);
  assert.equal(Math.floor((r.vimshatiAshta - 356) * 60), 34);
  const sum = r.base + r.vimshatiAshta;
  assert.equal(Math.floor(sum), 10340);
  assert.equal(Math.floor((sum - 10340) * 60), 34);
});

test('पृ.37 — अहर्गण/३८ कला = ८७ कला (~३४ विकला), यानी १ अंश २७ कला', () => {
  const r = madhyamaBudhaKendra(3328);
  const kala = r.kalaDeg * 60;
  assert.equal(Math.floor(kala), 87);
  assert.ok(Math.abs(kala - 87 - 34 / 60) < 0.05, String(kala));
});

test('बुधकेन्द्र की गति ३.१०६७ अंश/दिन (३ + ३/२८ − १/२२८०)', () => {
  assert.ok(Math.abs(BUDHA_KENDRA_GATI_DEG - 3.1067043) < 1e-6, String(BUDHA_KENDRA_GATI_DEG));
});

test('ज्ञात अंतर — बुधकेन्द्र कला-पद के दो पाठ (A/३८ बनाम अहर्गण/३८) unresolved (debug 2026-12)', { todo: '1925 पृ.14 बनाम MLBD पृ.37 का पाठ-विवाद: कौन-सा सही है, पन्ना दोबारा पढ़कर तय करना है; production (taraJanya) A/३८ लेती है, यह फ़ंक्शन अहर्गण/३८ — अहर्गण ३३२८ पर Δ≈२.९°' }, () => {
  assert.fail('TODO: बुधकेन्द्र कला-पद का पाठ-निर्णय (पन्ना पुनः-पठन)');
});

test('सुरक्षा — अमान्य अहर्गण पर स्पष्ट त्रुटि', () => {
  assert.throws(() => madhyamaMangala(-1), /ahargana/);
  assert.throws(() => madhyamaBudhaKendra(NaN), /ahargana/);
});
