// त्रिप्रश्नाधिकार — लग्न-साधन व इष्टकाल, ग्रहलाघव 1925, मुद्रित पृ.121 (PDF = मुद्रित + १२)
// अपेक्षित अंक पन्ने से पढ़े हैं (docs/31)। पुस्तक की दो अंतिम जोड़-भूलें वहीं दर्ज हैं।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lagnaFromIshtaKala, ishtaKalaFromLagna, sunBhogyaKala } from '../src/triprashna/lagna.mjs';
import { dmsToDegrees, degreesToDms } from '../src/core/units.mjs';

const near = (a, b, eps, label) => assert.ok(Math.abs(a - b) < eps, `${label}: ${a} vs ${b}`);

// पृ.118 के उदाहरण का स्थानीय उदयमान (वही स्थान, इसलिए पृ.121 में भी वही अंक)
const UDAYA = [221, 253, 304, 342, 345, 335, 335, 345, 342, 304, 253, 221];
const SUN = dmsToDegrees(1, 5, 43, 15);          // निरयण सूर्य १।५।४३।१५ (पुस्तक का अंक)
const AYANAMSHA = dmsToDegrees(0, 18, 10, 0);    // पृ.121 के उदाहरण का अयनांश १८।१०
const SUN_SAYANA = SUN + AYANAMSHA;              // १।२३।५३।१५
const BHOGYA = 50;                               // "दृक्प्रकारेण जातो भोग्यकालः ५०"

test('पृ.121 (आगे): इष्ट ४०, सूर्य १।५।४३।१५, वृष उदय २५३ → फल ४।४४।३५, लग्न १।१०।२७।५०', () => {
  const lagnaSayana = lagnaFromIshtaKala({
    sunSayana: SUN_SAYANA, ishtaPala: 40, bhogyaPala: BHOGYA, udaya: UDAYA,
  });
  const phala = lagnaSayana - SUN_SAYANA;
  assert.deepEqual(degreesToDms(phala), { rashi: 0, amsha: 4, kala: 44, vikala: 35 });
  // निरयण लग्न = सायन लग्न − अयनांश
  assert.deepEqual(degreesToDms(lagnaSayana - AYANAMSHA), { rashi: 1, amsha: 10, kala: 27, vikala: 50 });
  // पुस्तक में "११।०।२७।५०" छपा है — अंक वही, पर विभाजक आगे-पीछे; सही १।१०।२७।५०।
});

test('पृ.121: भोग्यकाल — सायन शेष ६।६।४५ × २५३/३० = ५१।३३ (पुस्तक का पूर्णांक ५०)', () => {
  const bhogya = sunBhogyaKala({ sunNirayana: SUN, ayanamsha: AYANAMSHA, udaya: UDAYA });
  const remaining = 6 + 6 / 60 + 45 / 3600;
  near(bhogya, (remaining * 253) / 30, 1e-9, 'सायन शेष से भोग्य');
  near(bhogya, 51 + 33 / 60, 0.01, '५१।३३ पल');
  near(bhogya - 50, 1.55, 0.02, 'पुस्तक के ५० से अंतर (पूर्णांकन)');
});

test('पृ.121: निरयण सूर्य + अयनांश + भोग्यकाल → निरयण लग्न १।१०।२७।५०', () => {
  const bhogya = sunBhogyaKala({ sunNirayana: SUN, ayanamsha: AYANAMSHA, udaya: UDAYA });
  const lagnaSayana = lagnaFromIshtaKala({
    sunSayana: SUN_SAYANA, ishtaPala: 40, bhogyaPala: bhogya, udaya: UDAYA,
  });
  near(lagnaSayana - AYANAMSHA, dmsToDegrees(1, 10, 27, 50), 0.001, 'निरयण लग्न');
});

test('पृ.121: भोग्य से बड़ा इष्ट — ६३० पल → सायन लग्न ३।२४।१२।३७', () => {
  const lagna = lagnaFromIshtaKala({
    sunSayana: SUN_SAYANA, ishtaPala: 630, bhogyaPala: BHOGYA, udaya: UDAYA,
  });
  near(lagna, dmsToDegrees(3, 24, 12, 37), 0.002, 'सायन लग्न');
});

test('पृ.121 (उलटा): लग्न ३।२४।१२।३७ → २७६ + भोग्य ५० + मिथुन ३०४ = ६३० पल', () => {
  const total = ishtaKalaFromLagna({
    sunSayana: SUN_SAYANA,
    lagnaSayana: dmsToDegrees(3, 24, 12, 37),
    bhogyaPala: BHOGYA,
    udaya: UDAYA,
  });
  near(total, 630, 0.01, 'कुल इष्टकाल');
  // पुस्तक के अपने पद: २४।१२।३७ × ३४२/३० = २७६, + ५० + ३०४
  near((dmsToDegrees(3, 24, 12, 37) - 90) * 342 / 30, 276, 0.01, 'कर्क का गत भाग');
  // ६३० पल = १० घटी ३० पल; पुस्तक ने १०।३७ छापा (७ पल की जोड़-भूल)
  near(total / 60, 10.5, 1e-3, 'घटी');
});

test('उलटा और सीधा एक-दूसरे के व्युत्क्रम हैं (६३० पल ↔ ३।२४।१२।३७)', () => {
  const lagna = lagnaFromIshtaKala({
    sunSayana: SUN_SAYANA, ishtaPala: 630, bhogyaPala: BHOGYA, udaya: UDAYA,
  });
  near(lagna, dmsToDegrees(3, 24, 12, 37), 0.001, 'पुनः लग्न');
});

test('एक ही राशि में: लग्न → इष्टकाल वापस ४० पल', () => {
  const lagna = lagnaFromIshtaKala({
    sunSayana: SUN_SAYANA, ishtaPala: 40, bhogyaPala: BHOGYA, udaya: UDAYA,
  });
  near(ishtaKalaFromLagna({
    sunSayana: SUN_SAYANA, lagnaSayana: lagna, bhogyaPala: BHOGYA, udaya: UDAYA,
  }), 40, 1e-9, 'इष्टकाल');
  // भोग्य ५० या १०० — दोनों में इष्ट ४० छोटा है, इसलिए लग्न वही रहना चाहिए
  const lagna2 = lagnaFromIshtaKala({
    sunSayana: SUN_SAYANA, ishtaPala: 40, bhogyaPala: 100, udaya: UDAYA,
  });
  near(lagna2, lagna, 1e-12, 'भोग्य बदलने से समान-राशि शाखा नहीं बदलती');
});

test('भोग्यकाल — राशि की सीमाओं पर', () => {
  // सायन सूर्य ठीक राशि के आरम्भ में → पूरी राशि का उदय शेष
  near(sunBhogyaKala({ sunNirayana: 0, ayanamsha: 0, udaya: UDAYA }), UDAYA[0], 1e-9, 'मेष ०°');
  // राशि के अन्त में → लगभग शून्य
  near(sunBhogyaKala({ sunNirayana: 29.5, ayanamsha: 0, udaya: UDAYA }),
    0.5 * UDAYA[0] / 30, 1e-9, 'मेष २९।३०');
  // ठीक ३०° पर अगली राशि का आरम्भ
  near(sunBhogyaKala({ sunNirayana: 30, ayanamsha: 0, udaya: UDAYA }), UDAYA[1], 1e-9, 'वृष ०°');
  // ऋणात्मक निरयण सूर्य घूमकर मीन में
  near(sunBhogyaKala({ sunNirayana: -5, ayanamsha: 0, udaya: UDAYA }),
    5 * UDAYA[11] / 30, 1e-9, 'मीन २५°');
  // अयनांश से राशि बदल जाए
  near(sunBhogyaKala({ sunNirayana: 29.9, ayanamsha: 1, udaya: UDAYA }),
    29.1 * UDAYA[1] / 30, 1e-9, 'अयनांश से वृष');
  // भोग्य कभी उस राशि के पूरे उदय से बड़ा नहीं
  for (const d of [0, 7.5, 15, 22.5, 29.999]) {
    const b = sunBhogyaKala({ sunNirayana: d, ayanamsha: 0, udaya: UDAYA });
    assert.ok(b >= 0 && b <= UDAYA[0] + 1e-9, `d=${d} → ${b}`);
  }
});

test('शून्य उदयमान पर त्रुटि (शून्य से भाग नहीं)', () => {
  const bad = UDAYA.slice();
  bad[1] = 0;
  assert.throws(() => sunBhogyaKala({ sunNirayana: 0, ayanamsha: 0, udaya: bad }), /शून्य/);
  assert.throws(() => lagnaFromIshtaKala({
    sunSayana: 0, ishtaPala: 1, bhogyaPala: 0, udaya: bad,
  }), /शून्य/);
});

test('अमान्य इनपुट पर स्पष्ट त्रुटि', () => {
  assert.throws(() => lagnaFromIshtaKala({ sunSayana: NaN, ishtaPala: 1, bhogyaPala: 0, udaya: UDAYA }), /परिमित/);
  assert.throws(() => lagnaFromIshtaKala({ sunSayana: SUN, ishtaPala: -1, bhogyaPala: 0, udaya: UDAYA }), /अऋणात्मक/);
  assert.throws(() => lagnaFromIshtaKala({ sunSayana: SUN, ishtaPala: 1, bhogyaPala: 0, udaya: [1, 2, 3] }), /बारह/);
  assert.throws(() => ishtaKalaFromLagna({ sunSayana: SUN, lagnaSayana: NaN, bhogyaPala: 0, udaya: UDAYA }), /परिमित/);
});
