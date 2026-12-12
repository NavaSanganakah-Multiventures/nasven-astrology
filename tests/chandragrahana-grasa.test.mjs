// चन्द्रग्रहणाधिकार — छन्न/ग्रास व खग्रास, ग्रहलाघव 1925, मुद्रित पृ.170–173 (PDF = मुद्रित + १२)
// अपेक्षित अंक पन्ने से पढ़े हैं (docs/32)।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { manaikyaKhanda, chhanna, grahanaGrasa } from '../src/chandragrahana/grasa.mjs';
import { dmsToDegrees } from '../src/core/units.mjs';

const near = (a, b, eps, label) => assert.ok(Math.abs(a - b) < eps, `${label}: ${a} vs ${b}`);

// पृ.172 के अंक (अंगुल; dmsToDegrees सिर्फ़ अंश-कला-विकला जोड़ता है, इकाई यहाँ अंगुल है)
const CHANDRA = dmsToDegrees(0, 11, 7);   // छायाच्छन्न इन्दुबिम्ब ११।७
const BHU = dmsToDegrees(0, 28, 10);      // छादक भूभा २८।१०
const KHANDA = dmsToDegrees(0, 19, 38);   // छपा मानैक्यखण्ड १९।३८ (योग ३९।१७ का आधा १९।३८।३०)
const SHARA = dmsToDegrees(0, 2, 50);     // शर २।५०

test('पृ.172: मानैक्यखण्ड = (२८।१० + ११।७)/२ = १९।३८।३० (छपा १९।३८)', () => {
  near(manaikyaKhanda(BHU, CHANDRA), dmsToDegrees(0, 19, 38.5), 1e-9, 'खण्ड');
  near(manaikyaKhanda(BHU, CHANDRA), KHANDA, 0.02, 'छपे खण्ड से');
});

test('पृ.172: खण्ड १९।३८ − शर २।५० = ग्रास १६।४८ (छपा १६।४८)', () => {
  near(chhanna({ chhadakaBimba: BHU, chhadyaBimba: CHANDRA, shara: SHARA }),
    dmsToDegrees(0, 16, 48), 0.02, 'ग्रास');
});

test('पृ.172: शर की दिशा (ऋण) से ग्रास की मात्रा नहीं बदलती', () => {
  const plus = chhanna({ chhadakaBimba: BHU, chhadyaBimba: CHANDRA, shara: SHARA });
  const minus = chhanna({ chhadakaBimba: BHU, chhadyaBimba: CHANDRA, shara: -SHARA });
  near(plus, minus, 1e-12, 'दोनों दिशाओं में समान ग्रास');
});

test('पृ.172: ग्रास १६।४८ > चन्द्र ११।७ → खग्रास ५।४१', () => {
  const r = grahanaGrasa({
    chhadakaBimba: BHU, chhadyaBimba: CHANDRA, shara: SHARA, grahyaBimba: CHANDRA,
  });
  assert.equal(r.exists, true);
  assert.equal(r.khagrasa, true);
  near(r.grasa, dmsToDegrees(0, 16, 48), 0.02, 'ग्रास');
  // खोः छन्न−ग्राह्य = (१९|३८|३०−२|५०) − ११|७ = ५|४१।३० (पुस्तक ५|४१ छापता है)
  near(r.khachhanna, dmsToDegrees(0, 5, 41.5), 0.02, 'खच्छन्न/खग्रास-अंश');
  near(Math.min(r.grasa, CHANDRA), CHANDRA, 1e-9, 'खग्रास में वास्तविक आच्छन्न भाग = पूरा ग्राह्य');
});

test('आंशिक ग्रहण: शर १८ अंगुल → ग्रास १।३८।३०, खग्रास नहीं', () => {
  const r = grahanaGrasa({
    chhadakaBimba: BHU, chhadyaBimba: CHANDRA, shara: dmsToDegrees(0, 18, 0), grahyaBimba: CHANDRA,
  });
  assert.equal(r.exists, true);
  assert.equal(r.khagrasa, false);
  near(r.grasa, dmsToDegrees(0, 1, 38.5), 1e-9, 'ग्रास');
  near(r.chhanna, r.grasa, 1e-12, 'छन्न = ग्रास');
  assert.equal(r.khachhanna, 0);
});

test('शर खण्ड से बड़ा → ग्रहण ही नहीं', () => {
  const r = grahanaGrasa({
    chhadakaBimba: BHU, chhadyaBimba: CHANDRA, shara: dmsToDegrees(0, 20, 0), grahyaBimba: CHANDRA,
  });
  assert.equal(r.exists, false);
  assert.equal(r.grasa, 0);
  assert.equal(r.khagrasa, false);
  assert.equal(r.khachhanna, 0);
});

test('सीमा-स्थितियाँ: छन्न ठीक ० और छन्न ठीक ग्राह्य', () => {
  const khanda = manaikyaKhanda(BHU, CHANDRA); // १९|३८|३०
  const edge0 = grahanaGrasa({ chhadakaBimba: BHU, chhadyaBimba: CHANDRA, shara: khanda, grahyaBimba: CHANDRA });
  assert.equal(edge0.exists, false, 'छन्न ठीक ० → ग्रहण नहीं');
  assert.equal(edge0.chhanna, 0);
  assert.equal(edge0.grasa, 0);
  const edgeG = grahanaGrasa({ chhadakaBimba: BHU, chhadyaBimba: CHANDRA, shara: khanda - CHANDRA, grahyaBimba: CHANDRA });
  assert.equal(edgeG.exists, true, 'छन्न ठीक ग्राह्य → ग्रहण है');
  assert.equal(edgeG.khagrasa, false, 'छन्न = ग्राह्य → खग्रास नहीं (छन्न > ग्राह्य ही खग्रास)');
  near(edgeG.chhanna, CHANDRA, 1e-12, 'छन्न = ग्राह्य');
  assert.equal(edgeG.khachhanna, 0);
  // no-eclipse फ़ील्ड
  assert.equal(edge0.khanda, khanda);
});

test('अमान्य इनपुट पर स्पष्ट त्रुटि', () => {
  assert.throws(() => manaikyaKhanda(NaN, 10), /परिमित/);
  assert.throws(() => manaikyaKhanda(-1, 10), /धनात्मक/);
  assert.throws(() => manaikyaKhanda(0, 10), /धनात्मक/);
  assert.throws(() => manaikyaKhanda(10, 0), /धनात्मक/);
  assert.throws(() => grahanaGrasa({ chhadakaBimba: 28, chhadyaBimba: 11, shara: NaN, grahyaBimba: 11 }), /परिमित/);
  assert.throws(() => grahanaGrasa({ chhadakaBimba: 28, chhadyaBimba: 11, shara: 1, grahyaBimba: -2 }), /धनात्मक/);
  assert.throws(() => grahanaGrasa({ chhadakaBimba: 0, chhadyaBimba: 11, shara: 1, grahyaBimba: 11 }), /धनात्मक/);
  assert.throws(() => grahanaGrasa({ chhadakaBimba: 28, chhadyaBimba: 0, shara: 1, grahyaBimba: 0 }), /धनात्मक/);
  assert.throws(() => grahanaGrasa({ chhadakaBimba: 28, chhadyaBimba: 11, shara: 1, grahyaBimba: 12 }), /बराबर/);
});
