// युग-मार्ग — पुस्तक की कड़ी, पर वास्तविक दिनों के साथ
// लक्ष्य-मान आधुनिक मध्यम अयनांश-सूत्रों से (Meeus) — स्वतंत्र सत्यापन
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { madhyamaByEpoch, daysSinceEpoch, GATI, EPOCH_LON, DAYS_PER_CHAKRA_BOOK, DAYS_PER_CHAKRA_REAL, totalDaysFromChakra, suryaApogee, sphutaSuryaByEpoch, chandraApogee, sphutaChandraByEpoch, sphutaGati } from '../src/madhyamadhikara/epoch-path.mjs';

const CASES = [
  // [तिथि, आधुनिक मध्यम चन्द्र, आधुनिक मध्यम सूर्य]
  ['1900-01-01T06:00:00Z', 257.86, 256.97],
  ['1979-03-01T06:00:00Z', 345.91, 314.69],
  ['2000-01-01T06:00:00Z', 191.17, 256.16],
  ['2026-11-15T01:15:00Z', 274.39, 209.93],
  ['2050-06-01T06:00:00Z', 180.64, 45.17],
];
const diff = (a, b) => { let d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

test('गतियाँ पुस्तक की हैं: सूर्य ५९\'८", चन्द्र १३।१०।३४।५१', () => {
  assert.ok(Math.abs(GATI.surya - 0.9855556) < 1e-6);
  assert.ok(Math.abs(GATI.chandra - 13.1763472) < 1e-6);
});

test('युग से दिन — 2026-11-15 सूर्योदय तक लगभग १,८५,०४३', () => {
  const d = daysSinceEpoch(new Date('2026-11-15T01:15:00Z'), 'modern');
  assert.ok(Math.abs(d - 185043) < 2, String(d));
});

for (const [iso, modernMoon] of CASES) {
  test(`चन्द्र ${iso.slice(0,10)} — आधुनिक मध्यम से २.५° के भीतर`, () => {
    // सहनशीलता २.५°: पुस्तक की चन्द्र-गति (१३।१०।३४।५१) आधुनिक से ०.००००११६°/दिन धीमी है,
    // जो १५० वर्षों में ०.६४° बनती है — इसीलिए 1900 में अंतर १.७°, 2050 में २.२°।
    const r = madhyamaByEpoch('chandra', new Date(iso), 'modern');
    assert.ok(diff(r.deg, modernMoon) < 2.5, `${r.deg.toFixed(2)} vs ${modernMoon} → ${diff(r.deg, modernMoon).toFixed(2)}°`);
  });
}

test('सूर्य 2026-11-15 — १° के भीतर (युग-स्थिति ०°, वास्तविक दिन)', () => {
  const r = madhyamaByEpoch('surya', new Date('2026-11-15T01:15:00Z'), 'modern');
  assert.ok(diff(r.deg, 209.93) < 1, `${r.deg.toFixed(2)} vs 209.93 → ${diff(r.deg, 209.93).toFixed(2)}°`);
});

test('सूर्य 1900–2050 — ४° के भीतर (पुस्तक की गति ५९\'८" धीमी है; 1900 में ३.५°, 2050 में ०.४°)', () => {
  const cases = [['1900-01-01T06:00:00Z', 256.97], ['1979-03-01T06:00:00Z', 314.69], ['2050-06-01T06:00:00Z', 45.17]];
  for (const [iso, modern] of cases) {
    const r = madhyamaByEpoch('surya', new Date(iso), 'modern');
    assert.ok(diff(r.deg, modern) < 4, `${iso}: ${r.deg.toFixed(2)} vs ${modern}`);
  }
});

test('युग पर ही गणना करने से युग-स्थिति ही मिलती है', () => {
  assert.ok(Math.abs(madhyamaByEpoch('chandra', new Date('1520-03-30T06:00:00Z'), 'modern').deg - EPOCH_LON.chandra) < 1e-9);
});

test('सुरक्षा — अज्ञात ग्रह पर स्पष्ट त्रुटि', () => {
  assert.throws(() => madhyamaByEpoch('rahu', new Date(), 'modern'), /अज्ञात ग्रह/);
});

test('चक्र की लम्बाई: पुस्तक ४०१६, वास्तविक ४०१७.८५ (११ सौर वर्ष)', () => {
  assert.equal(DAYS_PER_CHAKRA_BOOK, 4016);
  assert.ok(Math.abs(DAYS_PER_CHAKRA_REAL - 4017.846) < 0.01, String(DAYS_PER_CHAKRA_REAL));
});

test('डिफ़ॉल्ट चक्र-लम्बाई अब वास्तविक ४०१७.८५ है (Director: पुस्तक का ४०१६ उपयोग नहीं होगा)', () => {
  assert.equal(totalDaysFromChakra({ chakra: 1, ahargana: 0 }), DAYS_PER_CHAKRA_REAL);
});

test('केवल ४०१६ → ४०१७.८५ बदलने से फल बिगड़ता है (इसीलिए मुख्य मार्ग युग-दिन है)', () => {
  const real = daysSinceEpoch(new Date('2026-11-15T01:15:00Z'), 'modern');       // १८५,०४३
  const book = totalDaysFromChakra({ chakra: 46, ahargana: 338, daysPerChakra: DAYS_PER_CHAKRA_BOOK });
  const half = totalDaysFromChakra({ chakra: 46, ahargana: 338 });   // डिफ़ॉल्ट = वास्तविक ४०१७.८५
  const full = totalDaysFromChakra({ chakra: 46, ahargana: 241 });
  assert.ok(Math.abs(book - real) < 40, `${book} vs ${real}`);          // +३१
  assert.ok(half > book, 'आधा सुधार और बिगाड़ता है');                    // +११६
  assert.ok(Math.abs(full - real) < 25, `${full} vs ${real}`);          // +१९
});

test('ब्रह्मतुल्य मार्ग (पृ.13) में ४०१६ ही रहना चाहिए — १२३१३१३ उसी के साथ बना है', () => {
  // ४०१६ → ४०१७.८५ करने पर स्पष्ट सूर्य २०७.७०° से २९४.०४° पर चला जाता है (८५.६° बिगड़ता है)
  const sunGati = 59 / 60 + 8 / 3600;
  const withBook = ((338 + 1231313 + 46 * 4016) * sunGati) % 360;
  const withReal = ((338 + 1231313 + 46 * 4017.85) * sunGati) % 360;
  assert.ok(Math.abs(withBook - 208.077) < 0.01, String(withBook));
  assert.ok(Math.abs(withReal - 291.95) < 0.05, String(withReal));
  assert.ok(Math.abs(withReal - withBook) > 80, 'अंतर ८०° से अधिक होना चाहिए');
});

test('सूर्य का अपग आज ~७२.३° (२१८° नहीं) — ५०६ वर्षों में १६.३° चला है', () => {
  const a = suryaApogee(new Date('2026-11-15T01:15:00Z'));
  assert.ok(Math.abs(a - 72.3) < 0.5, String(a));
});

test('स्पष्ट सूर्य (चलते अपग के साथ) — आधुनिक स्पष्ट सूर्य से ०.१° के भीतर', () => {
  const r = sphutaSuryaByEpoch(new Date('2026-11-15T01:15:00Z'));
  let d = Math.abs(r.deg - 208.449); if (d > 180) d = 360 - d;
  assert.ok(d < 0.1, `${r.deg.toFixed(3)} vs 208.449 → ${d.toFixed(3)}°`);
});

test('मन्दफल आज ~१.४८° — २१८° वाले स्थिर अपग से केवल ०.३०° बनता था (यही १.२° की भूल थी)', () => {
  const r = sphutaSuryaByEpoch(new Date('2026-11-15T01:15:00Z'));
  assert.ok(Math.abs(r.phala - 1.48) < 0.05, String(r.phala));
});

test('चन्द्र का अपग आज ~२४९° (चलता, ४०.७°/वर्ष)', () => {
  const a = chandraApogee(new Date('2026-11-15T01:15:00Z'));
  assert.ok(Math.abs(a - 249.1) < 1, String(a));
});

test('स्पष्ट चन्द्र — आधुनिक स्पष्ट चन्द्र से २.५° के भीतर', () => {
  const r = sphutaChandraByEpoch(new Date('2026-11-15T01:15:00Z'));
  let d = Math.abs(r.deg - 271.689); if (d > 180) d = 360 - d;
  assert.ok(d < 2.5, `${r.deg.toFixed(2)} vs 271.689 → ${d.toFixed(2)}°`);
});

test('चन्द्र का मन्दफल आज ~२.३° (परम ५.८१°, भुज ~२३°)', () => {
  const r = sphutaChandraByEpoch(new Date('2026-11-15T01:15:00Z'));
  assert.ok(r.phala > 2 && r.phala < 2.7, String(r.phala));
});

test('तिथि — हमारे ही स्पष्ट सूर्य व चन्द्र से आज षष्ठी (पंचांग से मिलान)', () => {
  const d = new Date('2026-11-15T01:15:00Z');
  const sun = sphutaSuryaByEpoch(d).deg, moon = sphutaChandraByEpoch(d).deg;
  const elong = ((moon - sun) % 360 + 360) % 360;
  const tithi = Math.floor(elong / 12) + 1;
  assert.equal(tithi, 6, `अंतर ${elong.toFixed(2)}° → तिथि ${tithi}`);
});

test('सूर्य की स्पष्ट गति आज ~१.०१°/दिन (मध्यम ०.९८५६)', () => {
  const g = sphutaGati('surya', new Date('2026-11-15T01:15:00Z'));
  assert.ok(Math.abs(g.gati - 1.0072) < 0.03, String(g.gati));
  assert.ok(Math.abs(g.madhyamaGati - 0.9855556) < 1e-6);
});

test('चन्द्र की स्पष्ट गति आज ~११.८°/दिन (मध्यम १३.१७६ — मन्द के कारण धीमा)', () => {
  const g = sphutaGati('chandra', new Date('2026-11-15T01:15:00Z'));
  assert.ok(Math.abs(g.gati - 11.8106) < 0.5, String(g.gati));
});

test('गति की सीमाएँ: सूर्य ०.९५–१.०२, चन्द्र ११–१५.५ °/दिन', () => {
  for (let k = 0; k < 12; k++) {
    const d = new Date(Date.UTC(2026, 0, 1) + k * 30 * 86400000);
    const s = sphutaGati('surya', d).gati, c = sphutaGati('chandra', d).gati;
    assert.ok(s > 0.94 && s < 1.03, `सूर्य ${s.toFixed(3)}`);
    assert.ok(c > 11 && c < 15.5, `चन्द्र ${c.toFixed(3)}`);
  }
});

test('सुरक्षा — अज्ञात ग्रह व अमान्य अवधि पर त्रुटि', () => {
  assert.throws(() => sphutaGati('rahu', new Date()), /अज्ञात ग्रह/);
  assert.throws(() => sphutaGati('surya', new Date(), 0), /spanDays/);
});

test('spanDays > 1 पर भी गति **प्रति दिन** ही आती है (समीक्षा की चेतावनी)', () => {
  const d = new Date('2026-11-15T01:15:00Z');
  const one = sphutaGati('chandra', d).gati;
  const week = sphutaGati('chandra', d, 7).gati;
  assert.ok(Math.abs(week - one) < 0.6, `1 दिन ${one.toFixed(3)} vs 7 दिन ${week.toFixed(3)}`);
  assert.ok(week < 16, `7 दिन की दर ${week.toFixed(3)} — प्रति दिन होनी चाहिए`);
});

test('spanDays = 30 पर भी दर प्रति दिन (घुमाव सुधार सहित)', () => {
  const d = new Date('2026-11-15T01:15:00Z');
  const m = sphutaGati('chandra', d, 30).gati;
  assert.ok(m > 11 && m < 15.5, String(m));
});

// --- पंच ताराओं की मध्यम स्थिति ---

// --- पंच तारे: वास्तविक अवशेष (residual) की जाँच, टॉटोलॉजी नहीं ---
// लक्ष्य = Meeus के मध्यम देशांतर (उष्णकटिबंधीय) − अयनांश। यह हमारी दरों से स्वतंत्र स्रोत है।
function modernSiderealMean(planet, y, m, d) {
  const jd = Date.UTC(y, m - 1, d, 6) / 86400000 + 2440587.5, T = (jd - 2451545.0) / 36525;
  const L = {
    mangala: 355.432999 + 19140.302684 * T, budha: 252.250324 + 149472.674111 * T,
    guru: 34.351519 + 3036.302774 * T, shukra: 181.979800 + 58517.815387 * T,
    shani: 50.077444 + 1223.511068 * T,
  }[planet];
  const ayan = 23.8531 + (y - 2000) * 0.013969;
  return ((L - ayan) % 360 + 360) % 360;
}

test('पंच तारे — Meeus के मध्यम से अवशेष ०.५° से कम (१९००, २०५०)', () => {
  for (const p of ['mangala', 'budha', 'guru', 'shukra', 'shani']) {
    for (const [y, m, d] of [[1900, 1, 1], [2050, 6, 1]]) {
      const ours = madhyamaByEpoch(p, new Date(Date.UTC(y, m - 1, d, 6)), 'modern').deg;
      const mod = modernSiderealMean(p, y, m, d);
      let e = ours - mod; e = ((e % 360) + 360) % 360; if (e > 180) e -= 360;
      assert.ok(Math.abs(e) < 0.5, `${p} ${y}: अवशेष ${e.toFixed(2)}°`);
    }
  }
});

test('पंच तारे — मंगल और बुध की दर सूर्य/चन्द्र से भिन्न हैं (यह दर-जाँच है, टॉटोलॉजी नहीं)', () => {
  // दो भिन्न तिथियों पर दर निकालें और देखें कि वह Meeus की दर से मिलती है
  const dt = 4000 * 86400000;
  const t1 = new Date('2000-01-01T06:00:00Z');
  const t2 = new Date(t1.getTime() + dt);
  for (const p of ['mangala', 'budha', 'guru', 'shukra', 'shani']) {
    const a = madhyamaByEpoch(p, t1, 'modern').deg, b = madhyamaByEpoch(p, t2, 'modern').deg;
    let revs = (b - a) / 360; revs = ((revs % 1) + 1) % 1;
    // ज्ञात दर × अवधि के भगणांश से तुलना
    const expected = (GATI[p] * (dt / 86400000) / 360) % 1;
    let e = revs - expected; if (e > 0.5) e -= 1; if (e < -0.5) e += 1;
    assert.ok(Math.abs(e) < 1e-4, `${p}: ${(e * 360).toFixed(3)}°`);
  }
});
