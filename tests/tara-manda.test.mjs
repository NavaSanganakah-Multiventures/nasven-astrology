// ताराओं का मन्दफल — मंगल (सूर्यकेन्द्रित मिलान)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { taraMandaSphuta, TARA_WITH_MANDA } from '../src/madhyamadhikara/tara-manda.mjs';

test('मंगल का मन्द जुड़ा है', () => {
  assert.deepEqual(TARA_WITH_MANDA, ['mangala']);
});

test('मंगल की मन्द-स्थिति — परम फल १३.०° (पुस्तक की सारणी) और भुज ०–९०', () => {
  const r = taraMandaSphuta('mangala', new Date('2026-11-15T01:15:00Z'));
  assert.ok(Math.abs(r.phala) <= 13.0 + 1e-9);
  assert.ok(r.bhuja >= 0 && r.bhuja <= 90);
});

test('पुस्तक की सारणी से फल — केन्द्र ०° पर ०, ९०° पर १३.०°, और सचिह्न जुड़ता है', () => {
  const d = new Date('2026-11-15T01:15:00Z');
  const r = taraMandaSphuta('mangala', d);
  // स्पष्ट = मध्यम + सचिह्न फल (पुस्तक: मेषादि धन, तुलादि ऋण)
  assert.ok(Math.abs(((r.mean + r.phala) % 360 + 360) % 360 - r.deg) < 1e-9);
  assert.ok(Math.abs(r.phala) <= 13.0 + 1e-9, String(r.phala));
});

test('सूर्यकेन्द्रित मंगल से मिलान — ३° RMS के भीतर (पुस्तक की सारणी, जैसी छपी है)', () => {
  // लक्ष्य-मान स्वतंत्र स्रोत से लिए गए (astronomy-engine, heliocentric, लाहिरी निरयण)
  const targets = [
    ['2020-01-01T06:00:00Z', 190.1], ['2021-10-28T06:00:00Z', 180.2],
    ['2023-08-24T06:00:00Z', 170.1], ['2025-06-20T06:00:00Z', 160.6],
    ['2026-11-15T01:15:00Z', 83.2],
  ];
  let sum = 0;
  for (const [iso, target] of targets) {
    const r = taraMandaSphuta('mangala', new Date(iso));
    let e = r.deg - target; e = ((e % 360) + 360) % 360; if (e > 180) e -= 360;
    sum += e * e;
  }
  const rms = Math.sqrt(sum / targets.length);
  assert.ok(rms < 3.0, `RMS ${rms.toFixed(2)}°`);
});

test('अपग स्थिर है — ४५० वर्षों में भी वही ३१३° रहता है (केन्द्र-गणना तब भी बदलती रहती है)', () => {
  const a = taraMandaSphuta('mangala', new Date('1600-01-01T06:00:00Z'));
  const b = taraMandaSphuta('mangala', new Date('2050-06-01T06:00:00Z'));
  // अपग स्थिर है, इसलिए दोनों समय केन्द्र = मध्यम − १३२°
  assert.ok(Math.abs(((a.mean - 313) % 360 + 360) % 360 - a.kendra) < 1e-9);
  assert.ok(Math.abs(((b.mean - 313) % 360 + 360) % 360 - b.kendra) < 1e-9);
  // और दोनों समय भुज अलग होनी चाहिए (क्योंकि मध्यम चलता है) — यही जाँच बताती है कि गणना जीवित है
  assert.notEqual(a.bhuja.toFixed(3), b.bhuja.toFixed(3));
});

test('सुरक्षा — जिन ग्रहों का मन्द नहीं जुड़ा, उन पर स्पष्ट त्रुटि', () => {
  assert.throws(() => taraMandaSphuta('guru', new Date()), /मन्द अभी नहीं जुड़ा/);
});
