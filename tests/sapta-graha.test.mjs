import { test } from 'node:test';
import assert from 'node:assert/strict';
import { saptaGraha, sphutaGatiNumerical, DAILY_GATI_DEG, SAPTA_GRAHA_NAMES } from '../src/sapta-graha.mjs';
import { UJJAIN_LON_DEG } from '../src/core/ishta.mjs';

test('नौ पिंड (सात + राहु-केतु) निकलते हैं, ०–३६० में, नाम सही', () => {
  const r = saptaGraha({ ahargana: 303, chakra: 46 });
  assert.deepEqual(SAPTA_GRAHA_NAMES, ['सूर्य', 'चन्द्र', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'राहु', 'केतु']);
  for (const p of ['surya', 'chandra', 'mangala', 'budha', 'guru', 'shukra', 'shani', 'rahu', 'ketu']) {
    assert.ok(r.graha[p].deg >= 0 && r.graha[p].deg < 360, p);
  }
  assert.equal(r.source, 'book');
});

test('राहु-केतु सदा १८०° दूर', () => {
  const r = saptaGraha({ ahargana: 303, chakra: 46, ghati: 13, pal: 44 });
  const d = Math.abs(((r.graha.rahu.deg - r.graha.ketu.deg) % 360 + 360) % 360);
  assert.ok(Math.abs(d - 180) < 1e-9, String(d));
});

test('राहु इष्टकाल पर वक्री — उदय से पीछे खिसकता है', () => {
  const a = saptaGraha({ ahargana: 303, chakra: 46, ghati: 0 });
  const b = saptaGraha({ ahargana: 303, chakra: 46, ghati: 13, pal: 44 });
  assert.ok(b.graha.rahu.deg < a.graha.rahu.deg, `${a.graha.rahu.deg} → ${b.graha.rahu.deg}`);
});

test('इष्टकाल ० और उज्जैन अक्षांश — उदय-स्थिति से केवल अक्षांश-सुधार', () => {
  const a = saptaGraha({ ahargana: 303, chakra: 46, ghati: 0, pal: 0 });
  const b = saptaGraha({ ahargana: 303, chakra: 46, ghati: 13, pal: 44 });
  assert.ok(b.graha.chandra.deg !== a.graha.chandra.deg);
  // चन्द्र अब **स्पष्ट गति** से चलता है (मध्यम ३.०२° नहीं) — सीमा चौड़ी रखी
  assert.ok(b.graha.chandra.ishtaMove > 2.5 && b.graha.chandra.ishtaMove < 3.5, String(b.graha.chandra.ishtaMove));
});

test('दैनिक गतियाँ पुस्तक (पृ.18) के अनुसार', () => {
  assert.ok(Math.abs(DAILY_GATI_DEG.surya - (59 / 60 + 8 / 3600)) < 1e-12);
  assert.ok(Math.abs(DAILY_GATI_DEG.budha - (186 / 60 + 24 / 3600)) < 1e-12);
});

test('देशान्तर-खिसकाव गति से स्वतंत्र — सभी पिंडों पर समान (२ कला = १/३०°)', () => {
  // उज्जैन से २° पश्चिम → देशान्तर-कला = २; खिसकाव = २/६०° सभी पर एक समान।
  // (पहले यह गति से गुणा होकर चन्द्र पर ~१३× बढ़ जाता था — regression जाँच)
  const r = saptaGraha({ ahargana: 303, chakra: 46, lonDeg: UJJAIN_LON_DEG - 2 });
  for (const p of ['surya', 'chandra', 'mangala', 'budha', 'guru', 'shukra', 'shani', 'rahu', 'ketu']) {
    assert.ok(Math.abs(r.graha[p].deshMove - 2 / 60) < 1e-12, `${p}: ${r.graha[p].deshMove}`);
  }
});

test('देशान्तर-सुधार गति से गुणा नहीं होता — saptaGraha में भी (debug 2026-12)', () => {
  // ishtaPosition का CRITICAL सुधार saptaGraha में छूटा था: deshMove = (kala/60) × gati
  // → Chandra पर 60 कला = 1° के बजाय ~12° shift आ जाता था।
  const r = saptaGraha({ ahargana: 335, chakra: 46, lonDeg: UJJAIN_LON_DEG - 60, source: 'book' });
  assert.ok(Math.abs(r.deshantaraKala - 60) < 1e-9, String(r.deshantaraKala)); // 60° रेखांश-अंतर = 60 कला
  for (const p of ['surya', 'chandra']) {
    assert.ok(Math.abs(r.graha[p].deshMove - 1) < 1e-9, `${p}: ${r.graha[p].deshMove}`);
  }
});

test('अक्षांश-सुधार deg पर लगता है — latDeg बदलने से स्थिति बदलती है (debug 2026-12)', () => {
  const eq = saptaGraha({ ahargana: 335, chakra: 46, ghati: 0, latDeg: 0 });
  const uj = saptaGraha({ ahargana: 335, chakra: 46, ghati: 0, latDeg: 23.176 });
  // भूमध्यरेखा (लंका) पर उदय-अन्तर 0 → deg = udayaDeg
  assert.ok(Math.abs(eq.graha.surya.deg - eq.graha.surya.udayaDeg) < 1e-9);
  assert.equal(eq.udayaAntaraGhati, 0);
  // उज्जैन पर अन्तर ≠ 0 और चन्द्र की deg भी बदलती है (गति × समय — चन्द्र पर सबसे बड़ा असर)
  assert.ok(Math.abs(uj.udayaAntaraGhati) > 0.1, String(uj.udayaAntaraGhati));
  assert.ok(Math.abs(uj.graha.chandra.deg - eq.graha.chandra.deg) > 0.05,
    `${uj.graha.chandra.deg} vs ${eq.graha.chandra.deg}`);
});

test('परास-सुरक्षा — ghati/pal/अक्षांश सीमा से बाहर तो त्रुटि (debug 2026-12)', () => {
  assert.throws(() => saptaGraha({ ahargana: 335, chakra: 46, ghati: 100 }), /ghati/);
  assert.throws(() => saptaGraha({ ahargana: 335, chakra: 46, pal: 60 }), /pal/);
  assert.throws(() => saptaGraha({ ahargana: 335, chakra: 46, latDeg: 90 }), /latDeg/);
  assert.throws(() => saptaGraha({ ahargana: 335, chakra: 46, lonDeg: NaN }), /lonDeg/);
});
test('सुरक्षा — अमान्य इनपुट व source', () => {
  assert.throws(() => saptaGraha({ ahargana: NaN, chakra: 46 }), /अमान्य/);
  assert.throws(() => saptaGraha({ ahargana: 303, chakra: 46, source: 'mix' }), /अज्ञात source/);
});

// चक्र बदलने पर तारीख़-पथ वैध अहर्गण 0 देता है; सभी ग्रह निकलने चाहिए।
test('नया चक्र, अहर्गण 0 — ऋणात्मक दिन के बिना नौ ग्रहों की गणना', () => {
  const r = saptaGraha({ ahargana: 0, chakra: 46, ghati: 12 });
  assert.equal(Object.keys(r.graha).length, 9);
  for (const [p, g] of Object.entries(r.graha)) {
    assert.ok(Number.isFinite(g.gatiDeg), p);
    assert.ok(Number.isFinite(g.deg) && g.deg >= 0 && g.deg < 360, p);
  }
  assert.ok(Math.abs(((r.graha.ketu.deg - r.graha.rahu.deg + 360) % 360) - 180) < 1e-9);
});

test('अहर्गण 0 और 0.25 पर सीमा-सुरक्षित गति; ऋणात्मक मान अस्वीकार', () => {
  for (const p of ['chandra','mangala','budha','guru','shukra','shani','rahu','ketu']) {
    assert.ok(Number.isFinite(sphutaGatiNumerical(p, { ahargana: 0, chakra: 46 })), p);
    assert.ok(Number.isFinite(sphutaGatiNumerical(p, { ahargana: 0.25, chakra: 46 })), p);
  }
  assert.throws(() => sphutaGatiNumerical('chandra', { ahargana: -1, chakra: 46 }), /ahargana/);
});

test('सामान्य अहर्गण 303 पर पूर्ववत् केन्द्रित एक-दिवसीय स्पष्ट गति', () => {
  const a = saptaGraha({ ahargana: 302.5, chakra: 46 });
  const b = saptaGraha({ ahargana: 303.5, chakra: 46 });
  for (const p of ['chandra','mangala','budha','guru','shukra','shani','rahu','ketu']) {
    const delta = ((b.graha[p].udayaDeg - a.graha[p].udayaDeg + 540) % 360) - 180;
    assert.ok(Math.abs(sphutaGatiNumerical(p, { ahargana: 303, chakra: 46 }) - delta) < 1e-9, p);
  }
});
