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
// स्थिति: IMPLEMENTED — 1925 खेमराज संस्कैन के अपने हल किए उदाहरणों से विकला तक मिलान (docs/28):
//  • सूर्य — मुद्रित पृ.20–21: मध्यम रवि १।४।१३।४२, मन्दोच्च २ रा. १८ अं. → भुज ४३।४६।१८,
//    मन्दफल १।३०।२८, स्पष्ट रवि १।५।४४।१० ✓
//  • चन्द्र — मुद्रित पृ.26–27: भुज ६४।४७।३४ → मन्दफल ४।३२।३७, स्पष्ट चन्द्र ६।२४।१४।५४ ✓
import { degreesToDms, rashiOf } from '../core/units.mjs';
import { assertNonNegative } from '../core/validate.mjs';

/**
 * सूर्य का मन्दोच्च — **पुस्तक से (मुद्रित पृ.22, भुजकोटि-पद अध्याय)**: "सूर्य का मन्दोच्च ७८ अंश होता है"।
 * (पहले यहाँ २१८° था — वह पृ.53 के किसी और प्रसंग से मैंने गलत उठा लिया था। Director की तस्वीर से पुष्ट: ७८°।)
 *
 * Director का निर्णय (2026-11-16): *"पूरी तरह ग्रहलाघव के आधार पर चलें; आधुनिक मान नहीं।"*
 * इसलिए यही ७८° मुख्य मान है। मैंने पहले इसे "गलत" कहकर आकाश से फ़िट किया ७२° अपग लगाया था —
 * वह आधुनिक मान था और अब **गणना-पथ से हटा दिया गया** (epoch-path.mjs में केवल `source: 'modern'` पर)।
 *
 * **अब मिलान हो गया (खेमराज 1925, पृ.20):** "रविका मन्दोच्च २ रा०, १८ अं०" — पुस्तक के अपने उदाहरण
 * में भी ७८° ही है, और उसी उदाहरण से मन्दफल व स्पष्ट रवि विकला तक मिलते हैं (docs/28)।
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
  //
  // ⚠ **docs/26 में दर्ज "विरोध" अब मिट गया (docs/28):** पृ.20 सूत्र-वाक्य में उलटा क्रम (मन्दोच्च − ग्रह)
  //   लिखा है, पर पुस्तक के *दोनों* हल किए उदाहरण — पृ.20 का सूर्य और पृ.40 का मंगल — भुज और चिह्न
  //   दोनों में इसी (ग्रह − मन्दोच्च) परिपाठी से विकला तक मिलते हैं। दोनों रूप गणित से एक ही हैं;
  //   चिह्न केवल इस बात पर निर्भर है कि केन्द्र किस तरफ से गिना गया — इसलिए भुज+चिह्न को साथ रखना ज़रूरी है।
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
  // **चिह्न (Director के पंचांग से पुष्ट, 2026-11-17):**
  //   केन्द्र (ग्रह − मन्दोच्च) पहली छह राशि में → फल **ऋण** (ग्रह मन्दोच्च के बाद औसत से धीमा,
  //   इसलिए मध्यम से पीछे); आखिरी छह राशि में → **धन**।
  //   जाँच: सूर्य मध्यम २०४.६१, मन्दोच्च ७८ → केन्द्र १२६.६१ → फल −१.७४८५ → स्पष्ट **२०२.८६**
  //   = ६ रा. २२ अं. ५१ क. — Director के पंचांग से बिल्कुल मेल।
  const sign = k < 180 ? -1 : +1;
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

export const STATUS = 'IMPLEMENTED';

/** चन्द्र का परम मन्दफल — पुस्तक का छपा मान (पृ.26 के सूत्र से भुज ९० पर ५.०२८°) */
export const CHANDRA_PARAMA_DEG = 5;   // पुस्तक: चन्द्र का परम मन्दफल ५ अंश (सूत्र से ५.०२८°)

/**
 * चन्द्र का मन्दफल — **पुस्तक का अपना सूत्र** (खेमराज 1925, मुद्रित पृ.26, श्लोक २३ व हल किया उदाहरण)।
 *
 *   k = भुज ÷ ६ ;  गुणनफल P = (३० − k) × k ;  भाजक = ५६ − P ÷ २० ;  मन्दफल = P ÷ भाजक
 *
 * जाँच (पृ.26–27): भुज २ रा. ४ अं. ४७ क. ३४ वि. (= ६४°४७'३४")
 *   → k १०।४७।५५ → (३० − k) १९।१२।०५ → P २०७।२०।५४ → P÷२० १०।२२।०३
 *   → भाजक ४५।३७।५७ → मन्दफल **४।३२।३७** (पुस्तक का छपा फल ✓)
 *
 * ⚠ पहले यहाँ सूर्य के सूत्र को ५° पर "scale" किया गया था, क्योंकि पृ.40 का पाठ भुज ६०° पर शिखर देता
 *   लगता था। वह पाठ गलत पढ़ा गया था — भाजक **५६ − P/२०** है (११२५ − … नहीं)। अब पुस्तक का सीधा सूत्र है
 *   और भुज ९०° पर परम ५.०२८° आता है, यानी "परम ५ अंश" भी मिलता है।
 */
export function chandraMandaPhala(bhujaDeg) {
  assertNonNegative('bhujaDeg', bhujaDeg);
  const k = bhujaDeg / 6;
  const P = (30 - k) * k;
  const denominator = 56 - P / 20;
  if (denominator <= 0) throw new Error(`भाजक शून्य/ऋण: भुज ${bhujaDeg}`);
  return { k, P, denominator, phala: P / denominator, dms: degreesToDms(P / denominator) };
}

/** स्पष्ट चन्द्र = मध्यम + चिह्न-सहित मन्दफल (चन्द्र के अपने सूत्र से) */
export function sphutaChandra(madhyaChandraDeg, chandrochchaDeg) {
  const { kendra } = mandaKendra(madhyaChandraDeg, chandrochchaDeg);
  const { bhuja, sign } = bhujamsha(kendra);
  const { phala } = chandraMandaPhala(bhuja);
  const total = madhyaChandraDeg + sign * phala;
  return { kendra, bhuja, sign, phala, totalDeg: ((total % 360) + 360) % 360,
           dms: degreesToDms(((total % 360) + 360) % 360) };
}

/**
 * गति-फल — दैनिक स्पष्ट गति का सुधार (पृ.42), **चतुर्थांश से चिह्न सहित**।
 *
 *   कोटि = ९० − भुज ;  फल (कला) = [(११ − कोटि/२०) × (कोटि/२०)] ÷ १३
 *   चिह्न: केन्द्र ०–१८० (अपोजी की ओर) → **ऋण** (धीमा); १८०–३६० (पर्यन्त की ओर) → **धन** (तेज़)
 *
 * जाँच: केन्द्र ० → ५६.८८ (सबसे धीमा) · ९० → ५९.१३ (मध्यम) · १८० → ६१.३८ (सबसे तेज़) · २७० → ५९.१३
 * (Director ने पकड़ा था कि १८०° पर सबसे तेज़ होनी चाहिए — पहले चिह्न छूट गया था।)
 */
export function gatiPhala(kendraDeg, meanGatiKala) {
  assertNonNegative('kendraDeg', kendraDeg);
  if (typeof meanGatiKala !== 'number' || !Number.isFinite(meanGatiKala)) {
    throw new Error(`अमान्य मध्यम गति: ${meanGatiKala}`);
  }
  const k = ((kendraDeg % 360) + 360) % 360;
  const bhuja = k <= 90 ? k : k <= 180 ? 180 - k : k <= 270 ? k - 180 : 360 - k;
  const koti = 90 - bhuja;
  const magnitude = ((11 - koti / 20) * (koti / 20)) / 13;   // कला में
  // ⚠ **गति का चिह्न स्थिति से उलटा है** — गति स्थिति-सुधार का अवकलज (derivative) है:
  //   अपोजी (केन्द्र ०) पर गति **सबसे धीमी** → ऋण; पर्यन्त (केन्द्र १८०) पर **सबसे तेज़** → धन;
  //   चतुर्थांश (९०/२७०) पर गति = मध्यम, सुधार शून्य।
  //   इसलिए: केन्द्र ९०–२७० → धन, बाकी → ऋण (cos-आकार)।
  const sign = (k > 90 && k < 270) ? +1 : -1;
  return { bhuja, koti, magnitude, sign, gatiKala: meanGatiKala + sign * magnitude };
}

/**
 * चर संस्कार — लंकोदयकालिक स्पष्ट सूर्य को **स्वदेशोदयकालिक** बनाना (पृ.45)।
 *
 *   चर-फल (विकला) = **भुज (अंश)** × चरखंड (विकला) ÷ ३०
 *   चिह्न: मन्द जैसा ही — केन्द्र ०–१८० → ऋण, १८०–३६० → धन
 *
 * पुस्तक का उदाहरण (पृ.45): २३°५४'१०" × ४६ ÷ ३० = **३६ विकला** ✓
 * और: स्पष्ट सूर्य १।५।४४।१० → १।५।४२।३७ (१'३३" = ९३ विकला **घटाया**) ✓
 */
export function charaSamskara(sphutaSuryaDeg, charaKhandaVikala, kendraDeg) {
  for (const [nm, v] of Object.entries({ sphutaSuryaDeg, charaKhandaVikala, kendraDeg })) {
    if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`${nm} अमान्य: ${v}`);
  }
  const k = ((kendraDeg % 360) + 360) % 360;
  // **भुज** (०–९०) — राशि-भीतर अंश नहीं (पृ.45 का उदाहरण: भुज ०/१९/२४/३२ × ६८ ÷ ३० = ४३/५९)
  const bhuja = k <= 90 ? k : k <= 180 ? 180 - k : k <= 270 ? k - 180 : 360 - k;
  const magnitude = (bhuja * charaKhandaVikala) / 30;            // विकला
  const sign = k < 180 ? -1 : +1;
  const phalaDeg = sign * magnitude / 3600;
  return { bhuja, magnitudeVikala: magnitude, sign,
           deg: ((sphutaSuryaDeg + phalaDeg) % 360 + 360) % 360, phalaDeg };
}
