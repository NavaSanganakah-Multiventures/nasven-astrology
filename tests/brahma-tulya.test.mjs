// ब्रह्मतुल्य अहर्गण — ग्रहलाघव, मुद्रित पन्ना 13
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { brahmaTulyaAhargana, SRISHTI_CONSTANT, PER_CHAKRA_DAYS } from '../src/madhyamadhikara/brahma-tulya.mjs';

test('पृ.13 के अंक जैसे छपे हैं: १२३१३१३ और ४०१६', () => {
  assert.equal(SRISHTI_CONSTANT, 1231313);
  assert.equal(PER_CHAKRA_DAYS, 4016);
});

test('आज (अहर्गण ३३८, चक्र ४६) → ब्रह्मतुल्य अहर्गण १४१६३८७', () => {
  const r = brahmaTulyaAhargana({ ahargana: 338, chakra: 46 });
  assert.equal(r.chakraDays, 46 * 4016);          // १८४७३६
  assert.equal(r.total, 1416387);
});

test('सुरक्षा — अमान्य इनपुट पर स्पष्ट त्रुटि', () => {
  assert.throws(() => brahmaTulyaAhargana({ ahargana: -1, chakra: 0 }), /ahargana/);
  assert.throws(() => brahmaTulyaAhargana({ ahargana: 1, chakra: -1 }), /chakra/);
});
