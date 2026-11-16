// अहर्गणोत्पन्न मंगल — पुस्तक (1925 पृ.29) के उदाहरण से
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { taraAharganaja } from '../src/madhyamadhikara/tara-aharganaja.mjs';
import { degreesToDms } from '../src/core/units.mjs';

test('पृ.29 — अहर्गण १५२१: १५२१० ÷ १९ = ८०० अं. ३१ क. ३४ वि. (पुस्तक जैसा)', () => {
  const r = taraAharganaja('mangala', 1521);
  assert.equal(r.A, 15210);
  // पुस्तक अंशों को जोड़कर गिनती है (राशि में नहीं), इसलिए कुल अंश से जाँच
  assert.ok(Math.abs(r.amshaDeg - (800 + 31 / 60 + 34 / 3600)) < 0.01, String(r.amshaDeg));
  const d = degreesToDms(r.amshaDeg);
  assert.equal(d.kala, 31);
  assert.equal(d.vikala, 35);   // हमारा ३५; पुस्तक ने ३४ लिखा (एक विकला काटकर) — अंतर जान-बूझकर दर्ज है
});

test('पृ.29 — कलादि १५२१० ÷ ७३ ≈ २०८ कला (पुस्तक: २०८ क. २५ वि.; हमारा २१ वि.)', () => {
  const r = taraAharganaja('mangala', 1521);
  const kalas = r.kalaDeg * 60;
  // १५२१० ÷ ७३ = २०८.३५६ — सूत्र से ही निकाला, अंक हाथ से नहीं लिखा
  assert.ok(Math.abs(kalas - 15210 / 73) < 1e-9, String(kalas));
});

test('पृ.29 — अंतर ७९७ अं. ३ क. (पुस्तक में "७२७" छपा है, वह ७९७ का छपाई-दोष है)', () => {
  const r = taraAharganaja('mangala', 1521);
  // ८००।३१।३४ − ३।२८।२१ = ७९७।३।१३  (मॉड ३६० = ७७।३।१३)
  const d = degreesToDms(r.deg);
  assert.equal(d.rashi, 2);          // ७७° = २ राशि
  assert.equal(d.amsha, 17);         // ७७ − ६० = १७
});

test('सुरक्षा — अज्ञात तारे व अमान्य अहर्गण पर त्रुटि', () => {
  assert.throws(() => taraAharganaja('guru', 100), /नहीं जुड़ी/);
  assert.throws(() => taraAharganaja('mangala', -1), /ahargana/);
});
