// 1925 खेमराज: ध्रुव पृ.8, क्षेपक पृ.9, राहु पृ.13; पुराने मिश्रित संस्करण के अंकों का वर्गीकरण अलग।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dhruvaTimesChakra, aharganajaRahu, dhruva, madhyamaFromParts } from '../src/madhyamadhikara/dhruva.mjs';
import { madhyamaChandraUchcha } from '../src/madhyamadhikara/chandrochcha-rahu.mjs';

test('पृ.8–9 — राहु का ध्रुव ७।२।५० (श्लोक-सारणी) और क्षेपक ०।२७।३८ (खेमराज सारणी) अलग हैं', () => {
  const d = dhruva('rahu');
  assert.deepEqual([d.rashi, d.amsha, d.kala, d.vikala], [7, 2, 50, 0]);
});

test('पृ.13 — राहु ध्रुव × चक्र ८ = ५६ राशि २२ अंश ४० कला → ३६० में घुमाकर ८।२२।४०', () => {
  const r = dhruvaTimesChakra('rahu', 8);
  assert.ok(Math.abs(r.fullDeg - (56 * 30 + 22 + 40 / 60)) < 1e-9, String(r.fullDeg));
  assert.equal(r.rashi, 8);
  assert.equal(r.dms.amsha, 22);
  assert.ok(Math.abs(r.dms.kala - 40) <= 1, String(r.dms.kala));
});

test('मूल पृ.13 (PDF29) में ध्रुव फल 8।22।40।0 ही छपा है, पुराना 8।23।40 मान प्रमाण नहीं', () => {
  assert.deepEqual(dhruvaTimesChakra('rahu',8).dms,{rashi:8,amsha:22,kala:40,vikala:0});
});

test('पृ.13 — अहर्गणोत्पन्न राहु (legacy continuous helper) (अहर्गण १५२१): ८० अंश ३ कला + ३३ कला ४८ विकला → ३६० में से घटाकर ९।९।२३', () => {
  // "एक स्थान में १९ का भाग दिया तो ८० अं० ३ क० ९ विकला … ४५ का भाग दिया तब ३३ कला ४८ विकला …
  //  दोनों लब्धियों को जोड़ा तब ८० अं. ३६ क. ५७ वि. … १२ राशियों में घटाया"
  const r = aharganajaRahu(1521);
  assert.ok(Math.abs(r.sumDeg - (80 + 36 / 60 + 57 / 3600)) < 0.01, String(r.sumDeg));
  assert.equal(r.rashi, 9);
  assert.equal(r.dms.amsha, 9);    // ३६० − ८०।३६।५७ = २७९।२३ = ९ रा० ९ अंश
  assert.ok(Math.abs(r.dms.kala - 23) <= 1, String(r.dms.kala));
});

test('Legacy अंकगणित: चन्द्र ध्रुव ०।३।४६।११ × ४१ = ५।४।३३।३१', () => {
  const r = dhruvaTimesChakra('chandra', 41);
  assert.ok(Math.abs(r.reducedDeg - 154.5586) < 0.01, String(r.reducedDeg));
  assert.deepEqual(r.dms,{rashi:5,amsha:4,kala:33,vikala:31});
});

test('मूल पृ.12 चन्द्र ध्रुव×8 = 1।0।9।28; 41-चक्र केवल अंकगणितीय regression', () => {
  assert.deepEqual(dhruvaTimesChakra('chandra',8).dms,{rashi:1,amsha:0,kala:9,vikala:28});
  assert.deepEqual(dhruvaTimesChakra('chandra',41).dms,{rashi:5,amsha:4,kala:33,vikala:31});
});

test('सुरक्षा — अमान्य चक्र पर त्रुटि', () => {
  assert.throws(() => dhruvaTimesChakra('rahu', -1), /chakra/);
  assert.throws(() => aharganajaRahu(NaN), /ahargana/);
});

test('मूल पृ.12–13 चन्द्रोच्च, मुद्रित अन्तिम 43।54 के उलटे अंक से वास्तविक गणित अलग', () => {
  const born=madhyamaChandraUchcha(1521);
  assert.deepEqual(born.dms,{rashi:5,amsha:19,kala:21,vikala:43});
  const r=madhyamaFromParts({aharganaBornDeg:born.totalDeg%360,planet:'chandraUchcha',chakra:8});
  assert.deepEqual(r.dms,{rashi:10,amsha:14,kala:54,vikala:43});
});

test('पूरी कड़ी में ध्रुव और क्षेपक दोनों लगते हैं (एक भी छोड़ने पर फल बदल जाता है)', () => {
  const full = madhyamaFromParts({ aharganaBornDeg: 169.034, planet: 'chandraUchcha', chakra: 8 });
  assert.ok(full.dhruvaChakraDeg > 20 && full.kshepakaDeg > 160);
  const noKshepaka = madhyamaFromParts({ aharganaBornDeg: 169.034, planet: 'chandraUchcha', chakra: 8, kshepakaDeg: 0 });
  assert.ok(Math.abs(full.reducedDeg - noKshepaka.reducedDeg) > 160, 'क्षेपक छोड़ने पर फल बदलना चाहिए');
});

// --- 1925 खेमराज, मुद्रित पृ.8 (PDF24) का ध्रुव-कोष्ठक (नौ ग्रह) ---
test('पृ.8 (PDF24, 1925 खेमराज) — ध्रुव-सारणी के नौ मान जैसे छपे हैं', () => {
  const printed = {
    surya: [0, 1, 49, 11], chandra: [0, 3, 46, 11], chandraUchcha: [9, 2, 45, 0],
    rahu: [7, 2, 50, 0], mangala: [1, 25, 32, 0], budhaKendra: [4, 3, 27, 0],
    guru: [0, 26, 18, 0], shukraKendra: [1, 14, 2, 0], shani: [7, 15, 42, 0],
  };
  for (const [k, v] of Object.entries(printed)) {
    const d = dhruva(k);
    assert.deepEqual([d.rashi, d.amsha, d.kala, d.vikala], v, k);
  }
});

test('ध्रुव सदा घटता है, क्षेपक सदा जुड़ता है — Director का निर्देश (श्लोक ९: "ध्रुवोनः स्वक्षेपयुक्")', () => {
  const r = madhyamaFromParts({ aharganaBornDeg: 100, planet: 'chandra', chakra: 10 });
  const dc = dhruvaTimesChakra('chandra', 10).reducedDeg;
  const ks = r.kshepakaDeg;
  assert.ok(Math.abs(r.reducedDeg - (((100 - dc + ks) % 360) + 360) % 360) < 1e-9);
  assert.ok(dc > 0 && ks > 0);
});
