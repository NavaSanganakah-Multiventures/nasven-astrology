// चन्द्रग्रहणाधिकार — ग्रहलाघव 1925, मुद्रित पृ.169 (PDF = मुद्रित + 12)
// अपेक्षित अंक पन्ने से पढ़े गए हैं (docs/30)।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chandraBimba } from '../src/chandragrahana/bimba.mjs';

const near = (a, b, eps, label) => assert.ok(Math.abs(a - b) < eps, `${label}: ${a} vs ${b}`);
const dms = (a, k = 0) => a + k / 60;

test('पृ.169: सूर्यगति ६१।११, चन्द्रगति ८२४।५ → बिम्ब ११।७, ११।८, भूमा २८।१०', () => {
  const r = chandraBimba(dms(824, 5), dms(61, 11));
  // चन्द्रबिम्ब = चन्द्रगति/७४; पुस्तक ११ अंगुल ८ कला
  near(r.chandraBimba, dms(11, 8), 0.01, 'चन्द्रबिम्ब');
  // सूर्यबिम्ब = २×सूर्यगति/११; पुस्तक ११ अंगुल ७ कला
  near(r.suryaBimba, dms(11, 7), 0.01, 'सूर्यबिम्ब');
  // भूबिम्ब = (२/४५)चन्द्रगति − (५/३६)सूर्यगति; पुस्तक २८ अंगुल १० कला।
  // पुस्तक अपने मध्यवर्ती अंकों को पूर्णांकित करके २८।१० लिखता है, इसलिए ३ कला की सहनशीलता।
  near(r.bhuBimba, dms(28, 10), 0.05, 'भूबिम्ब');
});

test('सूत्र-रूप: चन्द्रबिम्ब गति के समानुपाती, भूबिम्ब दोनों गतियों पर निर्भर', () => {
  const a = chandraBimba(740, 55);
  const b = chandraBimba(740, 55);
  assert.deepEqual(a, b);
  near(a.chandraBimba, 10, 1e-12, '७४०/७४');
  near(a.suryaBimba, 10, 1e-12, '२×५५/११');
  near(a.bhuBimba, (2 / 45) * 740 - (5 / 36) * 55, 1e-12, 'भूबिम्ब सूत्र');
});

test('अमान्य इनपुट पर स्पष्ट त्रुटि', () => {
  assert.throws(() => chandraBimba(NaN, 60), /परिमित/);
  assert.throws(() => chandraBimba(800, -1), /अऋणात्मक/);
});
