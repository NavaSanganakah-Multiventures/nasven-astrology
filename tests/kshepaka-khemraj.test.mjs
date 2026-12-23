// 1925 खेमराज संस्करण (मुद्रित पृ.9, PDF25) की क्षेपक-सारणी से मिलान
// स्रोत: archive.org/details/grah-laghav-1925-khemraj-publications, पृ.9 का कोष्ठक; पृ.8 (PDF24) ध्रुव है।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KSEPAKA_KHEMRAJ, KSEPAKA, kshepakaFrom, kshepakaDeg } from '../src/madhyamadhikara/kshepaka.mjs';

test('मुद्रित पृ.9 (PDF25, 1925 खेमराज) — क्षेपक सारणी जैसी छपी है', () => {
  const printed = {
    surya: [11, 19, 41, 0], chandra: [11, 19, 6, 0], chandraUchcha: [5, 17, 33, 0],
    rahu: [0, 27, 38, 0], mangala: [10, 7, 8, 0], budhaKendra: [8, 29, 33, 0],
    guru: [7, 2, 16, 0], shukraKendra: [7, 20, 9, 0], shani: [9, 15, 21, 0],
  };
  for (const [k, v] of Object.entries(printed)) {
    const g = kshepakaFrom('khemraj', k);
    assert.deepEqual([g.rashi, g.amsha, g.kala, g.vikala], v, k);
  }
});

test('पुराना modern1847 alias उसी प्रत्यक्ष पृ.9 स्रोत-सारणी के बराबर है', () => {
  for (const k of Object.keys(KSEPAKA_KHEMRAJ)) {
    assert.deepEqual(kshepakaFrom('khemraj', k), kshepakaFrom('modern1847', k), k);
  }
});

test('ध्रुव (मुद्रित पृ.8, PDF24) और क्षेपक अलग हैं', () => {
  assert.notDeepEqual(KSEPAKA.surya, KSEPAKA_KHEMRAJ.surya);
  assert.ok(Math.abs(kshepakaDeg('khemraj', 'surya') - (11 * 30 + 19 + 41 / 60)) < 1e-9);
});
