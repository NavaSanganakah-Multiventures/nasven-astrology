// Legacy caller-supplied daily-gati product vs exact approved source long-division path.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { madhyamaGraha, deshantaraSamskara } from '../src/madhyamadhikara/madhyama.mjs';
import { kshepakaDegrees } from '../src/madhyamadhikara/kshepaka.mjs';
import { madhyamaSuryaBudhaShukra } from '../src/madhyamadhikara/surya-budha-shukra.mjs';
import { madhyamaFromParts } from '../src/madhyamadhikara/dhruva.mjs';
import { DAILY_GATI_VIKALA } from '../src/madhyamadhikara/daily-gati.mjs';

test('अहर्गण 0 और चक्र 0 पर मध्यम = क्षेपक (परिभाषा से)', () => {
  const r = madhyamaGraha({ ahargana: 0, gati: 0.9856, planet: 'surya', chakra: 0 });
  assert.ok(Math.abs(r.degrees - kshepakaDegrees('surya')) < 1e-9);
});

test('पृ.9 — देशान्तर: योजन-अन्तर में ६ का भाग', () => {
  assert.equal(deshantaraSamskara(60), 10);   // 60 योजन → 10 कला
});

test('गति के बिना मध्यम नहीं बनता — स्पष्ट त्रुटि', () => {
  assert.throws(() => madhyamaGraha({ ahargana: 100, planet: 'surya' }), /gati/);
});

test('मूल पृ.10–11: भाग-विधि 1।4।13।42; rounded printed गति का legacy गुणन अलग 1।4।9।20', () => {
  const source=madhyamaFromParts({aharganaBornDeg:madhyamaSuryaBudhaShukra(1521).totalDeg%360,planet:'surya',chakra:8});
  assert.deepEqual(source.dms,{rashi:1,amsha:4,kala:13,vikala:42});
  const legacy=madhyamaGraha({ahargana:1521,gati:DAILY_GATI_VIKALA.surya/3600,planet:'surya',chakra:8});
  assert.deepEqual(legacy.dms,{rashi:1,amsha:4,kala:9,vikala:20});
  assert.equal(Math.round((source.reducedDeg-legacy.degrees)*3600),262);
});
