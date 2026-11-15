// अङ्क-सारणी विधि — ग्रहलाघव 1925 पृ.51–52
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { phalaFromAnkaTable } from '../src/madhyamadhikara/anka-table.mjs';

const MARS_MANDA = [0, 29, 57, 85, 109, 124, 130];   // पृ.52 — "यह भौमके मन्दांक हैं"

test('केन्द्र ०° पर फल ०, केन्द्र ९०° पर अधिकतम १३.०°', () => {
  assert.equal(phalaFromAnkaTable(0, MARS_MANDA).phala, 0);
  assert.ok(Math.abs(phalaFromAnkaTable(90, MARS_MANDA).phala - 13.0) < 1e-9);
});

test('१५° के अंतराल पर सारणी के अङ्क सीधे मिलते हैं (कोई अंतर्वेशन नहीं)', () => {
  for (let i = 0; i < MARS_MANDA.length; i++) {
    const r = phalaFromAnkaTable(i * 15, MARS_MANDA);
    assert.ok(Math.abs(r.phala - MARS_MANDA[i] / 10) < 1e-9, `${i * 15}°: ${r.phala}`);
  }
});

test('बीच का मान रैखिक है — ७.५° पर ० और २९ का मध्य (१.४५°)', () => {
  const r = phalaFromAnkaTable(7.5, MARS_MANDA);
  assert.ok(Math.abs(r.phala - 1.45) < 1e-9, String(r.phala));
});

test('चिह्न: मेषादि (०–१८०°) धन, तुलादि (१८०–३६०°) ऋण', () => {
  assert.equal(phalaFromAnkaTable(45, MARS_MANDA).sign, 1);
  assert.equal(phalaFromAnkaTable(200, MARS_MANDA).sign, -1);
});

test('केन्द्र १८०° के पार भुज उलटी चलती है (पुस्तक: १२ राशि में से घटाओ)', () => {
  const a = phalaFromAnkaTable(30, MARS_MANDA).phala;      // भुज ३०
  const b = phalaFromAnkaTable(150, MARS_MANDA).phala;     // भुज ३० (१८०−१५०)
  assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);
});

test('सुरक्षा — छोटी सारणी पर स्पष्ट त्रुटि', () => {
  assert.throws(() => phalaFromAnkaTable(10, [5]), /सात मान/);
});

test('सात से अधिक मानों वाली सारणी स्पष्ट रूप से अस्वीकार होती है (चुपचाप अनदेखी नहीं)', () => {
  const thirteen = [0, 58, 117, 174, 228, 279, 325, 365, 393, 400, 368, 300, 200];
  assert.throws(() => phalaFromAnkaTable(45, thirteen), /सात मान/);
});

test('अमान्य केन्द्र (NaN / अपरिमित) पर स्पष्ट त्रुटि', () => {
  const tbl = [0, 29, 57, 85, 109, 124, 130];
  assert.throws(() => phalaFromAnkaTable(NaN, tbl), /अमान्य केन्द्र/);
  assert.throws(() => phalaFromAnkaTable(Infinity, tbl), /अमान्य केन्द्र/);
});

test('सारणी में ऋणात्मक या असंख्य मान पर स्पष्ट त्रुटि', () => {
  assert.throws(() => phalaFromAnkaTable(10, [0, -5, 57, 85, 109, 124, 130]), /अमान्य अङ्क/);
  assert.throws(() => phalaFromAnkaTable(10, [0, NaN, 57, 85, 109, 124, 130]), /अमान्य अङ्क/);
});
