// मध्यम चन्द्र — ग्रहलाघव, मुद्रित पन्ना 27
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { madhyamaChandra, chandraGatiFromRule, CHANDRA_GATI_DEG } from '../src/madhyamadhikara/chandra.mjs';

test('पृ.27 — चन्द्र की मध्यमा गति १३।१०।३४।५१ = १३.१७६३४७ अंश', () => {
  assert.ok(Math.abs(CHANDRA_GATI_DEG - 13.176347) < 1e-5, String(CHANDRA_GATI_DEG));
});

test('पृ.27 — नियम (१४ − १४/१७ − १/१४० कला) से वही गति निकलती है', () => {
  assert.ok(Math.abs(chandraGatiFromRule() - CHANDRA_GATI_DEG) < 5e-5,
    `rule ${chandraGatiFromRule()} vs gati ${CHANDRA_GATI_DEG}`);
});

test('पृ.27 — बड़े अहर्गण पर भी प्रति-दिन गति वही रहती है', () => {
  for (const A of [1000, 3328, 100000]) {
    const g = madhyamaChandra(A).totalDeg / A;
    assert.ok(Math.abs(g - CHANDRA_GATI_DEG) < 5e-5, `A=${A} g=${g}`);
  }
});

test('चन्द्र की गति सूर्य से लगभग १३.३७ गुनी है (सामान्य ज्ञान की जाँच)', () => {
  assert.ok(CHANDRA_GATI_DEG / (59 / 60 + 8 / 3600) > 13.3);
});

test('अहर्गण ० पर मध्यम चन्द्र ०', () => {
  assert.equal(madhyamaChandra(0).totalDeg, 0);
});
