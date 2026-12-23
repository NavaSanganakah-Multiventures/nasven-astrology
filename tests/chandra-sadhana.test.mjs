// स्रोत पृ.12 (PDF28) का मध्यम चन्द्र; पुराने 3328/41 मिश्रित संस्करण के अंकों का ऐतिहासिक audit अलग।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chandraSadhana } from '../src/madhyamadhikara/chandra-sadhana.mjs';
import { dmsToDegrees } from '../src/core/units.mjs';

test('संरचना: मध्यम = अहर्गणोत्पन्न − ध्रुव×चक्र + क्षेपक', () => {
  const r = chandraSadhana({ aharganaChandraDeg: 300, dhruvaChakraDeg: 5, kshepakaDeg: 41 });
  assert.equal(r.total, 336);
  assert.equal(r.rashi, 11);          // ३३६ अंश = ११ राशि ६ अंश
  assert.equal(r.dms.amsha, 6);
});

test('क्षेपक हटाने पर फल ४१ अंश घट जाता है (रैखिकता)', () => {
  const a = chandraSadhana({ aharganaChandraDeg: 300, dhruvaChakraDeg: 5, kshepakaDeg: 41 });
  const b = chandraSadhana({ aharganaChandraDeg: 300, dhruvaChakraDeg: 5, kshepakaDeg: 0 });
  assert.ok(Math.abs((a.total - b.total) - 41) < 1e-9);
});

test('मूल पृ.12 अहर्गणोत्पन्न 8।1।13।52 − ध्रुव 1।0।9।28 + क्षेपक 11।19।6।0 = मध्यम 6।20।10।24', () => {
  const r=chandraSadhana({aharganaChandraDeg:dmsToDegrees(8,1,13,52),dhruvaChakraDeg:dmsToDegrees(1,0,9,28),kshepakaDeg:dmsToDegrees(11,19,6,0)});
  assert.deepEqual(r.dms,{rashi:6,amsha:20,kala:10,vikala:24});
});

test('सुरक्षा — अमान्य इनपुट पर स्पष्ट त्रुटि', () => {
  assert.throws(() => chandraSadhana({ aharganaChandraDeg: -1, dhruvaChakraDeg: 0, kshepakaDeg: 0 }), /aharganaChandraDeg/);
  assert.throws(() => chandraSadhana({ aharganaChandraDeg: 1, dhruvaChakraDeg: NaN, kshepakaDeg: 0 }), /dhruvaChakraDeg/);
});
