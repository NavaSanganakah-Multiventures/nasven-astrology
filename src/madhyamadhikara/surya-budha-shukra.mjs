// अहर्गणोत्पन्न सूर्य, बुध और शुक्र — ग्रहलाघव, रामस्वरूप भारद्वाज, खेमराज 1925।
// प्रमाणित 232-पृष्ठ स्कैन: मुद्रित पृ.10–11 (PDF पृ.26–27), उदाहरण अहर्गण 1521।
// अहर्गण/70 को अंश-कला-विकला तथा अहर्गण/150 को कला-विकला मानकर घटाएँ।
// 1521/70 = 21।43।42; 1521।0।0 - 21।43।42 = 1499।16।18;
// 1521/150 = 10 कला 8 विकला; शेष 1499।6।10 = 1 राशि 29 अंश 6 कला 10 विकला।
// इसके बाद ध्रुव × चक्र घटाकर क्षेपक जोड़ने पर मध्यम रवि 1।4।13।42 (पृ.11)।
//
// पुराने 3328 वाले regression के परिणाम सुरक्षित हैं, पर वह इस प्रमाणित संस्करण का उदाहरण नहीं है।
// नीचे का अलग दैनिक-गति गुणन मार्ग केवल संगतता के लिए है; 59।8 को इन पृष्ठों से स्वतंत्र पुष्टि नहीं मिली।
import { degreesToDms } from '../core/units.mjs';
import { assertNonNegative, assertDivisor } from '../core/validate.mjs';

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

/** पुराना 59 कला 8 विकला गति मान — अलग गुणन मार्ग; प्रमाणित 232-पृष्ठ स्रोत से पुष्टि शेष। */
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
 * दूसरी भाग-विधि (पृ.10–11): अहर्गण ÷ १५० में लब्धि *कला* में और शेष से *विकला* — बस दो स्तर।
 * पुराना regression (प्रमाणित पृ.10–11 का उदाहरण नहीं): ३३२८ ÷ १५० = २२ कला, शेष २८; २८ × ६० ÷ १५० = ११ विकला (शेष ३० छोड़ दिया जाता है)।
 */
export function divideToKalaVikala(ahargana, divisor) {
  assertNonNegative('ahargana', ahargana);
  assertDivisor(divisor);
  const kala = Math.floor(ahargana / divisor);
  const rem = ahargana % divisor;
  const vikala = Math.floor((rem * 60) / divisor);
  return { kala, vikala };
}

/** पुस्तक की विधि से मध्यम सूर्य = मध्यम बुधकेन्द्र = मध्यम शुक्र — मुद्रित पृ.10–11 (अहर्गणोत्पन्न, ध्रुव/क्षेपक अभी शेष) */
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

/** दैनिक गति से मध्यम ग्रह (अलग पुराना गति-आधारित मार्ग, स्रोत-पुष्टि शेष): अहर्गण × गति */
export function madhyamaFromGati(ahargana, gatiDeg) {
  assertNonNegative('ahargana', ahargana);
  assertNonNegative('gatiDeg', gatiDeg);
  return resultShape(ahargana * gatiDeg);
}

export const STATUS = 'IMPLEMENTED';
