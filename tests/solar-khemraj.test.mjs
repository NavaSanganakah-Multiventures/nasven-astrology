// मूल रामस्वरूप भारद्वाज, खेमराज 1925, मुद्रित पृ.10–11 (PDF पृ.26–27)।
// https://archive.org/details/grah-laghav-1925-khemraj-publications/page/n26/mode/1up
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { madhyamaSuryaBudhaShukra } from '../src/madhyamadhikara/surya-budha-shukra.mjs';
import { dhruva, dhruvaTimesChakra, madhyamaFromParts } from '../src/madhyamadhikara/dhruva.mjs';
import { kshepaka } from '../src/madhyamadhikara/kshepaka.mjs';
import { degreesToDms } from '../src/core/units.mjs';

test('मुद्रित पृ.10–11 का 1521 अहर्गण उदाहरण: दोनों भाग और अहर्गणोत्पन्न रवि', () => {
  const r = madhyamaSuryaBudhaShukra(1521);
  assert.deepEqual(r.steps.q1, { amsha: 21, kala: 43, vikala: 42 });
  assert.deepEqual(degreesToDms(r.steps.afterFirst), { rashi: 1, amsha: 29, kala: 16, vikala: 18 });
  assert.deepEqual(r.steps.q2, { kala: 10, vikala: 8 });
  assert.deepEqual(r.unmod, { amsha: 1499, kala: 6, vikala: 10 });
  assert.deepEqual(r.dms, { rashi: 1, amsha: 29, kala: 6, vikala: 10 });
});

test('मुद्रित पृ.11: ध्रुव, क्षेपक, चक्र 8 से मध्यम रवि 1।4।13।42', () => {
  assert.deepEqual(dhruva('surya'), { rashi: 0, amsha: 1, kala: 49, vikala: 11 });
  assert.deepEqual(dhruvaTimesChakra('surya', 8).dms, { rashi: 0, amsha: 14, kala: 33, vikala: 28 });
  assert.deepEqual(kshepaka('surya'), { rashi: 11, amsha: 19, kala: 41, vikala: 0 });
  const r = madhyamaSuryaBudhaShukra(1521);
  const m = madhyamaFromParts({ aharganaBornDeg: r.totalDeg % 360, planet: 'surya', chakra: 8 });
  // राशि 11 = 330 अंश; 59°6′10″ −14°33′28″ +349°41′ =394°13′42″.
  const exactVikala=(59*3600+6*60+10)-(14*3600+33*60+28)+(349*3600+41*60);
  assert.equal(Math.round(m.reducedDeg*3600),exactVikala%(360*3600));
  assert.deepEqual(m.dms, { rashi: 1, amsha: 4, kala: 13, vikala: 42 });
});
