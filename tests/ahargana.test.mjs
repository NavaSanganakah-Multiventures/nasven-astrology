// ग्रहलाघव के अपने उदाहरण — अहर्गण (मुद्रित पन्ना 12, विधि पन्ना 343)
// हर टेस्ट के ऊपर पुस्तक का वह वाक्य है जिससे अंक लिए गए हैं।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chakraShesha, ahargana, vara, adhimasaRaw } from '../src/core/ahargana.mjs';

test('पृ.12 — शक 1555 चैत्र शुक्ल प्रतिपदा: चक्र 10, शेष 3', () => {
  const r = chakraShesha(1555);          // "शकः १५५५ ... १४४२ हीनितः ११३ । एकादशभिर्भक्ते लब्धं चक्रं १० शेषं ३"
  assert.equal(r.chakra, 10);
  assert.equal(r.shesha, 3);
});

test('पृ.12 — शक 1555: मास 36, नियम से अधिमास 2, निरेक करके 1', () => {
  // "रविहतम् ३६ । चैत्रतो गतमासयुक्तम् ३६ । द्विघ्न द्विगुणचक्र २० युतं ५६ दशयुतं ६६ अमरैर्भक्तं लब्धावधिमासौ २"
  assert.equal(adhimasaRaw(36, 10), 2);
  // "अत्र वैशाखात् प्रागेवाधिको मासो लभ्यते स न ग्राह्यः किन्तु निरेक एव ग्राह्यः। तदाऽधिमासः १"
  const r = ahargana({ shaka: 1555, gataMasa: 0, gataTithi: 0, nireka: 1 });
  assert.equal(r.adhimasaNiyam, 2);
  assert.equal(r.adhimasa, 1);
  assert.equal(r.totalMasa, 37);         // "अनेन युतं दृष्टं ३७"
});

test('पृ.12 — शक 1555: तिथि 1111, क्षय 17, अहर्गण 1094, सैक करने पर 1095', () => {
  // "त्रिंशद्गुणितं १११० ... चक्रस्य षडंशेन १ युतम् ११११ ... ६४ भक्तं फलं क्षयाः १७ ... जातोऽहर्गणः १०९४"
  const r = ahargana({ shaka: 1555, gataMasa: 0, gataTithi: 0, nireka: 1 });
  assert.equal(r.tithi, 1111);
  assert.equal(r.kshaya, 17);
  assert.equal(r.ahargana, 1094);
  // "अभीष्टवारार्थं सैकः कृतो भृगुवारेऽहर्गणोऽयम् १०९५"
  const s = ahargana({ shaka: 1555, gataMasa: 0, gataTithi: 0, nireka: 1, saika: 1 });
  assert.equal(s.ahargana, 1095);
});

test('पृ.343 — वार: अहर्गण 1095, चक्र 10 → शुक्र (भृगु)', () => {
  // "सप्तगुणित चक्र को अहर्गण में जोड़कर ७ से भाग देने से शेष शून्य तो सोमवार ... ३ में शुक्र"
  assert.equal(vara(10, 1095).vara, 'शुक्र');
  assert.equal(vara(10, 1094).vara, 'शनि');
});

test('पृ.12 — शक 1574 चैत्र शुक्ल प्रतिपदा: चक्र 12, अहर्गण 32', () => {
  // "शके १५७४ चैत्रशुक्लप्रतिपदि ... तत्र चक्रं १२ शेषं । अहर्गणः ३२"
  const r = ahargana({ shaka: 1574, gataMasa: 0, gataTithi: 0 });
  assert.equal(r.chakra, 12);
  assert.equal(r.adhimasa, 1);
  assert.equal(r.tithi, 32);
  assert.equal(r.ahargana, 32);
});

test('पृ.12 — शक 1530 कार्तिक शुक्ल प्रतिपदा (गत मास 7): अधिमास 1, तिथि 241, क्षय 3, अहर्गण 238', () => {
  // "शकः १५३० ... १४४२ ऊनः ८८ । ... चक्रं ८ शेषं ० ... गतमासै ७ युतं ७ ... द्विगुणचक्र-१६ युक्तं २३
  //  दशायुतम् ३३ अमरैर्भक्तं लब्धोऽधिमासः १"
  const r = ahargana({ shaka: 1530, gataMasa: 7, gataTithi: 0 });
  assert.equal(r.chakra, 8);
  assert.equal(r.adhimasa, 1);
  assert.equal(r.tithi, 241);
  assert.equal(r.kshaya, 3);
  assert.equal(r.ahargana, 238);   // अंतिम अंक पृ.13 पर — पन्ना मिलान बाकी (TODO)
});
