// साझा इनपुट-जाँच (src/core/validate.mjs)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  assertFinite, assertNonNegative, assertBoolean, assertDivisor, normalizeDegrees, assertInteger,
} from '../src/core/validate.mjs';

test('assertFinite — केवल परिमित संख्या पार करती है', () => {
  assert.equal(assertFinite('x', 5), 5);
  for (const bad of [NaN, Infinity, -Infinity, '5', null, undefined]) {
    assert.throws(() => assertFinite('x', bad), /परिमित/);
  }
});

test('assertNonNegative — ऋणात्मक अस्वीकार', () => {
  assert.equal(assertNonNegative('a', 0), 0);
  assert.throws(() => assertNonNegative('a', -1), /अऋणात्मक/);
});

test('assertBoolean — केवल true/false', () => {
  assert.equal(assertBoolean('flag', true), true);
  assert.equal(assertBoolean('flag', false), false);
  for (const bad of [1, 0, 'true', null, undefined]) {
    assert.throws(() => assertBoolean('flag', bad), /बूलियन/);
  }
});

test('assertDivisor — शून्य और ऋणात्मक अस्वीकार', () => {
  assert.equal(assertDivisor(70), 70);
  assert.throws(() => assertDivisor(0), /भाजक/);
  assert.throws(() => assertDivisor(-2), /भाजक/);
});

test('assertInteger — पूर्णांक व परास (debug 2026-12)', () => {
  assert.equal(assertInteger('x', 5, { min: 0, max: 11 }), 5);
  assert.throws(() => assertInteger('x', 1.5), /पूर्णांक/);
  assert.throws(() => assertInteger('x', NaN), /परिमित/);
  assert.throws(() => assertInteger('x', 12, { max: 11 }), /अधिक से अधिक/);
  assert.throws(() => assertInteger('x', -1, { min: 0 }), /कम से कम/);
});

test('normalizeDegrees — ऋणात्मक कोण भी 0–360 में', () => {
  assert.equal(normalizeDegrees(-10), 350);
  assert.equal(normalizeDegrees(370), 10);
  assert.equal(normalizeDegrees(0), 0);
});
