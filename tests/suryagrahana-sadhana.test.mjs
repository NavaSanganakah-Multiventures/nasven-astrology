// सूर्यग्रहण (अधिकार 6) — अमान्त काल व नतांश, ग्रहलाघव 1925
// मुद्रित पृ.196–197 = PDF 208–209; पृ.201 = PDF 213 (PDF = मुद्रित + १२)।
// अपेक्षित अंक पन्ने से पढ़े हैं; पूरी पढ़ाई docs/35-suryagrahana-lambana-1925.md में।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { amantaKala, nataAmsa } from '../src/grahana/surya.mjs';
import { dmsToDegrees, degreesToDms } from '../src/core/units.mjs';

const near = (a, b, eps, label) => assert.ok(Math.abs(a - b) < eps, `${label}: ${a} vs ${b}`);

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
});
