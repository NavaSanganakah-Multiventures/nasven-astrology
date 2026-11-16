// ताराओं का मन्दफल — अब पूरी तरह पुस्तक की कड़ी से (जन्य → ध्रुव/क्षेपक → मन्द)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { taraMandaSphuta, TARA_MANDA_PLANETS } from '../src/madhyamadhikara/tara-manda.mjs';
import { taraJanya } from '../src/madhyamadhikara/tara-janya.mjs';
import { madhyamaFromParts } from '../src/madhyamadhikara/dhruva.mjs';

test('पाँचों ग्रहों की मन्द-संस्कृत स्थिति निकलती है और ०–३६० में रहती है', () => {
  for (const p of TARA_MANDA_PLANETS) {
    const r = taraMandaSphuta(p, { ahargana: 303, chakra: 46 });
    assert.ok(r.deg >= 0 && r.deg < 360, p);
    assert.equal(r.source, 'book');
  }
});

test('मध्यम पुस्तक की ही कड़ी से — जन्य − ध्रुव×चक्र + क्षेपक', () => {
  const r = taraMandaSphuta('mangala', { ahargana: 303, chakra: 46 });
  const born = taraJanya('mangala', 303);
  const m = madhyamaFromParts({ aharganaBornDeg: born.deg, planet: 'mangala', chakra: 46 });
  assert.ok(Math.abs(r.madhyamaDeg - m.reducedDeg) < 1e-12);
  assert.ok(Math.abs(r.bornDeg - born.deg) < 1e-12);
});

test('मन्द-संस्कृत = मध्यम + मन्दफल', () => {
  const r = taraMandaSphuta('mangala', { ahargana: 303, chakra: 46 });
  assert.ok(Math.abs(r.deg - ((r.madhyamaDeg + r.mandaPhala) % 360 + 360) % 360) < 1e-9);
});

test('सुरक्षा — अज्ञात ग्रह व अज्ञात source', () => {
  assert.throws(() => taraMandaSphuta('rahu', { ahargana: 303, chakra: 46 }), /नहीं जुड़ा/);
  assert.throws(() => taraMandaSphuta('mangala', { ahargana: 303, chakra: 46, source: 'mix' }), /अज्ञात source/);
});
