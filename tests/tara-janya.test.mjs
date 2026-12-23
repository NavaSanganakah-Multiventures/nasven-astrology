import { test } from 'node:test';
import assert from 'node:assert/strict';
import { taraJanya, JANYA_PLANETS } from '../src/madhyamadhikara/tara-janya.mjs';

test('पाँच ग्रहों के जन्य-सूत्र जुड़े हैं', () => {
  assert.deepEqual(JANYA_PLANETS.sort(), ['budha', 'guru', 'mangala', 'shani', 'shukra']);
});

test('पृ.15 का गुरु-उदाहरण: १५२१ ÷ १२ = १२६ अं. ४५ क., ÷ ७० = २१ क. ४३ वि., अंतर १२६ अं. २३ क. १७ वि.', () => {
  const r = taraJanya('guru', 1521);
  assert.ok(Math.abs(r.amshaDeg - (126 + 45 / 60)) < 0.01, String(r.amshaDeg));          // १२६।४५
  assert.ok(Math.abs(r.kalaDeg * 60 - (21 + 43 / 60)) < 0.05, String(r.kalaDeg * 60));   // २१।४३
  const born = 126 + 23 / 60 + 17 / 3600;                                                // १२६।२३।१७
  assert.ok(Math.abs(r.rawDeg - born) < 0.01, `हमारा ${r.rawDeg.toFixed(4)} vs पुस्तक ${born.toFixed(4)}`);
});

test('मङ्गल का जन्य पृ.14 के अनुसार (A = अहर्गण × १०)', () => {
  assert.equal(taraJanya('mangala', 1521).A, 15210);
});

test('बुध का जन्य पृ.14 के अनुसार (A = अहर्गण × ३, और A स्वयं भी जुड़ता है)', () => {
  const r = taraJanya('budha', 1521);
  assert.equal(r.A, 4563);
  assert.ok(r.rawDeg > 4563, 'A स्वयं भी जुड़ता है');
});

test('पृ.16 का शुक्र-उदाहरण: ४५६३ ÷ ५ + ४५६३ ÷ १८१ = ९३७ अं. ४८ क. ३५ वि.', () => {
  const r = taraJanya('shukra', 1521);
  assert.equal(r.A, 4563);
  assert.ok(Math.abs(4563 / 5 - (912 + 36 / 60)) < 0.01, String(4563 / 5));       // ९१२।३६
  assert.ok(Math.abs(4563 / 181 - (25 + 12 / 60 + 35 / 3600)) < 0.01);            // २५।१२।३५
  const book = 937 + 48 / 60 + 35 / 3600;                                          // ९३७।४८।३५
  assert.ok(Math.abs(r.rawDeg - book) < 0.01, `हमारा ${r.rawDeg.toFixed(3)} vs पुस्तक ${book.toFixed(3)}`);
});

test('पृ.16 का शनि-उदाहरण: १५२१ ÷ ३० = ५० अं. ४२ क., ÷ १५६ = ९ क., और जोड़ना है', () => {
  const r = taraJanya('shani', 1521);
  assert.ok(Math.abs(r.amshaDeg - (50 + 42 / 60)) < 0.01, String(r.amshaDeg));      // ५०।४२
  assert.ok(Math.abs(r.kalaDeg * 60 - 9.75) < 0.05, String(r.kalaDeg * 60));        // ९ क. ४५ वि.
  const born = 50 + 42 / 60 + 9.75 / 60;                                            // जोड़कर
  assert.ok(Math.abs(r.rawDeg - born) < 0.01, `हमारा ${r.rawDeg.toFixed(3)} vs ${born.toFixed(3)}`);
});

test('सुरक्षा — अज्ञात ग्रह व अमान्य अहर्गण', () => {
  assert.throws(() => taraJanya('rahu', 1521), /नहीं जुड़ा/);
  assert.throws(() => taraJanya('guru', -1), /ahargana/);
});

test('पुष्ट मुद्रित पृ.14–17 के पांचों अहर्गणोत्पन्न उदाहरण, अहर्गण 1521', () => {
  const expected = {
    mangala: { rashi: 2, amsha: 17, kala: 3, vikala: 13 },
    budha: { rashi: 1, amsha: 15, kala: 17, vikala: 50 },
    guru: { rashi: 4, amsha: 6, kala: 23, vikala: 17 },
    shukra: { rashi: 7, amsha: 7, kala: 48, vikala: 35 },
    shani: { rashi: 1, amsha: 20, kala: 51, vikala: 45 },
  };
  for (const [planet, dms] of Object.entries(expected)) assert.deepEqual(taraJanya(planet, 1521).dms, dms, planet);
});
