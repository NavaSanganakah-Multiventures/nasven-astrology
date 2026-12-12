// त्रिप्रश्नाधिकार — लग्न-साधन व इष्टकाल (ग्रहलाघव, 1925 खेमराज स्कैन)
// मुद्रित पृ.121 = PDF 133 (इस अध्याय में PDF = मुद्रित + १२)।
//
// श्लोक ४ (पृ.121):
//   "अर्कभोग्यतनोर्भुक्तकालान्वितो
//    युक्तमध्योदयोऽभीष्टकालो भवेत् ॥४॥"
//
// मल्लारि-टीका: "भोग्यकालतोऽल्पे कालात् खरामाहतात् (×३०) स्वोदयेन हृतात् (÷ राशि-उदय)
//   तत्समे आयांशा लब्धभागास्तद्युक्तो भास्करस्तद्दृक्चर्यं स्यात्" —
//   यानी जब इष्टकाल भोग्यकाल से छोटा है, तब
//     लग्न = सूर्य + इष्टकाल × ३० ÷ सूर्य की राशि का उदय
//
// विश्वनाथ का हल किया उदाहरण (पृ.121):
//   • इष्ट ०।४० (४० पल), सूर्य १।५।४३।१५ (निरयण), वृष उदय २५३ →
//     फल ४।४४।३५ (= १२००/२५३), लग्न १।१०।२७।५०।
//     छपा है "११।०।२७।५०" — अंक वही, पर विभाजक आगे-पीछे; सही १।१०।२७।५० है।
//   • उलटा (लग्न से इष्टकाल): लग्न ३।६।२।३७ + अयनांश १८।१० = ३।२४।१२।३७ (कर्क)।
//     "गता भागाः २४।१२।३७ × कर्कोदय ३४२ = ८२७९।५४।५४, ÷३० = २७६;
//      + सूर्यभोग्य ५० + मिथुनोदय ३०४ = ६३० पल" (= १०।३० घटी)।
//     छपा है १०।३७ — ६३०/६० = १०।३० से ७ पल बढ़ा हुआ (जोड़ की भूल)।
//
// भोग्यकाल (पृ.121): "दृक्प्रकारेण जातो भोग्यकालः ५०"। उदय-सारणी सायन राशि-अंशों की है,
// इसलिए भोग्य = (३० − सायन सूर्य का राश्यंश) × उस राशि का उदय ÷ ३०।
// सूर्य १।५।४३।१५ + अयनांश १८।१० = सायन १।२३।५३।१५ → शेष ६।६।४५ →
// ६।६।४५ × २५३/३० = ५१।३३ पल। पुस्तक ने पूर्णांक ५० लिया (१ पल ३३ कला का अंतर)।
import { assertFinite, assertNonNegative, normalizeDegrees } from '../core/validate.mjs';

function validateUdaya(udaya) {
  if (!Array.isArray(udaya) || udaya.length !== 12) {
    throw new Error('उदयमान के बारह मान (मेषादि) चाहिए');
  }
  udaya.forEach((u, i) => {
    assertNonNegative(`उदयमान[${i}]`, u);
    if (u === 0) throw new Error(`उदयमान[${i}] शून्य नहीं हो सकता`);
  });
}

const signOf = (deg) => Math.floor(normalizeDegrees(deg) / 30);
const inSign = (deg) => normalizeDegrees(deg) % 30;

/**
 * सूर्य का भोग्यकाल (पल) — सायन राशि में बचे अंशों का उदय-समय।
 *
 * "भोग्य" = भोग करने को शेष (पुस्तक का "रवेर्भोग्यकालः"); इसका उलटा "भुक्त" = बीत चुका।
 * उदय-सारणी सायन राशि-अंशों पर लगती है, इसलिए निरयण सूर्य में अयनांश जोड़कर
 * सायन राशि का शेष भाग निकाला जाता है। पृ.121: सूर्य १।५।४३।१५, अयनांश १८।१०,
 * वृष उदय २५३ → शेष ६।६।४५ → ५१।३३ पल (पुस्तक का पूर्णांक ५०)।
 *
 * @param {{sunNirayana:number, ayanamsha:number, udaya:number[]}} args
 * @returns {number} भोग्यकाल (पल में)
 */
export function sunBhogyaKala({ sunNirayana, ayanamsha, udaya }) {
  assertFinite('निरयण सूर्य', sunNirayana);
  assertFinite('अयनांश', ayanamsha);
  validateUdaya(udaya);

  const sayana = normalizeDegrees(sunNirayana + ayanamsha);
  const sign = signOf(sayana);
  const remaining = 30 - inSign(sayana); // सायन राशि में शेष अंश
  return (remaining * udaya[sign]) / 30;
}

/**
 * इष्टकाल से सायन लग्न — पृ.121 श्लोक ४।
 *
 * इष्टकाल भोग्यकाल से छोटा हो तो सूर्य में इष्ट×३०/सूर्यराशि-उदय जोड़ा जाता है;
 * भोग्य से बड़ा हो तो भोग्य घटाकर आगे की राशियों के पूरे उदय लेकर शेष भाग
 * लग्न-राशि के उदय से बदला जाता है (यही पृ.121 के उलटे उदाहरण का व्युत्क्रम है)।
 *
 * @param {{sunSayana:number, ishtaPala:number, bhogyaPala:number, udaya:number[]}} args
 * @returns {number} सायन लग्न (अंश, ०–३६०)
 */
export function lagnaFromIshtaKala({ sunSayana, ishtaPala, bhogyaPala, udaya }) {
  assertFinite('सायन सूर्य', sunSayana);
  assertNonNegative('इष्टकाल (पल)', ishtaPala);
  assertNonNegative('भोग्यकाल (पल)', bhogyaPala);
  validateUdaya(udaya);

  const sunSign = signOf(sunSayana);
  if (ishtaPala <= bhogyaPala) {
    return normalizeDegrees(sunSayana + (ishtaPala * 30) / udaya[sunSign]);
  }

  let left = ishtaPala - bhogyaPala;
  let sign = (sunSign + 1) % 12;
  let steps = 0;
  while (left > udaya[sign]) {
    left -= udaya[sign];
    sign = (sign + 1) % 12;
    if (++steps > 12) throw new Error('इष्टकाल एक पूरे दिन से बड़ा है');
  }
  return normalizeDegrees(sign * 30 + (left * 30) / udaya[sign]);
}

/**
 * सायन लग्न से इष्टकाल (पल) — पृ.121 का उलटा उदाहरण।
 *
 *   इष्टकाल = लग्न के गत भाग × लग्न-राशि उदय ÷ ३०
 *             + सूर्य का भोग्यकाल + बीच की राशियों के पूरे उदय
 *
 * पूर्व-शर्त: लग्न सूर्य से **आगे** हो (उसी दिन-क्रम में, सूर्योदय के बाद) —
 * सूर्य से पीछे का लग्न इस विधि के बाहर है; यहाँ रोक नहीं, अन्यथा परिणाम
 * एक दिन से बड़ा आ सकता है।
 *
 * @param {{sunSayana:number, lagnaSayana:number, bhogyaPala:number, udaya:number[]}} args
 * @returns {number} इष्टकाल (पल में)
 */
export function ishtaKalaFromLagna({ sunSayana, lagnaSayana, bhogyaPala, udaya }) {
  assertFinite('सायन सूर्य', sunSayana);
  assertFinite('सायन लग्न', lagnaSayana);
  assertNonNegative('भोग्यकाल (पल)', bhogyaPala);
  validateUdaya(udaya);

  const sunSign = signOf(sunSayana);
  const lagnaSign = signOf(lagnaSayana);

  // एक ही राशि में: सूर्य से लग्न तक के अंशों का समय
  if (lagnaSign === sunSign) {
    const diff = normalizeDegrees(lagnaSayana - sunSayana);
    return (diff * udaya[sunSign]) / 30;
  }

  let total = bhogyaPala;
  let sign = (sunSign + 1) % 12;
  while (sign !== lagnaSign) {
    total += udaya[sign];
    sign = (sign + 1) % 12;
  }
  total += (inSign(lagnaSayana) * udaya[lagnaSign]) / 30;
  return total;
}
