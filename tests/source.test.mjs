import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SOURCE, DEFAULT_SOURCE, assertSource, isBook, sourceOf, requireBook, CONSTANT_SOURCES } from '../src/core/source.mjs';

test('डिफ़ॉल्ट स्रोत पुस्तक है', () => {
  assert.equal(DEFAULT_SOURCE, 'book');
  assert.equal(assertSource(), 'book');
  assert.ok(isBook(undefined));
});

test('दोनों स्रोत स्वीकार, अज्ञात अस्वीकार', () => {
  assert.equal(assertSource('book'), 'book');
  assert.equal(assertSource('modern'), 'modern');
  assert.throws(() => assertSource('mix'), /अज्ञात source/);
});

test('हर स्थिरांक का स्रोत दर्ज है, और पुस्तक-मान न होने पर requireBook त्रुटि देता है', () => {
  for (const name of Object.keys(CONSTANT_SOURCES)) assert.ok(sourceOf(name));
  assert.ok(requireBook('ayanamsha').includes('444'));
  assert.throws(() => requireBook('epoch-longitudes'), /पुस्तक-मान उपलब्ध नहीं/);
  assert.ok(requireBook('kshepaka').includes('पृ.22'), requireBook('kshepaka'));
});
