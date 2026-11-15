// मध्यम सूर्य, बुध और शुक्र — ग्रहलाघव, अधिकार 1, श्लोक १० और उसकी उपपत्ति
// स्रोत: मुद्रित पन्ना 27 (PDF 114) का श्लोक-पाठ, और पन्ना 28–29 (PDF 115–116) का पूरा हल किया उदाहरण।
//
// पन्ना 28 (केदारदत्त) की विधि, शब्दशः:
//   "अहर्गण में ७० का भाग देने से लब्ध अंश कलादि को अहर्गण का मान अंशात्मक समझकर अहर्गण में घटाकर
//    जो शेष बचे उसमें, तथा पुनः अहर्गण में १५० का भाग देकर लब्ध कला विकला को घटाकर उसे राशि अंश कला
//    मान में रख देने से अहर्गण से उत्पन्न मध्यम सूर्य-बुध केन्द्र और मध्यम शुक्र हो जाते हैं।"
//
// उदाहरण (पृ.28–29): अहर्गण ३३२८
//   ३३२८ ÷ ७० = ४७ अंश, ३२ कला, ३४ विकला   →  ३३२८।०।० − ४७।३२।३४ = ३२८०।२७।२६
//   ३३२८ ÷ १५० = २२ कला, ११ विकला           →  ३२८०।२७।२६ − २२।११ = ३२८०।५।१५
//   → अंश ३२८० = १०९ राशि, शेष १० अंश; १०९ में १२ का भाग → ९ भगण, १ राशि
//   → मध्यम सूर्य/बुध/शुक्र = १ राशि १० अंश ५ कला १५ विकला
//
// पन्ना 29 पर दूसरी विधि भी दी है: अहर्गण × ५९।८ (सूर्य की दैनिक गति) = ३२७९।५५।४४ — दोनों लगभग समान।
import { degreesToDms } from '../core/units.mjs';

/** अहर्गण जैसी अऋणात्मक, परिमित संख्या की जाँच — बाकी कोड की परिपाटी (throw) */
function assertNonNegative(name, value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new Error(`${name} अऋणात्मक परिमित संख्या होनी चाहिए (मिला: ${value})`);
  }
}

/** भाजक की जाँच — 0 या अमान्य पर स्पष्ट त्रुटि, चुपचाप NaN नहीं */
function assertDivisor(divisor) {
  if (typeof divisor !== 'number' || !Number.isFinite(divisor) || divisor <= 0) {
    throw new Error(`भाजक धनात्मक होना चाहिए (मिला: ${divisor})`);
  }
}

/** दशमलव अंश → असंक्षिप्त अंश-कला-विकला, तीनों एक ही स्रोत से (कुल विकला) */
function toUnmod(totalDeg) {
  const totalVikala = Math.round(totalDeg * 3600);
  const amsha = Math.floor(totalVikala / 3600);
  const rem = totalVikala % 3600;
  return { amsha, kala: Math.floor(rem / 60), vikala: rem % 60 };
}

/** मध्यम-ग्रह के सभी फंक्शन एक ही आकार लौटाएँ, ताकि उपभोक्ता-कोड एक जैसा रहे */
function resultShape(totalDeg) {
  return {
    totalDeg,
    unmod: toUnmod(totalDeg),
    rashis: Math.floor(totalDeg / 30),
    bhagana: Math.floor(totalDeg / 360),
    rashi: Math.floor(totalDeg / 30) % 12,
    dms: degreesToDms(totalDeg),
  };
}

/** सूर्य (और बुध-शुक्र के केन्द्र) की मध्यमा दैनिक गति — पृ.29 के गुणन से पुष्ट: ५९ कला ८ विकला */
export const SURYA_GATI_DEG = 59 / 60 + 8 / 3600;   // 0.9855555…

/** पुस्तक की लम्बी भाग-विधि: अहर्गण ÷ भाजक → अंश, कला, विकला (पूर्णांक, शेष को आगे ले जाकर) */
export function divideToDms(ahargana, divisor) {
  assertNonNegative('ahargana', ahargana);
  assertDivisor(divisor);
  let rem = ahargana;
  const amsha = Math.floor(rem / divisor);
  rem = rem % divisor;
  const t1 = rem * 60;
  const kala = Math.floor(t1 / divisor);
  rem = t1 % divisor;
  const t2 = rem * 60;
  const vikala = Math.floor(t2 / divisor);
  return { amsha, kala, vikala };
}

/**
 * दूसरी भाग-विधि (पृ.28): अहर्गण ÷ १५० में लब्धि *कला* में और शेष से *विकला* — बस दो स्तर।
 * उदाहरण: ३३२८ ÷ १५० = २२ कला, शेष २८; २८ × ६० ÷ १५० = ११ विकला (शेष ३० छोड़ दिया जाता है)।
 */
export function divideToKalaVikala(ahargana, divisor) {
  assertNonNegative('ahargana', ahargana);
  assertDivisor(divisor);
  const kala = Math.floor(ahargana / divisor);
  const rem = ahargana % divisor;
  const vikala = Math.floor((rem * 60) / divisor);
  return { kala, vikala };
}

/** पुस्तक की विधि से मध्यम सूर्य = मध्यम बुधकेन्द्र = मध्यम शुक्र — पृ.28 */
export function madhyamaSuryaBudhaShukra(ahargana) {
  assertNonNegative('ahargana', ahargana);
  const q1 = divideToDms(ahargana, 70);            // अंश-कला-विकला
  const q1Deg = q1.amsha + q1.kala / 60 + q1.vikala / 3600;
  const afterFirst = ahargana - q1Deg;             // पहला घटाव

  const q2 = divideToKalaVikala(ahargana, 150);    // यहाँ लब्धि *कला* में ली जाती है
  const q2Deg = (q2.kala + q2.vikala / 60) / 60;

  const totalDeg = afterFirst - q2Deg;             // दूसरा घटाव
  return { ...resultShape(totalDeg), steps: { q1, q1Deg, afterFirst, q2, q2Deg } };
}

/** दैनिक गति से मध्यम ग्रह (पृ.29 की दूसरी विधि): अहर्गण × गति */
export function madhyamaFromGati(ahargana, gatiDeg) {
  assertNonNegative('ahargana', ahargana);
  assertNonNegative('gatiDeg', gatiDeg);
  return resultShape(ahargana * gatiDeg);
}

export const STATUS = 'IMPLEMENTED';
