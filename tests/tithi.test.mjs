// तिथि — सूर्य-चन्द्र के अंतर से (शुद्ध अंकगणित)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tithiFromLongitudes, TITHI_NAMES } from '../src/panchanga/tithi.mjs';

test('आज के इंजन-मानों से तिथि ६ (कार्तिक शुक्ल षष्ठी)', () => {
  // 15-11-2026 सूर्योदय: सूर्य २०८.४४९°, चन्द्र २७१.६८९°
  const t = tithiFromLongitudes(208.449, 271.689);
  assert.equal(t.index, 6);
  assert.equal(t.name, 'षष्ठी');
  assert.equal(t.paksha, 'शुक्ल');
  assert.equal(t.elapsedTithis, 5);
  assert.ok(Math.abs(t.elongation - 63.24) < 0.01, String(t.elongation));
});

test('सीमाएँ: ०° पर प्रतिपदा, १२° पर द्वितीया, १८०° पर कृष्ण प्रतिपदा', () => {
  assert.equal(tithiFromLongitudes(0, 0).index, 1);
  assert.equal(tithiFromLongitudes(0, 12).index, 2);
  assert.equal(tithiFromLongitudes(0, 179.9).index, 15);
  assert.equal(tithiFromLongitudes(0, 180).index, 16);
  assert.equal(tithiFromLongitudes(0, 359.9).index, 30);
});

test('पूर्णिमा और अमावस्या के नाम', () => {
  assert.equal(tithiFromLongitudes(0, 168).name, 'पूर्णिमा');
  assert.equal(tithiFromLongitudes(0, 348).name, 'अमावस्या');
});

test('चक्र-व्यवधान (moon < sun) ठीक सँभलता है', () => {
  assert.equal(tithiFromLongitudes(350, 10).index, 2);   // २०° अंतर → द्वितीया
});

test('सुरक्षा — अमान्य इनपुट पर स्पष्ट त्रुटि; ऋणात्मक/>३६० normalize होते हैं (debug 2026-12)', () => {
  assert.throws(() => tithiFromLongitudes(NaN, 0), /sunDeg/);
  assert.throws(() => tithiFromLongitudes(0, Infinity), /moonDeg/);
  // -350° ≡ 10° → (10,10) के बराबर; 720° ≡ 0°
  assert.equal(tithiFromLongitudes(-350, 10).index, tithiFromLongitudes(10, 10).index);
  assert.equal(tithiFromLongitudes(720, 732).index, tithiFromLongitudes(0, 12).index);
});

test('३० नामों की सूची पूरी है', () => {
  assert.equal(TITHI_NAMES.length, 30);
  assert.equal(TITHI_NAMES[29], 'अमावस्या');
});
