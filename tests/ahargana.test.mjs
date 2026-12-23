// Legacy compatibility fixtures from mixed editions; their page references are not current 1925 source evidence.
// Original source dates and Monday=0 weekday are tested separately in aharganaKhemraj.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chakraShesha, ahargana, vara, adhimasaRaw } from '../src/core/ahargana.mjs';
import { aharganaKhemraj } from '../src/core/ahargana-khemraj.mjs';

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

test('पृ.14–15 — वार: (५×चक्र + अहर्गण) ÷ ७; शेष ५ = गुरुवार (१ मार्च १९७९ सचमुच गुरुवार था)', () => {
  // पृ.15: "४१ × ५ = २०५, २०५ + ३३२८ = ३५३३ … शेष = ५" — टीका उसे "शुक्रवार" कहती है,
  // पर १ मार्च १९७९ गुरुवार था। इसलिए सारणी रविवार से आरम्भ होती है, सोमवार से नहीं।
  const r = vara(41, 3328);
  assert.equal(r.remainder, 5);
  assert.equal(r.vara, 'गुरु');
});

// ⭐ Director-correction (2026-12-12): (शक 1948, गत मास 8, गत तिथि 6) → अहर्गण 338 की सही तिथि
//    **15-12-2026** है (पहले 15-11-2026 / रविवार गलती से लिखा था)। vara() का STATUS PARTIAL है —
//    नीचे का assertion वर्तमान code-output (VARA_ORDER से शेष 1 = रवि) ही दर्ज करता है, calendar-वार नहीं।
test('15-12-2026 (Director-corrected तिथि), अहर्गण ३३८, चक्र ४६ → वार शेष १', () => {
  const r = vara(46, 338);
  assert.equal(r.remainder, 1);
  assert.equal(r.vara, 'रवि');
});

test('1925 pp4–6 Monday=0 source weekday differs from untouched legacy vara selector', () => {
  const a=aharganaKhemraj({shaka:1555,gataMasa:0,gataTithi:0,adhikaAdjustment:-1,expectedVaraIndex:4});
  const b=aharganaKhemraj({shaka:1530,gataMasa:7,gataTithi:0,adhikaAdjustment:1,expectedVaraIndex:5});
  assert.equal(a.aharganaRaw,1094);assert.equal(a.weekdayCorrection,1);
  assert.equal(a.ahargana,1095);assert.equal(a.vara,'शुक्रवार');
  assert.equal(b.aharganaRaw,267);assert.equal(b.weekdayCorrection,-1);
  assert.equal(b.ahargana,266);assert.equal(b.vara,'शनिवार');
  // Legacy labels intentionally remain unchanged until a reviewed API migration.
  assert.deepEqual(vara(10,1095),{remainder:4,vara:'बुध'});
  assert.deepEqual(vara(8,266),{remainder:5,vara:'गुरु'});
  assert.deepEqual(vara(12,32),{remainder:1,vara:'रवि'});
});

test('पृ.12 — शक 1574 चैत्र शुक्ल प्रतिपदा: चक्र 12, अहर्गण 32', () => {
  // "शके १५७४ चैत्रशुक्लप्रतिपदि ... तत्र चक्रं १२ शेषं । अहर्गणः ३२"
  const r = ahargana({ shaka: 1574, gataMasa: 0, gataTithi: 0 });
  assert.equal(r.chakra, 12);
  assert.equal(r.adhimasa, 1);
  assert.equal(r.tithi, 32);
  assert.equal(r.ahargana, 32);
});

test('पृ.12–13 — शक 1530 कार्तिक शुक्ल प्रतिपदा (गत मास 7): नियम से अधिमास 1', () => {
  // "शकः १५३० ... १४४२ ऊनः ८८ । ... चक्रं ८ शेषं ० ... गतमासै ७ युतं ७ ... द्विगुणचक्र-१६ युक्तं २३
  //  दशायुतम् ३३ अमरैर्भक्तं लब्धोऽधिमासः १"
  const r = ahargana({ shaka: 1530, gataMasa: 7, gataTithi: 0 });
  assert.equal(r.chakra, 8);
  assert.equal(r.adhimasaNiyam, 1);
  // "यदि तु यथागतेनाधिमासेनाहर्गणः क्रियते तदायं २३८ तस्मादप्यमषुद्ध:" — पुस्तक इसे अशुद्ध कहता है
  assert.equal(r.ahargana, 238);
});

test('पृ.13 — शक 1530: अपवाद से अधिमास 2 → तिथि 271, क्षय 4, अहर्गण 267; निरेक करने पर 266 (शनिवार)', () => {
  // "अत्राधिमासोऽधिको न लभ्यते तथापि ग्राह्य: । तथा कृतेऽधिमासौ २ । आभ्यां युतं दृष्टं ९ त्रिंशद्गुणितं
  //  २७० ... चक्रस्य ८ षडंशेन १ युतं २७१ ... चतुष्षष्टिभक्तं फलं ४ । अनेन हीनं दृष्टं जातोऽहर्गणः २६७ ।
  //  अभीष्टवारार्थं निरेकः कृत: शनिवासरे जातोऽहर्गणः २६६"
  const r = ahargana({ shaka: 1530, gataMasa: 7, gataTithi: 0, adhika: 1 });
  assert.equal(r.adhimasa, 2);
  assert.equal(r.totalMasa, 9);
  assert.equal(r.tithi, 271);
  assert.equal(r.kshaya, 4);
  assert.equal(r.ahargana, 267);
  // निरेक यहाँ अधिमास पर नहीं, अहर्गण पर है: "अभीष्टवारार्थं निरेकः कृत:" → 267 − 1 = 266
  const n = ahargana({ shaka: 1530, gataMasa: 7, gataTithi: 0, adhika: 1, saika: -1 });
  assert.equal(n.ahargana, 266);
});

test('पृ.14–15 — पूरा हल किया उदाहरण: शक १९०१ फाल्गुन शुक्ल पूर्णिमा (१ मार्च १९७९, काशी) → अहर्गण ३३२८', () => {
  // पृ.15: "चक्र ४१ और शेष ८ … १२×८ = ९६ … ९६+११ = १०७ … १९९ ÷ ३३ से लब्ध ६ … ५ ही लब्ध ग्रहण …
  //   १०७+५ = ११२, (११२×३०)+१४ = ३३७४ … +६ = ३३८० … ३३८० ÷ ६४ = ५२, ३३८० − ५२ = ३३२८"
  const r = ahargana({ shaka: 1901, gataMasa: 11, gataTithi: 14, nireka: 1 });
  assert.equal(r.chakra, 41);
  assert.equal(r.shesha, 8);
  assert.equal(r.masa, 107);
  assert.equal(r.adhimasaNiyam, 6);
  assert.equal(r.adhimasa, 5);
  assert.equal(r.totalMasa, 112);
  assert.equal(r.tithi, 3380);
  assert.equal(r.kshaya, 52);
  assert.equal(r.ahargana, 3328);
});
