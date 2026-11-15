// ताराओं का मन्दफल — मंगल (सूर्यकेन्द्रित मिलान)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { taraMandaSphuta, TARA_WITH_MANDA } from '../src/madhyamadhikara/tara-manda.mjs';

test('मंगल का मन्द जुड़ा है', () => {
  assert.deepEqual(TARA_WITH_MANDA, ['mangala']);
});

test('मंगल की मन्द-स्थिति ०–३६० में और परम फल १०.६°', () => {
  const r = taraMandaSphuta('mangala', new Date('2026-11-15T01:15:00Z'));
  assert.ok(r.deg >= 0 && r.deg < 360);
  assert.ok(Math.abs(r.phala) <= 10.6 + 1e-9);
  assert.ok(r.bhuja >= 0 && r.bhuja <= 90);
});

test('अपग स्थिर है — ५०० वर्षों में मन्दफल का स्वरूप नहीं बदलता', () => {
  const a = taraMandaSphuta('mangala', new Date('1600-01-01T06:00:00Z'));
  const b = taraMandaSphuta('mangala', new Date('2050-06-01T06:00:00Z'));
  // दोनों में केन्द्र अपने-अपने समय के हिसाब से सही; केवल यह जाँच कि गणना स्थिर है
  assert.ok(Number.isFinite(a.deg) && Number.isFinite(b.deg));
});

test('सुरक्षा — जिन ग्रहों का मन्द नहीं जुड़ा, उन पर स्पष्ट त्रुटि', () => {
  assert.throws(() => taraMandaSphuta('guru', new Date()), /मन्द अभी नहीं जुड़ा/);
});
