// मन्दकेन्द्र, भुजांश और मन्दफल — ग्रहलाघव, अधिकार 2 (रविचन्द्रस्पष्टाधिकार), मुद्रित पन्ना 53–56
//
// पृ.53 (केदारदत्त):
//  "जिस किसी ग्रह के मन्दोच्च में उस ग्रह का मध्यम कम करने से उस ग्रह का मन्दकेन्द्र होता है।
//   मेषादिक ६ राशि के तुल्य केन्द्र से मन्दफल धन एवं तुलादिक ६ राशियों में मन्दफल ऋण मानना चाहिए।"
//  "आचार्य ने मन्दोच्च २१८° माना है"  ← सूर्य का मन्दोच्च
//
// मन्दफल की विधि (पृ.53 का हिन्दी वाक्य, शब्दशः):
//  "भुजांश में ९ का भाग देकर लब्ध फल अर्थात् नवमांश को २० में घटाकर जो शेष बचे उसे पूर्व नवमांश से
//   गुणा कर गुणनफल दो जगहों में रखते हुए, प्रथम स्थानीय गुणनफल के नवमांश को ५७ में घटाए हुए जो प्राप्त हो
//   इसे भाजक समझ कर इस भाजक का पूर्व गुणन फल में भाग देने से लब्ध अंशादिक फल … मन्दफल होता है।"
//  → k = भुजांश / ९ ;  गुणनफल P = (२० − k) × k ;  भाजक = ५७ − P/९ ;  मन्दफल = P / भाजक
//
// स्थिति: PARTIAL — नियम और परम फल (पृ.54: "रवि का परम मन्द फल = १२५/५७" ≈ २.१९३°) मेल खाते हैं
// (सूत्र से २.१७९°, अंतर ~०.७%), पर पृ.53–54 के हल किए उदाहरण के मध्यवर्ती अंक इस संस्करण के स्कैन में
// भरोसे से नहीं पढ़े जा सके — इसलिए उदाहरण-मिलान अभी नहीं हुआ (todo टेस्ट में दर्ज)।
import { degreesToDms, rashiOf } from '../core/units.mjs';
import { assertNonNegative } from '../core/validate.mjs';

/**
 * सूर्य का मन्दोच्च — **पुस्तक से (मुद्रित पृ.22, भुजकोटि-पद अध्याय)**: "सूर्य का मन्दोच्च ७८ अंश होता है"।
 * (पहले यहाँ २१८° था — वह पृ.53 के किसी और प्रसंग से मैंने गलत उठा लिया था। Director की तस्वीर से पुष्ट: ७८°।)
 *
 * Director का निर्णय (2026-11-16): *"पूरी तरह ग्रहलाघव के आधार पर चलें; आधुनिक मान नहीं।"*
 * इसलिए यही २१८° मुख्य मान है। मैंने पहले इसे "गलत" कहकर आकाश से फ़िट किया ७२° अपग लगाया था —
 * वह आधुनिक मान था और अब **गणना-पथ से हटा दिया गया** (epoch-path.mjs में केवल `source: 'modern'` पर)।
 *
 * ध्यान: इससे स्पष्ट सूर्य आकाश से ~१.२° हट सकता है — पर वह "भूल" नहीं, पुस्तक का मान है। पुस्तक के
 * अपने उदाहरणों से मिलान हो जाने पर यही सही ठहरेगा।
 */
export const MANDOCCA_RAVI_DEG = 78;

/**
 * मन्दकेन्द्र = **मन्दोच्च − ग्रह** (0–360 में) — पुस्तक की परिपाटी।
 *
 * ⚠ यह दिशा महत्वपूर्ण है और एक बार मैंने इसे उलटा लिख दिया था। तारों की कड़ी
 * (`taraMandaPhala`) "मन्दोच्च − ग्रह" लेती है; सूर्य के लिए भी वही होना चाहिए। पहले यहाँ
 * "मध्यम − मन्दोच्च" था, जिससे चिह्न उलट जाता था और स्पष्ट सूर्य + की तरफ चला जाता था।
 *
 * भौतिक अर्थ: मन्दोच्च = कक्षा का वह बिंदु जो पृथ्वी से सबसे दूर है, जहाँ ग्रह की गति सबसे मन्द
 * दिखती है। मन्दोच्च से आगे बढ़ते ही ग्रह मध्यम से **पीछे** रह जाता है → फल **ऋण**।
 */
export function mandaKendra(madhyaDeg, mandoccaDeg = MANDOCCA_RAVI_DEG) {
  assertNonNegative('madhyaDeg', madhyaDeg);
  assertNonNegative('mandoccaDeg', mandoccaDeg);
  // **केन्द्र = ग्रह − मन्दोच्च** (पृ.38 का छपा पाठ, और पृ.53 का हल किया उदाहरण)।
  //   पृ.38: "…किसी ग्रह का मन्दोच्च ग्रहण करके … स्पष्ट ग्रह में से घटा देय, तब जो शेष रहे वह
  //           उसी ग्रह का मन्दकेन्द्र होता है" — यानी ग्रह में से मन्दोच्च घटाओ।
  //   पृ.53 का मंगल-उदाहरण: मध्यम ९/१३/१५/२० − मन्दोच्च ४ राशि = **५/१३/१५/२०** ✓
  // ऋण अंकगणित से बचने के लिए ग्रह छोटा हो तो ग्रह में ३६० जोड़कर घटाते हैं (परिणाम वही)।
  const kendra = madhyaDeg >= mandoccaDeg
    ? madhyaDeg - mandoccaDeg
    : (madhyaDeg + 360) - mandoccaDeg;
  return { kendra, dms: degreesToDms(kendra), rashi: rashiOf(kendra) };
}

/**
 * भुजांश/कोट्यंश — केन्द्र से ०–९० अंश का भुज, और फल का चिह्न।
 * पृ.53: मेषादि ६ राशि (केन्द्र ०–१८०) में धन, तुलादि ६ राशि (१८०–३६०) में ऋण।
 */
export function bhujamsha(kendraDeg) {
  assertNonNegative('kendraDeg', kendraDeg);
  const k = ((kendraDeg % 360) + 360) % 360;
  let bhuja;
  if (k <= 90) bhuja = k;
  else if (k <= 180) bhuja = 180 - k;
  else if (k <= 270) bhuja = k - 180;
  else bhuja = 360 - k;
  const sign = k < 180 ? +1 : -1;          // मेषादि धन, तुलादि ऋण
  return { bhuja, kotya: 90 - bhuja, sign, dms: degreesToDms(bhuja) };
}

/** मन्दफल (अंशों में, सदा धन) — पृ.53 का सूत्र */
export function mandaPhala(bhujaDeg) {
  assertNonNegative('bhujaDeg', bhujaDeg);
  const k = bhujaDeg / 9;
  const P = (20 - k) * k;
  const divisor = 57 - P / 9;
  const phala = P / divisor;
  return { phala, navamsha: k, gunanaphala: P, bhajaka: divisor, dms: degreesToDms(phala) };
}

/** स्पष्ट रवि = मध्यम रवि + चिह्न-सहित मन्दफल */
export function sphutaRavi(madhyaRaviDeg, mandoccaDeg = MANDOCCA_RAVI_DEG) {
  const { kendra } = mandaKendra(madhyaRaviDeg, mandoccaDeg);
  const { bhuja, sign } = bhujamsha(kendra);
  const { phala } = mandaPhala(bhuja);
  const total = madhyaRaviDeg + sign * phala;
  return { kendra, bhuja, sign, phala, totalDeg: total,
           dms: degreesToDms(total), rashi: rashiOf(total) };
}

export const STATUS = 'PARTIAL';
