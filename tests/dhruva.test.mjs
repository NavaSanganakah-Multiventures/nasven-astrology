// ध्रुव × चक्र व अहर्गणोत्पन्न राहु — 1925 खेमराज, मुद्रित पृ.28 का राहु-उदाहरण
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dhruvaTimesChakra, aharganajaRahu, dhruva } from '../src/madhyamadhikara/dhruva.mjs';
import { dmsToDegrees } from '../src/core/units.mjs';

test('पृ.28 — राहु का ध्रुव ७।२।५० (श्लोक-सारणी) और क्षेपक ०।२७।३८ (खेमराज सारणी) अलग हैं', () => {
  const d = dhruva('rahu');
  assert.deepEqual([d.rashi, d.amsha, d.kala, d.vikala], [7, 2, 50, 0]);
});

test('पृ.28 — राहु ध्रुव × चक्र ८ = ५६ राशि २२ अंश ४० कला → ३६० में घुमाकर ८।२२।४०', () => {
  const r = dhruvaTimesChakra('rahu', 8);
  assert.ok(Math.abs(r.fullDeg - (56 * 30 + 22 + 40 / 60)) < 1e-9, String(r.fullDeg));
  assert.equal(r.rashi, 8);
  assert.equal(r.dms.amsha, 22);   // पुस्तक ८।२३।४० छापती है — १ अंश की भूल (नीचे टिप्पणी)
  assert.ok(Math.abs(r.dms.kala - 40) <= 1, String(r.dms.kala));
});

test('ज्ञात अंतर — पृ.28 का छपा ८।२३।४० गणित से १ अंश बढ़ा है', { todo: '७।२।५० × ८ = ५६।२२।४० → mod ३६० = ८।२२।४०; पुस्तक ८।२३।४० छापती है (उधार/छपाई की भूल)' }, () => {
  const r = dhruvaTimesChakra('rahu', 8);
  assert.equal(r.dms.amsha, 23);
});

test('पृ.28 — अहर्गणोत्पन्न राहु (अहर्गण १५२१): ८० अंश ३ कला + ३३ कला ४८ विकला → ३६० में से घटाकर ९।९।२३', () => {
  // "एक स्थान में १९ का भाग दिया तो ८० अं० ३ क० ९ विकला … ४५ का भाग दिया तब ३३ कला ४८ विकला …
  //  दोनों लब्धियों को जोड़ा तब ८० अं. ३६ क. ५७ वि. … १२ राशियों में घटाया"
  const r = aharganajaRahu(1521);
  assert.ok(Math.abs(r.sumDeg - (80 + 36 / 60 + 57 / 3600)) < 0.01, String(r.sumDeg));
  assert.equal(r.rashi, 9);
  assert.equal(r.dms.amsha, 9);    // ३६० − ८०।३६।५७ = २७९।२३ = ९ रा० ९ अंश
  assert.ok(Math.abs(r.dms.kala - 23) <= 1, String(r.dms.kala));
});

test('चन्द्र ध्रुव ०।३।४६।११ × चक्र ४१ = ५।४।३४ (अंश ३।४६।११ × ४१ = १५४.५६°)', () => {
  const r = dhruvaTimesChakra('chandra', 41);
  assert.ok(Math.abs(r.reducedDeg - 154.5586) < 0.01, String(r.reducedDeg));
  assert.equal(r.rashi, 5);
  assert.equal(r.dms.amsha, 4);
});

test('ज्ञात अंतर — चन्द्र के लिए छपा ५।१४।२३ गणित से नहीं मिलता', { todo: '३।४६।११ × ४१ = १५४।३३ (५।४।३३) आता है; MLBD पृ.30 का ५।१४।२३।३१ कहीं से नहीं बनता — 1925 संस्करण से मिलाना बाकी' }, () => {
  assert.fail('TODO');
});

test('सुरक्षा — अमान्य चक्र पर त्रुटि', () => {
  assert.throws(() => dhruvaTimesChakra('rahu', -1), /chakra/);
  assert.throws(() => aharganajaRahu(NaN), /ahargana/);
});
