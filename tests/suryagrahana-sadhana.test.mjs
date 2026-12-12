// सूर्यग्रहण (अधिकार 6) — अमान्त काल व नतांश, ग्रहलाघव 1925
// मुद्रित पृ.196–197 = PDF 208–209; पृ.201 = PDF 213 (PDF = मुद्रित + १२)।
// अपेक्षित अंक पन्ने से पढ़े हैं; पूरी पढ़ाई docs/35-suryagrahana-lambana-1925.md में।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { amantaKala, nataAmsa, nati, suryaChandraBimba, khandaGrasa, sthitiGhatika, lambana, sparshaMokshaKala, istaGrasa } from '../src/grahana/surya.mjs';
import { dmsToDegrees, degreesToDms } from '../src/core/units.mjs';

const near = (a, b, eps, label) => assert.ok(Math.abs(a - b) < eps, `${label}: ${a} vs ${b}`);
// अंगुल/कला जैसे अ-कोणीय मानों के लिए केवल षष्टांश-पाठ (कोण का अर्थ नहीं)
const dms = (a, b = 0, c = 0) => a + b / 60 + c / 3600;

// पृ.197: स्पष्ट गति — सूर्य ६१।१५ (कला/दिन), चन्द्र १२।३।३०
const SUN_GATI = dmsToDegrees(0, 0, 61, 15);
const MOON_GATI = dmsToDegrees(0, 12, 3, 30);
// पृ.196–197: १२|३६ पर सूर्य-चन्द्र का शेष दीर्घांश ५।१६
const REMAINING = dmsToDegrees(0, 0, 5, 16);

test('पृ.197: शेष ५|१६, गति ६१|१५ व १२|३|३० → तिथिघटी ०|२८', () => {
  const r = amantaKala({
    panchangaGhati: 12, panchangaPala: 36,
    remainingDegrees: REMAINING, sunGati: SUN_GATI, moonGati: MOON_GATI,
  });
  near(r.tithiPala, 28.63, 0.02, 'तिथि-पल');
  // पुस्तक ने पूर्णांक ०|२८ छापा; हमारा २८।६३ उसी का सूक्ष्म मान है
  near(r.tithiPala - 28, 0.63, 0.02, 'छपे २८ से अन्तर');
});

test('पृ.197: पञ्चाङ्ग १२|३६ + तिथिघटी ०|२८ → पर्वान्त १३|४', () => {
  const r = amantaKala({
    panchangaGhati: 12, panchangaPala: 36,
    remainingDegrees: REMAINING, sunGati: SUN_GATI, moonGati: MOON_GATI,
  });
  assert.equal(r.ghati, 13);
  near(r.pala, 4.63, 0.02, 'पर्वान्त-पल');
  near(r.ghati * 60 + r.pala, 13 * 60 + 4, 0.7, 'कुल पल');
});

test('पृ.201: क्रान्ति २३|३४|३५ + अक्षांश २५|२६|४२ → नतांश ४९|१|१७ (दक्षिण)', () => {
  const nata = nataAmsa({
    kranti: dmsToDegrees(0, 23, 34, 35),
    aksha: dmsToDegrees(0, 25, 26, 42),
  });
  assert.deepEqual(degreesToDms(nata), { rashi: 1, amsha: 19, kala: 1, vikala: 17 });
});

test('विपरीत दिशा: क्रान्ति दक्षिण + अक्षांश उत्तर → अन्तर', () => {
  const nata = nataAmsa({
    kranti: dmsToDegrees(0, 23, 34, 35),
    aksha: -dmsToDegrees(0, 25, 26, 42),
  });
  // २५|२६|४२ − २३|३४|३५ = १|५२|०७ (उत्तर)
  assert.deepEqual(degreesToDms(Math.abs(nata)), { rashi: 0, amsha: 1, kala: 52, vikala: 7 });
  assert.ok(nata < 0, 'उत्तर दिशा ऋणात्मक');
});

test('पृ.203: नतांश ४९|१|१७ → नति १२|१६ (दक्षिण)', () => {
  const nata = dmsToDegrees(1, 19, 1, 17); // ४९|१|१७
  const r = nati({ nataAmsa: nata, divisor: dmsToDegrees(0, 5, 13, 49) });
  near(r.dashamsha, 4.9, 0.01, 'दशमांश ४|५४');
  near(r.phala, 64 + 11 / 60, 0.03, 'फल ६४|११');
  near(r.natiKala, 12 + 16 / 60, 0.02, 'नति १२|१६ कला');
  // कोड की परिपाटी: `nati` अंश में (कला ÷ ६०) = ०|१२|१६–१७
  near(r.nati, (12 + 16 / 60) / 60, 0.0005, 'नति अंश में');
  assert.deepEqual(degreesToDms(r.nati), { rashi: 0, amsha: 0, kala: 12, vikala: 17 });
});

test('पृ.203: सूर्य ६१|१५ व चन्द्र १२|३|३० से बिम्ब ११|८ व ९|४९', () => {
  const b = suryaChandraBimba({ sunGati: SUN_GATI, moonGati: MOON_GATI });
  near(b.suryaBimba, 11 + 8 / 60, 0.01, 'सूर्यबिम्ब ११|८');
  // पुस्तक ९|४९ छापता है; सूत्र-गणना ९|४७ देती है (२ कला अन्तर docs/35 में दर्ज)
  near(b.chandraBimba, 9 + 49 / 60, 0.05, 'चन्द्रबिम्ब (पुस्तक ९|४९)');
});

test('पृ.203: खण्ड १०|२८ व ग्रास ८|६', () => {
  const b = suryaChandraBimba({ sunGati: SUN_GATI, moonGati: MOON_GATI });
  const shara = dms(2, 22); // २|२२ अंगुल
  const kg = khandaGrasa({
    chhadaka: b.chandraBimba, chhadya: b.suryaBimba, shara,
  });
  near(kg.khanda, 10 + 28 / 60, 0.02, 'खण्ड १०|२८');
  near(kg.grasa, 8 + 6 / 60, 0.02, 'ग्रास ८|६');
  // शर खण्ड से बड़ा हो तो ग्रास ऋणात्मक — ग्रहण नहीं
  const none = khandaGrasa({ chhadaka: b.chandraBimba, chhadya: b.suryaBimba, shara: 12 });
  assert.ok(none.grasa < 0, 'खण्ड से बड़े शर पर ग्रास ऋणात्मक');
});

test('पृ.203: स्थिति २|४४ घटी', () => {
  const b = suryaChandraBimba({ sunGati: SUN_GATI, moonGati: MOON_GATI });
  const shara = dms(2, 22); // २|२२ अंगुल
  const kg = khandaGrasa({ chhadaka: b.chandraBimba, chhadya: b.suryaBimba, shara });
  const st = sthitiGhatika({
    khanda: kg.khanda, shara, grasa: kg.grasa, grahyaBimba: b.chandraBimba,
  });
  near(st, 2 + 44 / 60, 0.02, 'स्थिति २|४४ घटी');
});

test('पृ.205: स्पर्श-लम्बन — नतांश ४६|५|२१, विश्लेष १९|१|२१ → हार १७|४२, लम्बन १|१७', () => {
  const r = lambana({
    nataAmsa: dmsToDegrees(1, 16, 5, 21), // ४६|५|२१
    vishlesha: dmsToDegrees(0, 19, 1, 21),
    paksa: 'sparsha',
  });
  near(r.d, 1 + 54 / 60, 0.01, 'दशमांश १|५४');
  near(r.shakra, 12 + 6 / 60, 0.02, 'शक्र १२|६');
  near(r.varga, 4 + 28 / 60, 0.08, 'वर्ग ४|२८');
  near(r.hara, 17 + 42 / 60, 0.15, 'हार १७|४२');
  // पुस्तक १|१७ = ७७ पल; सूक्ष्म गणना ७८.५ पल (पूर्णांकन)
  near(r.magnitudePala, 77, 2, 'लम्बन परिमाण १|१७ (पल)');
  assert.ok(r.lambana < 0 && r.pala < 0, 'स्पर्श-लम्बन ऋण');
});

test('पृ.206: मोक्ष-लम्बन — नतांश ४९|९|१०, विश्लेष १३|४१|५ → हार १८|२८, लम्बन ०|५६', () => {
  const r = lambana({
    nataAmsa: dmsToDegrees(1, 19, 9, 10), // ४९|९|१०
    vishlesha: dmsToDegrees(0, 13, 41, 5),
    paksa: 'moksha',
  });
  near(r.d, 1 + 22 / 60, 0.01, 'दशमांश १|२२');
  near(r.varga, 4 + 59 / 60, 0.02, 'वर्ग ४|५९');
  near(r.hara, 18 + 28 / 60, 0.05, 'हार १८|२८');
  near(r.pala, 56, 0.5, 'लम्बन ०|५६ (पल)');
  assert.ok(r.lambana > 0, 'मोक्ष-लम्बन धन');
  // १४ − १|२२ = १२|३८ ही ०|५६ देता है (पुस्तक की छपी १७|१५ से गणना नहीं बनती)
  near(r.shakra, 12 + 38 / 60, 0.01, 'शक्र १२|३८');
});

test('पृ.206: मध्य १३|४, स्थिति २|४४, लम्बन −१|१७/ +०|५६ → स्पर्श ९|३, मोक्ष १६|४४', () => {
  const r = sparshaMokshaKala({
    madhya: 13 + 4 / 60,
    sthiti: 2 + 44 / 60,
    lambanaSparsha: -(1 + 17 / 60),
    lambanaMoksha: 56 / 60,
  });
  near(r.sparsha, 9 + 3 / 60, 0.02, 'स्पर्श ९|३');
  near(r.moksha, 16 + 44 / 60, 0.02, 'मोक्ष १६|४४');
});

test('ऋणात्मक नतांश व ऋणात्मक विश्लेष भी चलते हैं (वर्ग/निरपेक्ष)', () => {
  const pos = lambana({
    nataAmsa: dmsToDegrees(1, 19, 9, 10), vishlesha: dmsToDegrees(0, 13, 41, 5), paksa: 'moksha',
  });
  const neg = lambana({
    nataAmsa: -dmsToDegrees(1, 19, 9, 10), vishlesha: -dmsToDegrees(0, 13, 41, 5), paksa: 'moksha',
  });
  near(neg.magnitude, pos.magnitude, 1e-12, 'चिह्न से परिमाण नहीं बदलता');
});

test('पृ.207: इष्ट १, छन्न ८|६, अन्तर ७|४१ → इष्ट-ग्रास २|३६', () => {
  const g = istaGrasa({
    ishtaGhati: 1,
    chhanna: 8 + 6 / 60,
    antara: 7 + 41 / 60,
  });
  // (१×२×८|६) ÷ ७|४१ = २|६; + रूपार्ध ०|३० = २|३६
  near(g, 2 + 36 / 60, 0.02, 'इष्ट-ग्रास २|३६');
});

test('इष्ट-ग्रास सीमा: इष्ट ठीक अन्तर/२ (मध्य) पर अनुमत = छन्न + रूपार्ध', () => {
  const antara = 7 + 41 / 60;
  const chhanna = 8 + 6 / 60;
  const g = istaGrasa({ ishtaGhati: antara / 2, chhanna, antara });
  near(g, chhanna + 0.5, 1e-9, 'मध्य पर छन्न + ०.५');
});

test('अमान्य इनपुट पर स्पष्ट त्रुटि', () => {
  assert.throws(() => amantaKala({
    panchangaGhati: 12, remainingDegrees: REMAINING,
    sunGati: MOON_GATI, moonGati: SUN_GATI,
  }), /चन्द्रगति/);
  assert.throws(() => amantaKala({
    panchangaGhati: -1, remainingDegrees: REMAINING,
    sunGati: SUN_GATI, moonGati: MOON_GATI,
  }), /पञ्चाङ्ग/);
  assert.throws(() => nataAmsa({ kranti: NaN, aksha: 10 }), /क्रान्ति/);
  assert.throws(() => nati({ nataAmsa: -1, divisor: 5 }), /नतांश/);
  assert.throws(() => nati({ nataAmsa: 40, divisor: 0 }), /भाजक/);
  assert.throws(() => suryaChandraBimba({ sunGati: -1, moonGati: 12 }), /सूर्यगति/);
  assert.throws(() => sthitiGhatika({ khanda: 10, shara: 2, grasa: 0, grahyaBimba: 9 }), /ग्रास/);
  assert.throws(() => sthitiGhatika({ khanda: 10, shara: 2, grasa: 8, grahyaBimba: 0 }), /ग्राह्य/);
  assert.throws(() => lambana({ nataAmsa: 40, vishlesha: 10, paksa: 'गलत' }), /पक्ष/);
  assert.throws(() => lambana({ nataAmsa: NaN, vishlesha: 10, paksa: 'moksha' }), /नतांश/);
  assert.throws(() => lambana({ nataAmsa: 40, vishlesha: 140, paksa: 'moksha' }), /विश्लेष/);
  assert.throws(() => sparshaMokshaKala({ madhya: 13, sthiti: -1, lambanaSparsha: 0, lambanaMoksha: 0 }), /स्थिति/);
  assert.throws(() => sparshaMokshaKala({ madhya: 13, sthiti: 2, lambanaSparsha: 4, lambanaMoksha: 0 }), /स्पर्श/);
  assert.throws(() => istaGrasa({ ishtaGhati: 1, chhanna: 8, antara: 0 }), /अन्तर/);
  assert.throws(() => istaGrasa({ ishtaGhati: -1, chhanna: 8, antara: 7 }), /इष्ट/);
  assert.throws(() => istaGrasa({ ishtaGhati: 0, chhanna: 8, antara: 7 }), /इष्ट/);
  assert.throws(() => istaGrasa({ ishtaGhati: 5, chhanna: 8, antara: 7 }), /प्रथम-अर्ध/);
});
