import { test } from 'node:test';
import assert from 'node:assert/strict';
import { saptaGraha, DAILY_GATI_DEG, SAPTA_GRAHA_NAMES } from '../src/sapta-graha.mjs';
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

test('सुरक्षा — अमान्य इनपुट व source', () => {
  assert.throws(() => saptaGraha({ ahargana: NaN, chakra: 46 }), /अमान्य/);
  assert.throws(() => saptaGraha({ ahargana: 303, chakra: 46, source: 'mix' }), /अज्ञात source/);
});
