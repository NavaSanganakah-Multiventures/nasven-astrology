// चन्द्रग्रहणाधिकार — स्थिति व मर्द, ग्रहलाघव 1925, मुद्रित पृ.173 (PDF 185)
// अपेक्षित अंक पन्ने से पढ़े हैं (docs/33)।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sthitiGhatika, mardhaGhatika } from '../src/chandragrahana/sthiti.mjs';
import { dmsToDegrees } from '../src/core/units.mjs';

const near = (a, b, eps, label) => assert.ok(Math.abs(a - b) < eps, `${label}: ${a} vs ${b}`);

// पृ.173 के अंक (बिम्ब/शर अंगुल में; फल घटी में)
const KHANDA = dmsToDegrees(0, 19, 38);     // मानैक्यखण्ड १९।३८
const CHHANNA = dmsToDegrees(0, 16, 48);    // छन्न/ग्रास १६।४८
const SHARA = dmsToDegrees(0, 2, 50);       // शर २।५०
const CHANDRA = dmsToDegrees(0, 11, 7);     // चन्द्रबिम्ब ११।७
const BHU = dmsToDegrees(0, 28, 10);        // भूभाबिम्ब २८।१०
const KHAGRASA = dmsToDegrees(0, 5, 41);    // खग्रास ५।४१

test('पृ.173: स्थिति = √(१०×(१९।३८+२।५०)×१६।४८)×५/६÷११।७ ≈ ४।३६', () => {
  const s = sthitiGhatika({ khanda: KHANDA, shara: SHARA, chhanna: CHHANNA, bimba: CHANDRA });
  near(s, 4 + 36 / 60, 0.02, 'स्थिति ४।३६ के निकट');
  // पुस्तक ने ४।३३ छापा — उसके ही मध्यवर्ती पदों (५१।१२ ÷ ११।७) से ४।३६ बनता है
  near(s, 4 + 33 / 60, 0.06, 'छपे ४।३३ से ३ पल के भीतर');
});

test('पृ.173: मर्द = √(१०×(दलान्तर ८।३१।३० + शर)×खग्रास ५।४१)×५/६÷११।७ ≈ १।५४', () => {
  const m = mardhaGhatika({
    chhadakaBimba: BHU, chhadyaBimba: CHANDRA, shara: SHARA,
    khachhanna: KHAGRASA, bimba: CHANDRA,
  });
  near(m, 1 + 54 / 60, 0.01, 'मर्द १।५४');
  const s = sthitiGhatika({ khanda: KHANDA, shara: SHARA, chhanna: CHHANNA, bimba: CHANDRA });
  assert.ok(m < s, 'मर्द स्थिति से छोटा (खग्रास का अंश)');
});

test('शर की दिशा (ऋण) से स्थिति/मर्द नहीं बदलते', () => {
  const a = sthitiGhatika({ khanda: KHANDA, shara: SHARA, chhanna: CHHANNA, bimba: CHANDRA });
  const b = sthitiGhatika({ khanda: KHANDA, shara: -SHARA, chhanna: CHHANNA, bimba: CHANDRA });
  near(a, b, 1e-12, 'स्थिति');
  const ma = mardhaGhatika({ chhadakaBimba: BHU, chhadyaBimba: CHANDRA, shara: SHARA, khachhanna: KHAGRASA, bimba: CHANDRA });
  const mb = mardhaGhatika({ chhadakaBimba: BHU, chhadyaBimba: CHANDRA, shara: -SHARA, khachhanna: KHAGRASA, bimba: CHANDRA });
  near(ma, mb, 1e-12, 'मर्द');
});

test('ग्रहण/खग्रास न हो तो स्थिति व मर्द शून्य', () => {
  assert.equal(sthitiGhatika({ khanda: KHANDA, shara: SHARA, chhanna: 0, bimba: CHANDRA }), 0);
  assert.equal(mardhaGhatika({ chhadakaBimba: BHU, chhadyaBimba: CHANDRA, shara: SHARA, khachhanna: 0, bimba: CHANDRA }), 0);
});

test('अमान्य इनपुट पर स्पष्ट त्रुटि', () => {
  assert.throws(() => sthitiGhatika({ khanda: NaN, shara: 1, chhanna: 1, bimba: 1 }), /परिमित/);
  assert.throws(() => sthitiGhatika({ khanda: 1, shara: 1, chhanna: 1, bimba: 0 }), /भाजक/);
  assert.throws(() => mardhaGhatika({ chhadakaBimba: -1, chhadyaBimba: 1, shara: 1, khachhanna: 1, bimba: 1 }), /अऋणात्मक/);
});
