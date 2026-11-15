// मध्यम चन्द्र की पूरी साधना — ग्रहलाघव, मुद्रित पन्ना 30
//
// पन्ना 30 का उदाहरण: (अहर्गणोत्पन्न चन्द्र) − (चन्द्र ध्रुव × चक्र) + (चन्द्र क्षेपक) = मध्यम चन्द्र
// छपे अंक: ९।२१।५३।३६ − ५।१४।२३।३१ + १।११।१९।६ = ४।१८।२६।५५
// पर ये अंक आपस में नहीं मिलते (नीचे todo देखें) — इसलिए अभी केवल जोड़-घटाव की संरचना जाँची जाती है।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chandraSadhana } from '../src/madhyamadhikara/chandra-sadhana.mjs';
import { dmsToDegrees } from '../src/core/units.mjs';

test('संरचना: मध्यम = अहर्गणोत्पन्न − ध्रुव×चक्र + क्षेपक', () => {
  const r = chandraSadhana({ aharganaChandraDeg: 300, dhruvaChakraDeg: 5, kshepakaDeg: 41 });
  assert.equal(r.total, 336);
  assert.equal(r.rashi, 11);          // ३३६ अंश = ११ राशि ६ अंश
  assert.equal(r.dms.amsha, 6);
});

test('क्षेपक हटाने पर फल ४१ अंश घट जाता है (रैखिकता)', () => {
  const a = chandraSadhana({ aharganaChandraDeg: 300, dhruvaChakraDeg: 5, kshepakaDeg: 41 });
  const b = chandraSadhana({ aharganaChandraDeg: 300, dhruvaChakraDeg: 5, kshepakaDeg: 0 });
  assert.ok(Math.abs((a.total - b.total) - 41) < 1e-9);
});

test('ज्ञात अंतर — पृ.30 के छपे अंक आपस में नहीं मिलते', { todo: '९।२१।५३।३६ − ५।१४।२३ + १।११।१९।६ से ४।१८।२६।५५ नहीं आता; और ध्रुव × ४१ = ५।१४।२३ भी ०।३।४६।११ से नहीं बनता — पन्ना दोबारा पढ़ना है' }, () => {
  const A = dmsToDegrees(9, 21, 53, 36), D = dmsToDegrees(0, 5, 14, 23), K = dmsToDegrees(1, 11, 19, 6);
  const r = chandraSadhana({ aharganaChandraDeg: A, dhruvaChakraDeg: D, kshepakaDeg: K });
  assert.equal(r.rashi, 4);
  assert.equal(r.dms.amsha, 18);
});

test('सुरक्षा — अमान्य इनपुट पर स्पष्ट त्रुटि', () => {
  assert.throws(() => chandraSadhana({ aharganaChandraDeg: -1, dhruvaChakraDeg: 0, kshepakaDeg: 0 }), /aharganaChandraDeg/);
  assert.throws(() => chandraSadhana({ aharganaChandraDeg: 1, dhruvaChakraDeg: NaN, kshepakaDeg: 0 }), /dhruvaChakraDeg/);
});
