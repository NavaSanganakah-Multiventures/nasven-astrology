// मध्यम ग्रह — ढाँचा (गति के अंक अभी नहीं निकाले गए, इसलिए पूरा मिलान बाकी)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { madhyamaGraha, deshantaraSamskara } from '../src/madhyamadhikara/madhyama.mjs';
import { kshepakaDegrees } from '../src/madhyamadhikara/kshepaka.mjs';

test('अहर्गण 0 और चक्र 0 पर मध्यम = क्षेपक (परिभाषा से)', () => {
  const r = madhyamaGraha({ ahargana: 0, gati: 0.9856, planet: 'surya', chakra: 0 });
  assert.ok(Math.abs(r.degrees - kshepakaDegrees('surya')) < 1e-9);
});

test('पृ.24 — देशान्तर: योजन-अन्तर में ६ का भाग', () => {
  assert.equal(deshantaraSamskara(60), 10);   // 60 योजन → 10 कला
});

test('गति के बिना मध्यम नहीं बनता — स्पष्ट त्रुटि', () => {
  assert.throws(() => madhyamaGraha({ ahargana: 100, planet: 'surya' }), /gati/);
});

test('ज्ञात अंतर — पुस्तक का मध्यम-ग्रह उदाहरण अभी नहीं जोड़ा गया', { todo: 'भुक्ति (पृ.25–27) पढ़कर उदाहरण सहित टेस्ट जोड़ना है' }, () => {
  assert.fail('TODO');
});
