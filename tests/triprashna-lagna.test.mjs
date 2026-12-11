// त्रिप्रश्नाधिकार — लग्न-साधन व इष्टकाल, ग्रहलाघव 1925, मुद्रित पृ.121 (PDF = मुद्रित + १२)
// अपेक्षित अंक पन्ने से पढ़े हैं (docs/31)। पुस्तक की दो अंतिम जोड़-भूलें वहीं दर्ज हैं।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lagnaFromIshtaKala, ishtaKalaFromLagna } from '../src/triprashna/lagna.mjs';
import { dmsToDegrees, degreesToDms } from '../src/core/units.mjs';

const near = (a, b, eps, label) => assert.ok(Math.abs(a - b) < eps, `${label}: ${a} vs ${b}`);

// पृ.118 के उदाहरण का स्थानीय उदयमान (वही स्थान, इसलिए पृ.121 में भी वही अंक)
const UDAYA = [221, 253, 304, 342, 345, 335, 335, 345, 342, 304, 253, 221];
const SUN = dmsToDegrees(1, 5, 43, 15);          // सायन सूर्य १।५।४३।१५
const BHOGYA = 50;                               // "दृक्प्रकारेण जातो भोग्यकालः ५०"

test('पृ.121 (आगे): इष्ट ४०, सूर्य १।५।४३।१५, वृष उदय २५३ → फल ४।४४।३५, लग्न १।१०।२७।५०', () => {
  const lagna = lagnaFromIshtaKala({
    sunSayana: SUN, ishtaPala: 40, bhogyaPala: BHOGYA, udaya: UDAYA,
  });
  const phala = lagna - SUN;
  assert.deepEqual(degreesToDms(phala), { rashi: 0, amsha: 4, kala: 44, vikala: 35 });
  assert.deepEqual(degreesToDms(lagna), { rashi: 1, amsha: 10, kala: 27, vikala: 50 });
  // पुस्तक ने १।११।०।२७।५० छापा है — उसकी जोड़ में ३३ कला अधिक (फल ठीक है)। यह अंतर यहीं पकड़ा गया:
  near(dmsToDegrees(1, 11, 0, 27) - lagna, 0.5437, 0.01, 'छपे लग्न की भूल');
});

test('पृ.121 (उलटा): लग्न ३।२४।१२।३७ → २७६ + भोग्य ५० + मिथुन ३०४ = ६३० पल', () => {
  const total = ishtaKalaFromLagna({
    sunSayana: SUN,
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
    sunSayana: SUN, ishtaPala: 630, bhogyaPala: BHOGYA, udaya: UDAYA,
  });
  near(lagna, dmsToDegrees(3, 24, 12, 37), 0.001, 'पुनः लग्न');
});

test('एक ही राशि में: लग्न → इष्टकाल वापस ४० पल', () => {
  const lagna = lagnaFromIshtaKala({
    sunSayana: SUN, ishtaPala: 40, bhogyaPala: BHOGYA, udaya: UDAYA,
  });
  near(ishtaKalaFromLagna({
    sunSayana: SUN, lagnaSayana: lagna, bhogyaPala: BHOGYA, udaya: UDAYA,
  }), 40, 1e-9, 'इष्टकाल');
  // भोग्य ५० या १०० — दोनों में इष्ट ४० छोटा है, इसलिए लग्न वही रहना चाहिए
  const lagna2 = lagnaFromIshtaKala({
    sunSayana: SUN, ishtaPala: 40, bhogyaPala: 100, udaya: UDAYA,
  });
  near(lagna2, lagna, 1e-12, 'भोग्य बदलने से समान-राशि शाखा नहीं बदलती');
});

test('अमान्य इनपुट पर स्पष्ट त्रुटि', () => {
  assert.throws(() => lagnaFromIshtaKala({ sunSayana: NaN, ishtaPala: 1, bhogyaPala: 0, udaya: UDAYA }), /परिमित/);
  assert.throws(() => lagnaFromIshtaKala({ sunSayana: SUN, ishtaPala: -1, bhogyaPala: 0, udaya: UDAYA }), /अऋणात्मक/);
  assert.throws(() => lagnaFromIshtaKala({ sunSayana: SUN, ishtaPala: 1, bhogyaPala: 0, udaya: [1, 2, 3] }), /बारह/);
  assert.throws(() => ishtaKalaFromLagna({ sunSayana: SUN, lagnaSayana: NaN, bhogyaPala: 0, udaya: UDAYA }), /परिमित/);
});
