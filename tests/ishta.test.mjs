import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ghatiPalToDays, deshantaraKala, ishtaPosition, UJJAIN_LON_DEG } from '../src/core/ishta.mjs';

test('१३ घटी ४४ पल = ३२९.६ मिनट = ०.२२८८९ दिन', () => {
  const t = ghatiPalToDays(13, 44);
  assert.ok(Math.abs(t.minutes - 329.6) < 1e-9);
  assert.ok(Math.abs(t.days - 329.6 / 1440) < 1e-12);
});

test('देशान्तर-संस्कार — पृ.24 का नियम: योजन ÷ ६ = कला', () => {
  // १२ योजन का अंतर → २ कला
  const d = deshantaraKala(UJJAIN_LON_DEG - 2);
  assert.ok(Math.abs(d.kala - 2) < 1e-9, String(d.kala));
  assert.equal(d.sign, 1);   // पूर्व में हो तो धन
});

test('इष्टकाल पर स्थिति = उदय-स्थिति + गति × समय (+ देशान्तर)', () => {
  const p = ishtaPosition({ udayaDeg: 202.8617, gatiDeg: 0.98556, ghati: 13, pal: 44 });
  assert.ok(Math.abs(p.ishtaMove - 0.98556 * (329.6 / 1440)) < 1e-9);
  assert.ok(p.deg > 202.8617 && p.deg < 204);
});

test('सुरक्षा — अमान्य इनपुट', () => {
  assert.throws(() => ghatiPalToDays(-1), /ghati/);
  assert.throws(() => deshantaraKala(NaN), /lonDeg|रेखांश/);
});

test('देशान्तर-सुधार चाप में जुड़ता है, गति से गुणा नहीं (CRITICAL सुधार)', () => {
  // २ कला का अंतर = २/६० अंश, गति कुछ भी हो
  const a = ishtaPosition({ udayaDeg: 100, gatiDeg: 0.5, ghati: 0, lonDeg: UJJAIN_LON_DEG - 2 });
  const b = ishtaPosition({ udayaDeg: 100, gatiDeg: 3, ghati: 0, lonDeg: UJJAIN_LON_DEG - 2 });
  assert.ok(Math.abs(a.deshMove - 2 / 60) < 1e-9, String(a.deshMove));
  assert.ok(Math.abs(a.deshMove - b.deshMove) < 1e-12, 'गति बदलने से देशान्तर-सुधार नहीं बदलना चाहिए');
});
