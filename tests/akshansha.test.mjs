import { test } from 'node:test';
import assert from 'node:assert/strict';
import { suryaKranti, charaGhati, udayaAntaraGhati, UJJAIN_LAT_DEG, LANKA_LAT_DEG, OBLIQUITY_DEG } from '../src/core/akshansha.mjs';

test('लंका (अक्षांश ०) पर चर सदा ० — उदय ठीक ६ घटी', () => {
  for (const k of [-24, -10, 0, 10, 24]) assert.ok(Math.abs(charaGhati(LANKA_LAT_DEG, k).ghati) < 1e-12, String(k));
});

test('क्रान्ति ० पर चर ० (विषुव)', () => {
  assert.ok(Math.abs(charaGhati(UJJAIN_LAT_DEG, 0).ghati) < 1e-12);
});

test('उज्जैन २३.१८° पर चर कुछ घटी — और दक्षिण क्रान्ति में ऋण', () => {
  const uttar = charaGhati(UJJAIN_LAT_DEG, 20);
  const dakshin = charaGhati(UJJAIN_LAT_DEG, -20);
  assert.ok(uttar.ghati > 1 && uttar.ghati < 3, String(uttar.ghati));
  assert.ok(Math.abs(uttar.ghati + dakshin.ghati) < 1e-9);
});

test('सूर्य की क्रान्ति अयनांश-कोण से अधिक नहीं', () => {
  for (let l = 0; l < 360; l += 15) {
    assert.ok(Math.abs(suryaKranti(l)) <= OBLIQUITY_DEG + 1e-9, String(l));
  }
});

test('उदय-अंतर = इष्ट − लंका', () => {
  const r = udayaAntaraGhati(UJJAIN_LAT_DEG, 15);
  assert.ok(Math.abs(r.antaraGhati - r.ishtaGhati) < 1e-12);
});

test('सुरक्षा — अमान्य अक्षांश/क्रान्ति', () => {
  assert.throws(() => charaGhati(NaN, 10), /latDeg|अक्षांश/);
  assert.throws(() => charaGhati(90, 10), /अक्षांश 90° से कम/);   // debug 2026-12: परास-जाँच
  assert.throws(() => suryaKranti(NaN), /sunSayanaDeg/);
});
