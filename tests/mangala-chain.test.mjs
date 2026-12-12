// मंगल की पूरी कड़ी — हर चरण पुस्तक के क्रम से, और एक-दूसरे से जुड़ा होना चाहिए
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mangalaChain } from '../src/madhyamadhikara/mangala-chain.mjs';
import { taraAharganaja } from '../src/madhyamadhikara/tara-aharganaja.mjs';
import { phalaFromAnkaTable } from '../src/madhyamadhikara/anka-table.mjs';

// debug 2026-12: chakra अब आवश्यक है (पहले डिफ़ॉल्ट 4017.85 = दिन/चक्र चुपचाप चला जाता था)
const run = (o = {}) => mangalaChain({ ahargana: 1521, chakra: 8, madhyamaRaviDeg: 200, ...o });

test('कड़ी के पाँचों चरण मौजूद और ०–३६० में', () => {
  const r = run();
  for (const k of ['bornDeg', 'madhyamaDeg', 'mandaSanskrta', 'kendra1', 'kendra2', 'sphuta']) {
    assert.ok(Number.isFinite(r[k]), k);
    assert.ok(r[k] >= 0 && r[k] < 360, `${k}=${r[k]}`);
  }
});

test('जन्य मंगल कड़ी के भीतर वही है जो अकेले फंक्शन से आता है', () => {
  const r = run();
  assert.ok(Math.abs(r.bornDeg - taraAharganaja(1521).deg) < 1e-9);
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
  assert.ok(Math.abs(r.sphuta - ((r.mandaSanskrta + r.shighra2Half) % 360 + 360) % 360) < 1e-9);
  assert.ok(Math.abs(r.shighra2Half - r.shighra2 / 2) < 1e-12);
});

test('पहले **आधा** शीघ्रफल मध्यम में लगता है, और मन्द उसी से सधता है', () => {
  const r = run();
  assert.ok(Math.abs(r.withHalfShighra - ((r.madhyamaDeg + r.shighra1Half) % 360 + 360) % 360) < 1e-9);
  // मन्द-केन्द्र 'आधे शीघ्र सहित' स्थिति से बनता है, केवल मध्यम से नहीं (परिपाटी: ग्रह − मन्दोच्च)
  assert.ok(Math.abs(r.mandaKendra - ((r.withHalfShighra - 120) % 360 + 360) % 360) < 1e-9);
});

test('शीघ्र-केन्द्र मध्यम रवि − मध्यम मंगल (मन्दसंस्कृत से नहीं)', () => {
  const r = run();
  assert.ok(Math.abs(r.kendra1 - ((200 - r.madhyamaDeg) % 360 + 360) % 360) < 1e-9);
});

test('मध्यम रवि बदले तो मन्द भी बदलता है — क्योंकि आधा शीघ्र पहले लगता है (पुस्तक का क्रम)', () => {
  const a = run({ madhyamaRaviDeg: 200 }), b = run({ madhyamaRaviDeg: 210 });
  assert.ok(Math.abs(a.madhyamaDeg - b.madhyamaDeg) < 1e-12);   // मध्यम नहीं बदलता
  assert.ok(Math.abs(a.shighra1 - b.shighra1) > 1e-6);           // पहला शीघ्र बदलता
  assert.ok(Math.abs(a.mandaPhala - b.mandaPhala) > 1e-6);       // और इसीलिए मन्द भी
});

// --- पुस्तक के अपने हल किए उदाहरण से मिलान (मुद्रित पृ.40) ---
// पुस्तक: मन्दोच्च "४ राशिको" = १२०°; आधे शीघ्र सहित भौम = १० रा. १६ अं. ४४ क. ४० वि.
// और उससे मन्दफल = ३ अं. १३ क. ३२ वि.
test('पृ.53 का उदाहरण: मध्यम ९रा१३अं१५क२०वि − मन्दोच्च १२०° → मन्दफल ३अं१३क३२वि', () => {
  const withHalf = 9 * 30 + 13 + 15 / 60 + 20 / 3600;      // २८३.२५६° (पृ.53 का मध्यम)
  const kendra = ((withHalf - 120) % 360 + 360) % 360;      // केन्द्र = ग्रह − मन्दोच्च (पृ.38, पृ.53)
  assert.ok(Math.abs(kendra - 163.256) < 0.001, String(kendra));
  const r = phalaFromAnkaTable(kendra, [0, 29, 57, 85, 109, 124, 130]);
  const phala = r.phala * r.sign;
  const book = 3 + 13 / 60 + 32 / 3600;                     // ३.२२६°
  assert.ok(Math.abs(Math.abs(phala) - book) < 0.005, `हमारा ${phala.toFixed(4)} vs पुस्तक ${book.toFixed(4)}`);
  // चिह्न: केन्द्र १६३.२५६ (पहली छह राशि) → ऋण (पंचांग-पुष्ट परिपाठी)
});

test('मन्दोच्च १२०° पुस्तक का मान है (४ राशि), और केन्द्र ग्रह − मन्दोच्च से बनता है', () => {
  const r = run();
  assert.ok(Math.abs(r.mandaKendra - ((r.withHalfShighra - 120) % 360 + 360) % 360) < 1e-9);
});

test('chakra छूटे तो स्पष्ट त्रुटि (डिफ़ॉल्ट दिन-संख्या नहीं चलेगी) — debug 2026-12', () => {
  assert.throws(() => mangalaChain({ ahargana: 1521, madhyamaRaviDeg: 200 }), /chakra/);
});
