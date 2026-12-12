// इकाई-परिवर्तन — debug 2026-12: units.mjs इस फ़ाइल का दावा करता था पर फ़ाइल थी ही नहीं
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dmsToDegrees, degreesToDms, ghatiPalaToDay, rashiOf } from '../src/core/units.mjs';

test('dmsToDegrees / degreesToDms round-trip', () => {
  assert.ok(Math.abs(dmsToDegrees(1, 4, 13, 42) - (30 + 4 + 13 / 60 + 42 / 3600)) < 1e-12);
  const d = degreesToDms(34.2283333);
  assert.deepEqual([d.rashi, d.amsha, d.kala], [1, 4, 13]);
  assert.ok(Math.abs(dmsToDegrees(d.rashi, d.amsha, d.kala, d.vikala) - 34.2283333) < 1 / 3600);
});

test('degreesToDms — 359.99999° round होकर rashi 12 नहीं देता (debug)', () => {
  const d = degreesToDms(359.99999);
  assert.equal(d.rashi, 0);
  assert.ok(d.rashi >= 0 && d.rashi <= 11);
});

test('NaN/Infinity/gैर-संख्या पर स्पष्ट त्रुटि (debug)', () => {
  assert.throws(() => degreesToDms(NaN), /परिमित/);
  assert.throws(() => degreesToDms(Infinity), /परिमित/);
  assert.throws(() => rashiOf('370'), /परिमित/);
  assert.throws(() => dmsToDegrees(0, NaN, 0, 0), /परिमित/);
  assert.throws(() => ghatiPalaToDay(-5, 0), /ghati/);
});

test('ghatiPalaToDay — 15 घटी = चौथाई दिन', () => {
  assert.ok(Math.abs(ghatiPalaToDay(15) - 0.25) < 1e-12);
  assert.ok(Math.abs(ghatiPalaToDay(13, 44) - (13 + 44 / 60) / 60) < 1e-12);
});
