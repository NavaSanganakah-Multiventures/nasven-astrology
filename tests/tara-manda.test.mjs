// ताराओं का मन्दफल — मंगल (सूर्यकेन्द्रित मिलान)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { taraMandaSphuta, TARA_WITH_MANDA } from '../src/madhyamadhikara/tara-manda.mjs';

test('मंगल का मन्द जुड़ा है', () => {
  assert.deepEqual(TARA_WITH_MANDA, ['mangala']);
});

test('मंगल की मन्द-स्थिति — परम फल १०.६° और भुज ०–९०', () => {
  const r = taraMandaSphuta('mangala', new Date('2026-11-15T01:15:00Z'));
  assert.ok(Math.abs(r.phala) <= 10.6 + 1e-9);
  assert.ok(r.bhuja >= 0 && r.bhuja <= 90);
});

test('चिह्न सूर्य/चन्द्र जैसा: केन्द्र ०–१८० में स्पष्ट = मध्यम − फल', () => {
  // केन्द्र ऐसा चुनें कि ०–१८० में पड़े; तब स्पष्ट मध्यम से छोटा होना चाहिए
  const d = new Date('2026-11-15T01:15:00Z');
  const r = taraMandaSphuta('mangala', d);
  if (r.kendra < 180) {
    assert.ok(r.deg < r.mean + 1e-9, `kendra ${r.kendra.toFixed(1)} → deg ${r.deg.toFixed(2)} mean ${r.mean.toFixed(2)}`);
  } else {
    assert.ok(r.deg > r.mean - 1e-9);
  }
});

test('अपग स्थिर है — ४५० वर्षों में भी वही १३२° रहता है (इसीलिए केन्द्र-गणना बदलती रहती है)', () => {
  const a = taraMandaSphuta('mangala', new Date('1600-01-01T06:00:00Z'));
  const b = taraMandaSphuta('mangala', new Date('2050-06-01T06:00:00Z'));
  // अपग स्थिर है, इसलिए दोनों समय केन्द्र = मध्यम − १३२°
  assert.ok(Math.abs(((a.mean - 132) % 360 + 360) % 360 - a.kendra) < 1e-9);
  assert.ok(Math.abs(((b.mean - 132) % 360 + 360) % 360 - b.kendra) < 1e-9);
  // और दोनों समय भुज अलग होनी चाहिए (क्योंकि मध्यम चलता है) — यही जाँच बताती है कि गणना जीवित है
  assert.notEqual(a.bhuja.toFixed(3), b.bhuja.toFixed(3));
});

test('सुरक्षा — जिन ग्रहों का मन्द नहीं जुड़ा, उन पर स्पष्ट त्रुटि', () => {
  assert.throws(() => taraMandaSphuta('guru', new Date()), /मन्द अभी नहीं जुड़ा/);
});
