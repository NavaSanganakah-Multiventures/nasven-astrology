// मंगल की पूरी कड़ी — हर चरण पुस्तक के क्रम से, और एक-दूसरे से जुड़ा होना चाहिए
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mangalaChain } from '../src/madhyamadhikara/mangala-chain.mjs';
import { taraAharganaja } from '../src/madhyamadhikara/tara-aharganaja.mjs';

const run = (o = {}) => mangalaChain({ ahargana: 1521, madhyamaRaviDeg: 200, ...o });

test('कड़ी के पाँचों चरण मौजूद और ०–३६० में', () => {
  const r = run();
  for (const k of ['bornDeg', 'madhyamaDeg', 'mandaSanskrta', 'shighraKendra', 'sphuta']) {
    assert.ok(Number.isFinite(r[k]), k);
    assert.ok(r[k] >= 0 && r[k] < 360, `${k}=${r[k]}`);
  }
});

test('जन्य मंगल कड़ी के भीतर वही है जो अकेले फंक्शन से आता है', () => {
  const r = run();
  assert.ok(Math.abs(r.bornDeg - taraAharganaja('mangala', 1521).deg) < 1e-9);
});

test('मध्यम = जन्य − ध्रुव×चक्र + क्षेपक (पुस्तक का क्रम)', () => {
  const r = run();
  const expect = ((r.bornDeg - r.dhruvaChakraDeg + r.kshepakaDeg) % 360 + 360) % 360;
  assert.ok(Math.abs(r.madhyamaDeg - expect) < 1e-9, `${r.madhyamaDeg} vs ${expect}`);
});

test('मन्दसंस्कृत = मध्यम + मन्दफल', () => {
  const r = run();
  assert.ok(Math.abs(r.mandaSanskrta - ((r.madhyamaDeg + r.mandaPhala) % 360 + 360) % 360) < 1e-9);
});

test('स्पष्ट = मन्दसंस्कृत + **शेष आधा** शीघ्रफल (पृ.39 श्लोक १० का क्रम)', () => {
  const r = run();
  assert.ok(Math.abs(r.sphuta - ((r.mandaSanskrta + r.shighra2 / 2) % 360 + 360) % 360) < 1e-9);
});

test('पहले **आधा** शीघ्रफल मध्यम में लगता है, और मन्द उसी से सधता है', () => {
  const r = run();
  assert.ok(Math.abs(r.withHalfShighra - ((r.madhyamaDeg + r.shighra1 / 2) % 360 + 360) % 360) < 1e-9);
  // मन्द-केन्द्र 'आधे शीघ्र सहित' स्थिति से बनता है, केवल मध्यम से नहीं
  assert.ok(Math.abs(r.mandaKendra - ((r.withHalfShighra - 313) % 360 + 360) % 360) < 1e-9);
});

test('शीघ्र-केन्द्र मध्यम रवि − मध्यम मंगल (मन्दसंस्कृत से नहीं)', () => {
  const r = run();
  assert.ok(Math.abs(r.shighraKendra - ((200 - r.madhyamaDeg) % 360 + 360) % 360) < 1e-9);
});

test('मध्यम रवि बदले तो मन्द भी बदलता है — क्योंकि आधा शीघ्र पहले लगता है (पुस्तक का क्रम)', () => {
  const a = run({ madhyamaRaviDeg: 200 }), b = run({ madhyamaRaviDeg: 210 });
  assert.equal(a.madhyamaDeg, b.madhyamaDeg);        // मध्यम नहीं बदलता
  assert.notEqual(a.shighra1, b.shighra1);           // पहला शीघ्र बदलता
  assert.notEqual(a.mandaPhala, b.mandaPhala);       // और इसीलिए मन्द भी
});
