import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shakaFromDate, chandraMasaFromSun, masaName, EPOCH_GREGORIAN } from '../src/core/kal-from-date.mjs';

test('शक वर्ष — चैत्र से पहले और बाद', () => {
  assert.equal(shakaFromDate(new Date('2026-11-15T06:00:00Z')).shaka, 1948);   // नवम्बर → २०२६−७८
  assert.equal(shakaFromDate(new Date('2026-03-01T06:00:00Z')).shaka, 1947);   // मार्च १ → २०२६−७९
  assert.equal(shakaFromDate(new Date('2026-04-01T06:00:00Z')).shaka, 1948);
});

test('युग-तिथि १५२०-०३-३० शक १४४२ के बाद पड़ती है', () => {
  const r = shakaFromDate(new Date(EPOCH_GREGORIAN));
  assert.equal(r.shaka, 1442);
  assert.equal(r.beforeChaitra, false);
});

test('चन्द्र मास सूर्य की निरयण राशि से — मीन = चैत्र, मेष = वैशाख', () => {
  assert.equal(chandraMasaFromSun(350).masa, 1);   // मीन → चैत्र
  assert.equal(chandraMasaFromSun(10).masa, 2);    // मेष → वैशाख
  assert.equal(chandraMasaFromSun(40).masa, 3);    // वृषभ → ज्येष्ठ
  assert.equal(masaName(1), 'चैत्र');
  assert.equal(masaName(12), 'फाल्गुन');
});

test('सुरक्षा — अमान्य तारीख़ व देशांतर', () => {
  assert.throws(() => shakaFromDate(new Date('x')), /अमान्य तारीख़/);
  assert.throws(() => chandraMasaFromSun(NaN), /अमान्य सूर्य/);
});
