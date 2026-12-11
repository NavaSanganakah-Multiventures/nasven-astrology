// चन्द्रग्रहणाधिकार — छन्न/खग्रास, ग्रहलाघव 1925, मुद्रित पृ.170–173 (PDF = मुद्रित + १२)
// अपेक्षित अंक पन्ने से पढ़े हैं (docs/32)।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { manaikyaKhanda, chhanna, grahanaGrasa } from '../src/chandragrahana/grasa.mjs';
import { dmsToDegrees } from '../src/core/units.mjs';

const near = (a, b, eps, label) => assert.ok(Math.abs(a - b) < eps, `${label}: ${a} vs ${b}`);

// अंगुल-कला के मान (dmsToDegrees सिर्फ़ अंश-कला-विकला जोड़ता है, इकाई यहाँ अंगुल है)
const CHANDRA = dmsToDegrees(0, 11, 8);   // चन्द्रबिम्ब ११।८
const BHU = dmsToDegrees(0, 28, 10);      // भूबिम्ब २८।१०
const SHARA = -dmsToDegrees(0, 2, 50);    // शर −२।५० (उदाहरण में जोड़ा गया)

test('पृ.173: मानैक्यखण्ड = (२८।१० + ११।८)/२ = १९।३९ (छपा १९।३८)', () => {
  near(manaikyaKhanda(BHU, CHANDRA), dmsToDegrees(0, 19, 39), 1e-12, 'खण्ड');
  // पुस्तक ने गोल किए बिम्बों से १९।३८ लिखा — १ कला का अंतर
  near(manaikyaKhanda(BHU, CHANDRA), dmsToDegrees(0, 19, 38), 0.02, 'छपे खण्ड से');
});

test('पृ.173: खण्ड १९।३८ − (−२।५०) = छन्न २२।२८', () => {
  near(chhanna({ chhadakaBimba: BHU, chhadyaBimba: CHANDRA, shara: SHARA }),
    dmsToDegrees(0, 22, 28), 0.02, 'छन्न');
});

test('पृ.173: छन्न २२।२८ > चन्द्र ११।८ → खग्रास, खच्छन्न ≈ ११।२०', () => {
  const r = grahanaGrasa({
    chhadakaBimba: BHU, chhadyaBimba: CHANDRA, shara: SHARA, grahyaBimba: CHANDRA,
  });
  assert.equal(r.exists, true);
  assert.equal(r.khagrasa, true);
  near(r.grasa, CHANDRA, 1e-12, 'ग्रास = पूरा ग्राह्य');
  near(r.khachhanna, dmsToDegrees(0, 11, 20), 0.03, 'खच्छन्न');
});

test('आंशिक ग्रहण: शर १८ अंगुल → छन्न १।३९, खग्रास नहीं', () => {
  const r = grahanaGrasa({
    chhadakaBimba: BHU, chhadyaBimba: CHANDRA, shara: dmsToDegrees(0, 18, 0), grahyaBimba: CHANDRA,
  });
  assert.equal(r.exists, true);
  assert.equal(r.khagrasa, false);
  near(r.chhanna, dmsToDegrees(0, 1, 39), 1e-9, 'छन्न');
  near(r.grasa, r.chhanna, 1e-12, 'आंशिक में ग्रास = छन्न');
  assert.equal(r.khachhanna, 0);
});

test('शर खण्ड से बड़ा → ग्रहण ही नहीं', () => {
  const r = grahanaGrasa({
    chhadakaBimba: BHU, chhadyaBimba: CHANDRA, shara: dmsToDegrees(0, 20, 0), grahyaBimba: CHANDRA,
  });
  assert.equal(r.exists, false);
  assert.equal(r.grasa, 0);
  assert.equal(r.khagrasa, false);
});

test('अमान्य इनपुट पर स्पष्ट त्रुटि', () => {
  assert.throws(() => manaikyaKhanda(NaN, 10), /परिमित/);
  assert.throws(() => manaikyaKhanda(-1, 10), /अऋणात्मक/);
  assert.throws(() => grahanaGrasa({ chhadakaBimba: 28, chhadyaBimba: 11, shara: NaN, grahyaBimba: 11 }), /परिमित/);
  assert.throws(() => grahanaGrasa({ chhadakaBimba: 28, chhadyaBimba: 11, shara: 1, grahyaBimba: -2 }), /अऋणात्मक/);
});
