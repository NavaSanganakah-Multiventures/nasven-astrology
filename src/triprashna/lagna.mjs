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
//   • इष्ट ०।४० (४० पल), सायन सूर्य १।५।४३।१५, वृष उदय २५३ →
//     फल ४।४४।३५ (= १२००/२५३), लग्न (हमारा) १।१०।२७।५०।
//     छपा है १।११।०।२७।५० — पुस्तक की जोड़ में ०।३३ कला की भूल (फल ठीक है)।
//   • उलटा (लग्न से इष्टकाल): लग्न ३।६।२।३७ + अयनांश १८।१० = ३।२४।१२।३७ (कर्क)।
//     "गता भागाः २४।१२।३७ × कर्कोदय ३४२ = ८२७९।५४।५४, ÷३० = २७६;
//      + सूर्यभोग्य ५० + मिथुनोदय ३०४ = ६३० पल" (= १०।३० घटी)।
//     छपा है १०।३७ — अंतिम जोड़ ७ पल बढ़ा हुआ (२७६+५०+३०४ = ६३० स्पष्ट है)।
//
// ⚠ भोग्यकाल का अपना सूत्र ("दृक्प्रकारेण") अभी पढ़ा नहीं गया — यहाँ वह बाहर से दिया जाता है
//    (४-०३ PARTIAL का कारण)।
import { assertFinite, assertNonNegative, normalizeDegrees } from '../core/validate.mjs';

function validateUdaya(udaya) {
  if (!Array.isArray(udaya) || udaya.length !== 12) {
    throw new Error('उदयमान के बारह मान (मेषादि) चाहिए');
  }
  udaya.forEach((u, i) => assertNonNegative(`उदयमान[${i}]`, u));
}

const signOf = (deg) => Math.floor(normalizeDegrees(deg) / 30);
const inSign = (deg) => normalizeDegrees(deg) % 30;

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
