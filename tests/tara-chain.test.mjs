// किसी भी तारे की पूरी कड़ी — पुस्तक के मंगल-उदाहरण (पृ.39–40) से हर मध्य-अंक पर जाँच
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { taraChain } from '../src/madhyamadhikara/tara-chain.mjs';

const D = (r, a, k, v = 0) => r * 30 + a + k / 60 + v / 3600;
const BOOK = { madhyamaRavi: D(1, 4, 13, 42), madhyamaGraha: D(9, 29, 55, 13) };   // पृ.39

test('पृ.39 — शीघ्र-केन्द्र ३ रा. ४ अं. १८ क. २९ वि. = ९४.३०८°', () => {
  const r = taraChain('mangala', BOOK);
  assert.ok(Math.abs(r.kendra1 - D(3, 4, 18, 29)) < 0.001, String(r.kendra1));
});

test('पृ.40 — आधे शीघ्र सहित 10|16|44|40', () => {
  const r = taraChain('mangala', BOOK);
  // निरन्तर दशमलव अन्तर्वेशन, मुद्रित पूर्ण-विकला क्रम से एक विकला के भीतर।
  assert.ok(Math.abs(r.withHalf - D(10, 16, 44, 40)) * 3600 < 2, String(r.withHalf));
});

test('पृ.40 — मन्दफल ३ अं. १३ क. ३२ वि. = ३.२२६° (धन)', () => {
  const r = taraChain('mangala', BOOK);
  assert.ok(Math.abs(r.mandaPhala - D(0, 3, 13, 32)) * 3600 < 2, String(r.mandaPhala));
  assert.ok(r.mandaPhala > 0);
});

test('पृ.40 — मन्द-संस्कृत १० रा. ३ अं. ८ क. ४५ वि. = ३०३.१४६°', () => {
  const r = taraChain('mangala', BOOK);
  assert.ok(Math.abs(r.mandaSanskrta - D(10, 3, 8, 45)) * 3600 < 2, String(r.mandaSanskrta));
});

test('पाँचों ग्रह कड़ी चला सकते हैं और स्पष्ट ०–३६० में आता है', () => {
  for (const p of ['mangala', 'budha', 'guru', 'shukra', 'shani']) {
    const r = taraChain(p, { madhyamaRavi: BOOK.madhyamaRavi, madhyamaGraha: 100 });
    assert.ok(r.sphuta >= 0 && r.sphuta < 360, p);
    assert.ok(Math.abs(r.sphuta - r.mean) < 60, `${p}: स्पष्ट मध्यम से ६०° से अधिक दूर`);
  }
});

test('source — डिफ़ॉल्ट book; modern यहाँ स्पष्ट त्रुटि देता है (debug 2026-12)', () => {
  const a = taraChain('mangala', BOOK);
  const b = taraChain('mangala', { ...BOOK, source: 'book' });
  assert.equal(a.source, 'book');
  assert.equal(b.source, 'book');
  assert.ok(Math.abs(a.sphuta - b.sphuta) < 1e-12);
  // पहले modern भी चुपचाप वही book-फल stamp करके लौटाता था — अब स्पष्ट त्रुटि
  assert.throws(() => taraChain('mangala', { ...BOOK, source: 'modern' }), /modern.*नहीं|कोई रूप नहीं/);
  assert.throws(() => taraChain('mangala', { ...BOOK, source: 'mix' }), /अज्ञात source/);
});

test('सुरक्षा — अज्ञात ग्रह व अमान्य इनपुट', () => {
  assert.throws(() => taraChain('rahu', { madhyamaGraha: 10, madhyamaRavi: 20 }), /अज्ञात ग्रह/);
  assert.throws(() => taraChain('mangala', { madhyamaGraha: NaN, madhyamaRavi: 20 }), /अमान्य/);
});
