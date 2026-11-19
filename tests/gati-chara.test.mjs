import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gatiPhala, charaSamskara } from '../src/sphutadhikara/manda.mjs';

const MEAN = 59 + 8 / 60;

test('गति-फल — चतुर्थांश से चिह्न: अपोजी धीमा, पर्यन्त तेज़, चतुर्थांश पर मध्यम', () => {
  assert.ok(Math.abs(gatiPhala(0, MEAN).gatiKala - 56.883) < 0.01);      // सबसे धीमा
  assert.ok(Math.abs(gatiPhala(90, MEAN).gatiKala - MEAN) < 1e-9);       // ठीक मध्यम
  assert.ok(Math.abs(gatiPhala(180, MEAN).gatiKala - 61.383) < 0.01);    // सबसे तेज़
  assert.ok(Math.abs(gatiPhala(270, MEAN).gatiKala - MEAN) < 1e-9);      // मध्यम
  // सममिति: ०° और १८०° सममित; ४५° और १३५° **मध्यम के दोनों ओर बराबर** (चिह्न उलटे)
  assert.ok(Math.abs(gatiPhala(0, MEAN).magnitude - gatiPhala(180, MEAN).magnitude) < 1e-9);
  assert.ok(Math.abs(gatiPhala(45, MEAN).magnitude - gatiPhala(135, MEAN).magnitude) < 1e-9);
  assert.ok(Math.abs((gatiPhala(45, MEAN).gatiKala - MEAN) + (gatiPhala(135, MEAN).gatiKala - MEAN)) < 1e-9);
});

test('गति-फल — अपोजी पर धीमी, पर्यन्त पर तेज़, चतुर्थांश पर मध्यम (अवकलज-चिह्न)', () => {
  assert.ok(gatiPhala(0, MEAN).gatiKala < MEAN);        // अपोजी — सबसे धीमी
  assert.ok(Math.abs(gatiPhala(90, MEAN).gatiKala - MEAN) < 1e-9);
  assert.ok(gatiPhala(180, MEAN).gatiKala > MEAN);      // पर्यन्त — सबसे तेज़
  assert.ok(Math.abs(gatiPhala(270, MEAN).gatiKala - MEAN) < 1e-9);
  assert.ok(gatiPhala(135, MEAN).gatiKala > MEAN);      // ९०–२७० → धन
  assert.ok(gatiPhala(315, MEAN).gatiKala < MEAN);
});

test('चर संस्कार — पृ.45 का उदाहरण: भुज ०/१९/२४/३२ × ६८ ÷ ३० = ४३/५९ विकला', () => {
  const bhuja = 19 + 24 / 60 + 32 / 3600;
  const c = charaSamskara(0, 68, bhuja);       // केन्द्र = भुज
  assert.ok(Math.abs(c.magnitudeVikala - 43.99) < 0.1, String(c.magnitudeVikala));
  assert.equal(c.bhuja.toFixed(4), bhuja.toFixed(4));
});

test('चर संस्कार — केन्द्र ०–१८० में ऋण, १८०–३६० में धन', () => {
  assert.equal(charaSamskara(10, 46, 90).sign, -1);
  assert.equal(charaSamskara(10, 46, 270).sign, +1);
  // घटाने पर अंश कम होना चाहिए
  assert.ok(charaSamskara(10, 46, 90).deg < 10);
  assert.ok(charaSamskara(10, 46, 270).deg > 10);
});

test('सुरक्षा — अमान्य इनपुट', () => {
  assert.throws(() => gatiPhala(-1, MEAN), /kendraDeg/);
  assert.throws(() => gatiPhala(0, NaN), /अमान्य मध्यम गति/);
  assert.throws(() => charaSamskara(NaN, 46, 90), /अमान्य/);
});
