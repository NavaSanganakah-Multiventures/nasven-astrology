// ग्रहलाघव की श्रृंखला की जाँच — अहर्गण से स्पष्ट सूर्य तक
//
// ⚠ सुधार (Director की पकड़): पहले इस टेस्ट में अहर्गण ५५५७७१ डाला गया था, जो **रोमक/पञ्चसिद्धान्तिका**
// की विधि से निकला था। ग्रहलाघव का अहर्गण अलग है (पृ.12, 343: शक − १४४२, ÷११, अधिमास, क्षय)।
// इसलिए वह मिलान (०.८९°) **अमान्य** था और वापस लिया गया। अब इनपुट ग्रहलाघव का ही अहर्गण है।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ahargana } from '../src/core/ahargana.mjs';
import { madhyamaSuryaBudhaShukra } from '../src/madhyamadhikara/surya-budha-shukra.mjs';
import { sphutaRavi, mandaKendra, bhujamsha, mandaPhala } from '../src/sphutadhikara/manda.mjs';

// 15-11-2026, सूर्योदय, सुथलिया — शक १९४८, कार्तिक शुक्ल षष्ठी, चैत्रादि गतमास ८ (अधिक ज्येष्ठ सहित)
const A = ahargana({ shaka: 1948, gataMasa: 8, gataTithi: 6 });

test('ग्रहलाघव का अहर्गण (पृ.12/343): चक्र ४६, अहर्गण ३३८', () => {
  assert.equal(A.chakra, 46);
  assert.equal(A.shesha, 0);
  assert.equal(A.ahargana, 338);
});

test('उस अहर्गण से मध्यम सूर्य (पृ.28–29 की ÷७०/÷१५० विधि)', () => {
  const m = madhyamaSuryaBudhaShukra(A.ahargana);
  assert.ok(Math.abs((m.totalDeg % 360) - 333.1342) < 0.01, String(m.totalDeg % 360));
});

test('श्रृंखला चलती है: मध्यम → मन्दकेन्द्र → भुज → मन्दफल → स्पष्ट (कोई त्रुटि नहीं)', () => {
  const madhya = madhyamaSuryaBudhaShukra(A.ahargana).totalDeg % 360;
  const s = sphutaRavi(madhya);
  assert.ok(Number.isFinite(s.totalDeg));
  assert.ok(s.kendra >= 0 && s.kendra < 360);
  assert.ok(s.bhuja >= 0 && s.bhuja <= 90);
  assert.ok(s.phala >= 0 && s.phala <= 2.2);
});

test('ज्ञात अंतर — आधुनिक ephemeris से मिलान अभी सम्भव नहीं', { todo: 'चक्र → दिन की कड़ी (पृ.13 का श्लोक: चक्र × ४०१६) अभी सत्यापित नहीं; उसके बिना मध्यम सूर्य सही पैमाने पर नहीं आता, इसलिए बाहरी मिलान टाला गया' }, () => {
  // जब चक्र-कड़ी पक्की हो जाए, तब यहाँ ephemeris से तुलना जोड़ी जाएगी
  assert.fail('TODO');
});
