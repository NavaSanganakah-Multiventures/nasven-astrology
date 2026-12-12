// चन्द्रग्रहणाधिकार — स्पर्श/मोक्ष की स्थिति व मर्द-खण्ड
// ग्रहलाघव 1925, मुद्रित पृ.175–176 (PDF 187–188); अंक पन्ने से पढ़े (docs/34)।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sparshaMokshaSthiti, mardaKhandas } from '../src/chandragrahana/sparsha.mjs';

const near = (a, b, label) => assert.ok(Math.abs(a - b) < 1e-9, `${label}: ${a} vs ${b}`);

// पृ.176 का उदाहरण: स्थिति ४।३६, संस्कार ३ पल, अधिकत्व से स्पर्श में जोड़।
const STHITI = 4 + 36 / 60; // ४।३६ घटी
const MARDA = 1 + 54 / 60;  // १।५४ घटी
const SAMS = 3;             // व्यंग्य-संस्कार (पल)

test('पृ.176: स्थिति ४।३६ ± ३ पल → स्पर्श ४।३९, मोक्ष ४।३३', () => {
  const { sparshaSthiti, mokshaSthiti } = sparshaMokshaSthiti({
    sthiti: STHITI, samskaraPalas: SAMS, adhika: true,
  });
  near(sparshaSthiti, 4 + 39 / 60, 'स्पर्शस्थिति ४।३९');
  near(mokshaSthiti, 4 + 33 / 60, 'मोक्षस्थिति ४।३३');
});

test('पृ.176: मर्द १।५४ ± ३ पल → सम्मीलन १।५७, मोक्ष १।५१', () => {
  const { sammilanaMarda, mokshaMarda } = mardaKhandas({
    mardha: MARDA, samskaraPalas: SAMS, adhika: true,
  });
  near(sammilanaMarda, 1 + 57 / 60, 'सम्मीलनमर्द १।५७');
  near(mokshaMarda, 1 + 51 / 60, 'मोक्षमर्द १।५१');
});

test('व्यंग्य ऊन हो तो दिशा उलटी (स्पर्श में घटाव)', () => {
  const { sparshaSthiti, mokshaSthiti } = sparshaMokshaSthiti({
    sthiti: STHITI, samskaraPalas: SAMS, adhika: false,
  });
  near(sparshaSthiti, 4 + 33 / 60, 'स्पर्शस्थिति ४।३३');
  near(mokshaSthiti, 4 + 39 / 60, 'मोक्षस्थिति ४।३९');
  const m = mardaKhandas({ mardha: MARDA, samskaraPalas: SAMS, adhika: false });
  near(m.sammilanaMarda, 1 + 51 / 60, 'सम्मीलनमर्द १।५१');
  near(m.mokshaMarda, 1 + 57 / 60, 'मोक्षमर्द १।५७');
});

test('संस्कार शून्य हो तो स्पर्श = मोक्ष = मूल स्थिति', () => {
  const { sparshaSthiti, mokshaSthiti } = sparshaMokshaSthiti({
    sthiti: STHITI, samskaraPalas: 0,
  });
  near(sparshaSthiti, STHITI, 'स्पर्शस्थिति');
  near(mokshaSthiti, STHITI, 'मोक्षस्थिति');
});

test('अमान्य इनपुट पर स्पष्ट त्रुटि', () => {
  assert.throws(() => sparshaMokshaSthiti({ sthiti: -1, samskaraPalas: 3 }), /अऋणात्मक/);
  assert.throws(() => sparshaMokshaSthiti({ sthiti: 1, samskaraPalas: NaN }), /परिमित/);
  assert.throws(() => mardaKhandas({ mardha: 1, samskaraPalas: -2 }), /अऋणात्मक/);
  // दिशा 0/1 या "true" नहीं — केवल बूलियन
  assert.throws(() => sparshaMokshaSthiti({ sthiti: 1, samskaraPalas: 3, adhika: 1 }), /बूलियन/);
  assert.throws(() => mardaKhandas({ mardha: 1, samskaraPalas: 3, adhika: 'true' }), /बूलियन/);
});

test('संस्कार अवधि से बड़ा हो तो स्पष्ट त्रुटि (ऋणात्मक मोक्ष/मर्द नहीं)', () => {
  assert.throws(() => sparshaMokshaSthiti({ sthiti: 0.1, samskaraPalas: 60 }), /संस्कार/);
  assert.throws(() => mardaKhandas({ mardha: 0.1, samskaraPalas: 60 }), /संस्कार/);
  // सीमा: संस्कार ठीक अवधि के बराबर हो तो मोक्ष ० — अनुमत
  const { mokshaSthiti } = sparshaMokshaSthiti({ sthiti: 3 / 60, samskaraPalas: 3 });
  near(mokshaSthiti, 0, 'मोक्ष-स्थिति सीमा पर ०');
});
