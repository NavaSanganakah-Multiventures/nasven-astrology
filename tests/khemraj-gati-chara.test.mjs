import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DAILY_GATI_VIKALA, DAILY_GATI_DEG } from '../src/madhyamadhikara/daily-gati.mjs';
import { DAILY_GATI_DEG as publicGati } from '../src/sapta-graha.mjs';
import { ayanamshaFromShaka } from '../src/core/ayanamsha.mjs';
import { charaFromSayana } from '../src/core/akshansha.mjs';
import { dmsToDegrees, degreesToDms } from '../src/core/units.mjs';

test('खेमराज पृ.18: सभी नौ मुद्रित गतियाँ पूर्ण विकला में', () => {
  assert.deepEqual(DAILY_GATI_VIKALA, {
    surya: 3548, chandra: 47435, chandraUchcha: 401, rahu: -191,
    mangala: 1886, budha: 11184, guru: 300, shukra: 2220, shani: 120
  });
  for (const [p, v] of Object.entries(DAILY_GATI_VIKALA)) {
    assert.ok(Math.abs(DAILY_GATI_DEG[p] * 3600 - v) < 1e-9);
    assert.equal(publicGati[p], DAILY_GATI_DEG[p]);
  }
  assert.equal(publicGati.ketu, publicGati.rahu);
});
test('खेमराज पृ.23 में शक 1534 से अयनांश 18 अंश 10 कला', () => {
  assert.deepEqual(ayanamshaFromShaka(1534), {kala:1090, degrees:1090/60, amsha:18, remainingKala:10});
  assert.equal(ayanamshaFromShaka(1948).degrees, 25 + 4/60);
  assert.throws(() => ayanamshaFromShaka(1534.5), /पूर्णांक/);
  assert.throws(() => ayanamshaFromShaka(443), /कम से कम/);
});
test('खेमराज पृ.23: सायन रवि 1|23|54|10, काशी पलभा 5|45 से चर 93', () => {
  const nirayana = dmsToDegrees(1,5,44,10);
  const sayana = nirayana + ayanamshaFromShaka(1534).degrees;
  const c = charaFromSayana(sayana, 5.75);
  assert.equal(c.wholePala, 93);
  assert.equal(c.sourcePala, 93 + 39/60);
  assert.equal(c.signedPala, -93);
  assert.deepEqual(degreesToDms(nirayana + c.suryaCorrectionDeg), {rashi:1, amsha:5, kala:42, vikala:37});
});
test('चर: भुज 0/30/60/90, दक्षिणगोलीय विपरीत चिह्न, भूमध्यरेखा पर शून्य', () => {
  for (const [angle, magnitude] of [[0,0],[30,60],[60,108],[90,128]]) {
    assert.equal(charaFromSayana(angle,6).wholePala, magnitude);
    assert.equal(charaFromSayana(angle+180,6).signedPala, magnitude);
    assert.equal(charaFromSayana(angle,0).signedPala, 0);
  }
  assert.throws(() => charaFromSayana(90,-1), /अऋणात्मक/);
});

import { triphalaChandra, raviSphutaGatiKhemraj, chandraSphutaGatiKhemraj } from '../src/sphutadhikara/ravi-chandra-samskara.mjs';
test('पृ.25: काशी के तीन चन्द्र संस्कार, ठीक छपा त्रिफल चन्द्र', () => {
  const r = triphalaChandra({madhyamaChandraDeg:dmsToDegrees(6,20,10,24),
    signedYojana:-64, signedCharPala:-(93+39/60), signedSolarMandaDeg:dmsToDegrees(0,1,30,28)});
  assert.equal(r.deshVikala,-640);
  assert.equal(r.charVikala,-1248);
  assert.equal(r.mandaVikala,201);
  assert.deepEqual(r.dms,{rashi:6,amsha:19,kala:42,vikala:17});
});
test('पृ.27–28: स्पष्ट रवि 57 कला 36 विकला, चन्द्र 819 कला', () => {
  const r = raviSphutaGatiKhemraj(dmsToDegrees(1,13,46,18));
  const c = chandraSphutaGatiKhemraj(dmsToDegrees(3,25,12,26));
  assert.equal(r.magnitudeVikala,92);
  assert.equal(r.speedVikala,57*60+36);
  assert.equal(c.magnitudeVikala,28*60+25);
  assert.equal(c.speedVikala,819*60);
});
test('गति: उच्च के निकट ऋण, विपरीत केन्द्र पर धन और चतुर्थांश पर शून्य', () => {
  for(const fn of [raviSphutaGatiKhemraj,chandraSphutaGatiKhemraj]) {
    assert.equal(fn(90).magnitudeVikala,0);
    assert.equal(fn(270).magnitudeVikala,0);
    assert.equal(fn(0).sign,-1);
    assert.equal(fn(180).sign,1);
    assert.throws(()=>fn(NaN),/परिमित/);
  }
});
