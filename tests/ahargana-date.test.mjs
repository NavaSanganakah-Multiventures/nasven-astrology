// तारीख़ → अहर्गण (दिन-गणना) — Director का निर्णय: 2026-12-03 → ३२६
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aharganaFromDate, YUGA_DATE_UTC, DAYS_PER_CHAKRA } from '../src/core/ahargana-date.mjs';
import { varaFromAhargana } from '../src/core/ahargana-shaka.mjs';

test('युग-दिन ही अहर्गण १ है', () => {
  const r = aharganaFromDate(new Date(Date.UTC(1520, 2, 30)));
  assert.equal(r.days, 1);
  assert.equal(r.ahargana, 1);
  assert.equal(r.chakra, 0);
});

test('2026-12-03 → १,८५,०६२ दिन, चक्र ४६, अहर्गण ३२६', () => {
  const r = aharganaFromDate(new Date('2026-12-03T00:30:00Z'));
  assert.equal(r.days, 185062);
  assert.equal(r.chakra, 46);
  assert.equal(r.ahargana, 326);
});

test('एक दिन पीछे/आगे — अहर्गण एक-एक बढ़ता है', () => {
  assert.equal(aharganaFromDate(new Date('2026-12-02T00:30:00Z')).ahargana, 325);
  assert.equal(aharganaFromDate(new Date('2026-12-04T00:30:00Z')).ahargana, 327);
});

test('दिन के भीतर घंटे बदलने से अहर्गण नहीं बदलता', () => {
  const a = aharganaFromDate(new Date('2026-12-03T00:30:00Z')).ahargana;
  const b = aharganaFromDate(new Date('2026-12-03T18:45:00Z')).ahargana;
  assert.equal(a, b);
});

test('अनुबंध: Date UTC-दिन से पढ़ा जाता है (स्थानीय आधी रात का Date)', () => {
  const localMidnight = new Date(2026, 11, 3); // स्थानीय समय में 2026-12-03 00:00
  const utcDay = new Date(Date.UTC(
    localMidnight.getUTCFullYear(), localMidnight.getUTCMonth(), localMidnight.getUTCDate()));
  assert.equal(aharganaFromDate(localMidnight).ahargana, aharganaFromDate(utcDay).ahargana);
  // UTC-तिथि से स्पष्ट दिन देने पर IST में भी ३२६ ही मिलता है
  assert.equal(aharganaFromDate(new Date(Date.UTC(2026, 11, 3))).ahargana, 326);
  // UTC-दिन की अंतिम सीमा भी उसी दिन में रहती है
  assert.equal(aharganaFromDate(new Date('2026-12-03T23:59:59Z')).ahargana, 326);
});

test('वार से मिलान — ३२६ बुध, ३२७ गुरु', () => {
  assert.equal(varaFromAhargana(326).vara, 'बुध');
  assert.equal(varaFromAhargana(327).vara, 'गुरु');
});

test('चक्र-सीमा — ४०१६वें दिन अहर्गण ० और अगला चक्र', () => {
  const d = new Date(YUGA_DATE_UTC + (DAYS_PER_CHAKRA - 1) * 86400000);
  const r = aharganaFromDate(d);
  assert.equal(r.ahargana, 0);
  assert.equal(r.chakra, 1);
});

test('सुरक्षा — अमान्य तारीख़ और युग से पहले की तारीख़', () => {
  assert.throws(() => aharganaFromDate('2026-12-03'), /अमान्य तारीख़/);
  assert.throws(() => aharganaFromDate(new Date('1500-01-01T00:00:00Z')), /युग/);
});
