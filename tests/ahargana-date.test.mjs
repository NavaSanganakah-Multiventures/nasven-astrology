// तारीख़ → अहर्गण (दिन-गणना) — Director का निर्णय: 2026-12-03 → ३२६
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aharganaFromDate, YUGA_DATE_UTC, DAYS_PER_CHAKRA, BASE_DATE_UTC, BASE_CHAKRA, BASE_AHARGANA } from '../src/core/ahargana-date.mjs';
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

test('तारीख़-वार: ३ दिसंबर २०२६ गुरुवार; पुराना helper तारीख़ का मानक नहीं', () => {
  assert.equal(aharganaFromDate(new Date(Date.UTC(2026, 11, 3))).weekday, 'गुरुवार');
  assert.equal(aharganaFromDate(new Date(Date.UTC(2026, 11, 4))).weekday, 'शुक्रवार');
  assert.equal(varaFromAhargana(326).vara, 'बुध'); // legacy-only compatibility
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

// Director के अनुमोदित 2000 आधार और 22-12-2026 के पंचांग से मिलान।
test('1 जनवरी 2000: चक्र 43, अहर्गण 2541, शनिवार', () => {
  assert.equal(BASE_CHAKRA, 43);
  assert.equal(BASE_AHARGANA, 2541);
  assert.deepEqual(aharganaFromDate(new Date(BASE_DATE_UTC)), {
    days: 175229, chakra: 43, ahargana: 2541, weekday: 'शनिवार', weekdayCorrection: 0,
  });
});
test('22 दिसंबर 2026: चक्र 46, अहर्गण 345, मंगलवार', () => {
  assert.deepEqual(aharganaFromDate(new Date(Date.UTC(2026, 11, 22))), {
    days: 185081, chakra: 46, ahargana: 345, weekday: 'मंगलवार', weekdayCorrection: 0,
  });
});
test('2004 में चक्र की सीमा और वार लगातार बदलते हैं', () => {
  const expected = [[14,43,4015,'बुधवार'], [15,44,0,'गुरुवार'], [16,44,1,'शुक्रवार']];
  for (const [day, chakra, ahargana, weekday] of expected) {
    const r = aharganaFromDate(new Date(Date.UTC(2004, 0, day)));
    assert.deepEqual({chakra:r.chakra, ahargana:r.ahargana, weekday:r.weekday}, {chakra, ahargana, weekday});
  }
});
test('लीप दिन 2000 में है और 2100 में नहीं; दिन-गणना लगातार है', () => {
  const feb28 = aharganaFromDate(new Date(Date.UTC(2000, 1, 28)));
  const feb29 = aharganaFromDate(new Date(Date.UTC(2000, 1, 29)));
  const march1 = aharganaFromDate(new Date(Date.UTC(2000, 2, 1)));
  assert.equal(feb29.days - feb28.days, 1);
  assert.equal(march1.days - feb29.days, 1);
  const a = aharganaFromDate(new Date(Date.UTC(2100, 1, 28)));
  const b = aharganaFromDate(new Date(Date.UTC(2100, 2, 1)));
  assert.equal(b.days - a.days, 1);
});

// सभी UTC कैलेंडर-दिनों की पुराने युग-आधारित अंकगणित से बराबरी जाँचें।
test('1520–2100: प्रत्येक UTC तारीख़ पर पुराने दिन-गणना मार्ग और कैलेंडर वार से समानता', () => {
  const ms = 86400000;
  const names = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
  for (let time = Date.UTC(1520, 2, 30); time <= Date.UTC(2100, 11, 31); time += ms) {
    const date = new Date(time);
    const days = (time - Date.UTC(1520, 2, 30)) / ms + 1;
    const context = date.toISOString();
    let result;
    assert.doesNotThrow(() => { result = aharganaFromDate(date); }, `अहर्गण गणना असफल: ${context}`);
    assert.equal(result.days, days, context);
    assert.equal(result.chakra, Math.floor(days / 4016), context);
    assert.equal(result.ahargana, days % 4016, context);
    assert.equal(result.weekday, names[date.getUTCDay()], context);
    assert.equal(result.weekdayCorrection, 0, context);
  }
});
