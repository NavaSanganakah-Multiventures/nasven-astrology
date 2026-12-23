// सूर्यग्रहण — अधिकार 6 (legacy transcription; इसके पृष्ठ-संदर्भ अनुमोदित 232-पृष्ठ प्रति के नहीं हैं)।
// अनुमोदित खेमराज 1925 प्रति के पृ.97–105 हेतु src/suryagrahana/parva-khemraj.mjs देखें।
// इस अध्याय में PDF पन्ना = मुद्रित पन्ना + १२; अध्याय मुद्रित पृ.194 (= PDF 206) से।
//
// श्लोक १–२ (पृ.194 = PDF 206):
//   "लम्बं दर्शान्ते विभोर्न प्रवृद्ध्यं ...
//    तत् क्रान्त्यंशैः संस्कृतोऽक्षो नतांशाः ।
//    ... सार्कौ हारः स्यात् विभोनोदयार्क-
//    विश्लेषांशाः ... लम्बनं नाडिकार्धम् ॥२॥"
//   मल्लारि-टीका: "संस्कारस्तु द्विकद्विशोयोगो विपरीतदिशोस्ततिमिति" —
//   क्रान्ति और अक्षांश एक ही दिशा में हों तो योग, विपरीत में अन्तर = नतांश।
//
// पृ.196–197 (PDF 208–209) का हल किया उदाहरण:
//   स्पष्ट गति: सूर्य ६१।१५, चन्द्र १२।३।३० (विकला/दिन के रूप में पुस्तक का अंक)
//   शेष दीर्घांश ५।१६ → तिथिघटी ०।२८ → पञ्चाङ्ग १२।३६ + ०।२८ = पर्वान्त १३।४
//   पृ.201 (PDF 213): क्रान्ति २३।३४।३५ + अक्षांश २५।२६।४२ = नतांश ४९।१।१७ (दक्षिण)
//   लम्बन की कड़ी आगे मिलाई गई है (पृ.205–206, नीचे `lambana`) — docs/35।
import { assertFinite, assertNonNegative } from '../core/validate.mjs';

const PALA_PER_DAY = 60 * 60; // १ दिन = ६० घटी × ६० पल = ३६०० पल

/**
 * अमावस्या (अमान्त) के अन्त का काल — पृ.196–197।
 *
 * चन्द्र सूर्य से जितने अंश पीछे है, उतना अन्तर चन्द्र की शेष गति
 * (चन्द्रगति − सूर्यगति) से भरने में जो समय लगेगा, वही तिथि-घटी है।
 * पुस्तक का उदाहरण: शेष ५।१६, गति ६१।१५ व १२।३।३० → ०|२८ पल;
 * पञ्चाङ्ग १२|३६ में जोड़कर पर्वान्त १३|४।
 *
 * @param {{
 *   panchangaGhati:number, panchangaPala?:number,
 *   remainingDegrees:number, sunGati:number, moonGati:number,
 * }} args
 *   remainingDegrees = चन्द्र को सूर्य तक पहुँचने के लिए तय करने वाले अंश (०–३६०)
 *   (पूर्व-शर्त: ०–३६० के भीतर — यहाँ रोक नहीं, केवल अऋणात्मक जाँच है)
 *   sunGati/moonGati = प्रतिदिन की स्पष्ट गति (अंश में)
 * @returns {{ghati:number, pala:number, tithiPala:number}}
 */
export function amantaKala({
  panchangaGhati,
  panchangaPala = 0,
  remainingDegrees,
  sunGati,
  moonGati,
}) {
  assertNonNegative('पञ्चाङ्ग घटी', panchangaGhati);
  assertNonNegative('पञ्चाङ्ग पल', panchangaPala);
  assertNonNegative('शेष दीर्घांश', remainingDegrees);
  assertNonNegative('सूर्यगति', sunGati);
  assertNonNegative('चन्द्रगति', moonGati);

  const relative = moonGati - sunGati;
  if (!(relative > 0)) {
    throw new Error('चन्द्रगति सूर्यगति से अधिक होनी चाहिए');
  }

  const tithiPala = (remainingDegrees / relative) * PALA_PER_DAY;
  const totalPala = panchangaGhati * 60 + panchangaPala + tithiPala;
  const ghati = Math.floor(totalPala / 60);
  return { ghati, pala: totalPala - ghati * 60, tithiPala };
}

/**
 * नतांश — पृ.194 श्लोक १, पृ.201 का उदाहरण।
 *
 * क्रान्ति और अक्षांश की दिशा एक हो तो दोनों का योग, विपरीत हो तो अन्तर।
 * चिह्न: धनात्मक = दक्षिण, ऋणात्मक = उत्तर।
 *
 * पुस्तक: क्रान्ति २३।३४।३५ (दक्षिण) + अक्षांश २५।२६।४२ (दक्षिण)
 *          = नतांश ४९।१।१७ (दक्षिण)।
 *
 * @param {{kranti:number, aksha:number}} args क्रान्ति व अक्षांश (चिह्न-सहित अंश)
 * @returns {number} नतांश (चिह्न-सहित अंश)
 */
export function nataAmsa({ kranti, aksha }) {
  assertFinite('क्रान्ति', kranti);
  assertFinite('अक्षांश', aksha);
  return kranti + aksha;
}

/**
 * नति — पृ.202–203 (PDF 214–215) श्लोक ३–४।
 *
 * नतांश का दशमांश (d); फल = (१८ − d) × d; फल ÷ भाजक = पुस्तक का **नति (कला)**।
 * पुस्तक में "१८" अंक स्पष्ट छपा है (पृ.203)।
 *
 * पुस्तक का उदाहरण (पृ.203): नतांश ४९|१|१७ → दशमांश ४|५४;
 * १८ − ४|५४ = १३|६; (१३|६) × (४|५४) = ६४|११–६४|१२ (फल);
 * ६४|११ ÷ ५|१३|४९ = **नति १२|१६** (दक्षिण)।
 *
 * ⚠ इकाई: सूत्र को अंशों में लगाने पर संख्यात्मक फल १२|१६ आता है, जिसे पुस्तक
 * **कला** में पढ़ती है। कोड की सामान्य परिपाटी अंश है, इसलिए लौटाया `nati`
 * अंश में है (कला ÷ ६०); पुस्तक का कला-मान `natiKala` में मिलता है।
 *
 * भाजक (५|१३|४९) बनने की पूरी विधि अभी सूत्र-रूप में नहीं पढ़ी,
 * इसलिए इसे इनपुट के रूप में लिया गया है; फंक्शन PARTIAL — docs/35।
 *
 * सीमा: नतांश **धनात्मक व १८० से कम** (दक्षिण परिसर) — उत्तर नतांश (ऋण) पर
 * कोड त्रुटि देता है; विस्तार की विधि पन्ने से पुष्ट नहीं।
 *
 * @param {{nataAmsa:number, divisor:number}} args
 *   nataAmsa = नतांश (अंश), divisor = भाजक (अंश)
 * @returns {{nati:number, natiKala:number, phala:number, dashamsha:number}}
 *   nati अंश में, natiKala कला में, साथ फल व दशमांश
 */
export function nati({ nataAmsa: nata, divisor }) {
  assertFinite('नतांश', nata);
  assertNonNegative('नतांश', nata);
  assertFinite('भाजक', divisor);
  if (!(divisor > 0)) throw new Error('भाजक धनात्मक होना चाहिए');

  const dashamsha = nata / 10;                // नतांश का दशमांश
  const phala = (18 - dashamsha) * dashamsha; // (१८ − d) × d
  const natiKala = phala / divisor;           // पुस्तक इसे कला में पढ़ती है
  return { nati: natiKala / 60, natiKala, phala, dashamsha };
}

/**
 * सूर्य/चन्द्र बिम्ब (अंगुल) — पृ.203 (PDF 215) श्लोक ४।
 *
 * "गतिर्द्विघ्नी" — सूर्यबिम्ब = २ × सूर्यगति (कला में) ÷ ११;
 * चन्द्रबिम्ब = चन्द्रगति (कला में) ÷ ७४ (यही पृ.169 के चन्द्रग्रहण अध्याय के
 * सूत्र हैं, पर यहाँ सूर्यग्रहण के उदाहरण में भी वही अंक आते हैं)।
 *
 * पुस्तक: सूर्यगति ६१|१५ (= ६१.२५ कला) → सूर्यबिम्ब ११|८;
 * चन्द्रगति १२|३|३० (= ७२३.५ कला) → चन्द्रबिम्ब ९|४९
 * (सूत्र से ९|४७ — २ कला का अन्तर पुस्तक में है, दर्ज docs/35)।
 *
 * @param {{sunGati:number, moonGati:number}} args गति **अंश/दिन** में दें;
 *   फंक्शन उसे कला/दिन में बदलकर पुस्तक का सूत्र लगाता है
 * @returns {{suryaBimba:number, chandraBimba:number}} अंगुल में
 */
export function suryaChandraBimba({ sunGati, moonGati }) {
  assertNonNegative('सूर्यगति', sunGati);
  assertNonNegative('चन्द्रगति', moonGati);
  const sunKala = sunGati * 60;   // अंश/दिन → कला/दिन
  const moonKala = moonGati * 60;
  return { suryaBimba: (2 * sunKala) / 11, chandraBimba: moonKala / 74 };
}

/**
 * ग्रहण-खण्ड व ग्रास — पृ.203 (PDF 215) श्लोक ४।
 *
 * **सभी इनपुट अंगुल में हैं** (बिम्ब व शर दोनों एक ही इकाई में):
 * खण्ड = (छादक + छाद्य) ÷ २ ; ग्रास/छन्न = खण्ड − |शर|
 * (सूर्यग्रहण में छादक = चन्द्रबिम्ब, छाद्य = सूर्यबिम्ब)।
 *
 * पुस्तक: सूर्यबिम्ब ११|८, चन्द्रबिम्ब ९|४९, शर २|२२ →
 * खण्ड १०|२८, ग्रास **८|६**। ग्रास ऋणात्मक हो तो ग्रहण नहीं —
 * यह फंक्शन ऋणात्मक ग्रास लौटाता है (कॉलर जाँच सके); `sthitiGhatika`
 * ऐसे में त्रुटि देता है।
 *
 * @param {{chhadaka:number, chhadya:number, shara:number}} args अंगुल में
 * @returns {{khanda:number, grasa:number}} अंगुल में (grasa ऋणात्मक = ग्रहण नहीं)
 */
export function khandaGrasa({ chhadaka, chhadya, shara }) {
  assertNonNegative('छादक बिम्ब', chhadaka);
  assertNonNegative('छाद्य बिम्ब', chhadya);
  assertFinite('शर', shara);
  const khanda = (chhadaka + chhadya) / 2;
  return { khanda, grasa: khanda - Math.abs(shara) };
}

/**
 * स्थिति-घटिका — पृ.203 (PDF 215) श्लोक ४।
 *
 *   स्थिति = √(१० × (खण्ड + |शर|) × ग्रास) × ५/६ ÷ ग्राह्यबिम्ब
 *
 * पुस्तक (सूर्यग्रहण): खण्ड १०|२८, शर २|२२, ग्रास ८|६, ग्राह्य = चन्द्रबिम्ब ९|४९
 * → मूल ३२|१६, ×५/६ = २६|५४, ÷९|४९ = **२|४४** घटी।
 *
 * पूर्व-शर्त: खण्ड धनात्मक (बिम्बों से बना); ग्रास ≤ ० पर त्रुटि (नीचे)।
 * @param {{khanda:number, shara:number, grasa:number, grahyaBimba:number}} args
 * @returns {number} स्थिति (घटी में)
 */
export function sthitiGhatika({ khanda, shara, grasa, grahyaBimba }) {
  assertNonNegative('खण्ड', khanda);
  assertFinite('शर', shara);
  assertFinite('ग्रास', grasa);
  if (!(grasa > 0)) throw new Error('ग्रास धनात्मक होना चाहिए (ग्रहण नहीं)');
  assertFinite('ग्राह्य बिम्ब', grahyaBimba);
  if (!(grahyaBimba > 0)) throw new Error('ग्राह्य बिम्ब धनात्मक होना चाहिए');

  const root = Math.sqrt(10 * (khanda + Math.abs(shara)) * grasa);
  return ((root * 5) / 6) / grahyaBimba;
}

/**
 * लम्बन — पृ.205–206 (PDF 217–218) श्लोक २ व ५ का अन्तिम संस्कार।
 *
 * "त्रिभोनोदयार्कविश्लेष" (त्रिभोनलग्न − सूर्य का अन्तर) का दशमांश d;
 * "शक्राः" (= १४, इन्द्र की भूतसंख्या) में से d घटाकर शक्र;
 * द्वाविंशांश = नतांश ÷ २२, उसका वर्ग = वर्ग;
 * हार = १२ + वर्ग + (वर्ग − २) ÷ २;
 * लम्बन = (शक्र × d) ÷ हार   (घटी में; ×६० = पल)।
 *
 * स्पर्श (पृ.205): नतांश ४६|५|२१, विश्लेष १९|१|२१ → d १|५४, शक्र १२|६,
 *   वर्ग ४|२८, हार १७|४२ → लम्बन **१|१७** (हमारा सूक्ष्म १|१८.५)।
 * मोक्ष (पृ.206): नतांश ४९|९|१०, विश्लेष १३|४१|५ → d १|२२, शक्र १२|३८,
 *   वर्ग ४|५९, हार १८|२८ → लम्बन **०|५६** (हमारा ०|५६.१)।
 *
 * ⚠ मोक्ष की पंक्ति में पुस्तक "शक्राः १७|१५" छापती है, पर १४ − १|२२ = १२|३८
 * होता है और केवल इसी से ०|५६ बनता है; १७|१५ को शक्र मानने पर १|१७ आता है।
 * पन्ने का अंक जस का तस docs/35 में दर्ज है — अनुमान से नहीं बदला।
 *
 * @param {{nataAmsa:number, vishlesha:number, paksa:'sparsha'|'moksha'}} args
 *   nataAmsa = नतांश (अंश, चिह्न-सहित हो सकता है — वर्ग में चिह्न नहीं बचता),
 *   vishlesha = त्रिभोनलग्न − सूर्य (अंश; ऋण भी चलेगा, निरपेक्ष लिया जाता है),
 *   paksa = 'sparsha' (लम्बन ऋण) या 'moksha' (लम्बन धन)
 * सीमा: |विश्लेष| < १४० (शक्र धनात्मक रखने की कोड-रोक); १४०–१८० के सामान्यीकृत
 * अंतर इस विधि के बाहर माने गए हैं (हार-विधि का परिसर)।
 * @returns {{lambana:number, pala:number, magnitude:number, magnitudePala:number, d:number, shakra:number, varga:number, hara:number}}
 *   lambana/pala चिह्न-सहित (घटी/पल), magnitude/magnitudePala निरपेक्ष
 */
export function lambana({ nataAmsa, vishlesha, paksa }) {
  assertFinite('नतांश', nataAmsa);
  assertFinite('विश्लेष', vishlesha);
  if (paksa !== 'sparsha' && paksa !== 'moksha') {
    throw new Error("पक्ष 'sparsha' या 'moksha' होना चाहिए");
  }

  const v = Math.abs(vishlesha);     // विश्लेष सदैव निरपेक्ष
  if (v >= 140) throw new Error('विश्लेष १४० से कम होना चाहिए (शक्र धनात्मक रहे)');

  const d = v / 10;                  // दशमांश
  const shakra = 14 - d;             // शक्र = १४ − d (ऊपर की १४०-सीमा से धनात्मक सुनिश्चित)
  const product = shakra * d;        // शक्र × दशमांश
  const dwidwayamsha = Math.abs(nataAmsa) / 22;
  const varga = dwidwayamsha * dwidwayamsha;
  const hara = 12 + varga + Math.max(0, varga - 2) / 2; // अनुमोदित खेमराज पृ.97: वर्ग > 2 पर ही अतिरिक्त आधा
  if (!(hara > 0)) throw new Error('हार धनात्मक होना चाहिए');

  const magnitude = product / hara;
  const sign = paksa === 'sparsha' ? -1 : 1; // स्पर्श में ऋण, मोक्ष में धन
  return {
    lambana: sign * magnitude,
    pala: sign * magnitude * 60,
    magnitude,
    magnitudePala: magnitude * 60,
    d, shakra, varga, hara,
  };
}

/**
 * स्पर्श व मोक्ष काल — पृ.206 (PDF 218) श्लोक ५।
 *
 * मध्य (पर्वान्त) से स्थिति घटाकर/जोड़कर, फिर अपने-अपने लम्बन से संस्कार:
 *   स्पर्श = मध्य − स्थिति + लम्बन(स्पर्श)   [स्पर्श-लम्बन प्रायः ऋण होता है]
 *   मोक्ष  = मध्य + स्थिति + लम्बन(मोक्ष)    [मोक्ष-लम्बन प्रायः धन होता है]
 *
 * पुस्तक: मध्य १३|४, स्थिति २|४४, स्पर्श-लम्बन −१|१७, मोक्ष-लम्बन +०|५६
 * → स्पर्श **९|३**, मोक्ष **१६|४४**।
 *
 * @param {{madhya:number, sthiti:number, lambanaSparsha:number, lambanaMoksha:number}} args
 *   सभी घटी में (लम्बन का चिह्न सहित; पल में हो तो ÷६० करके दें)
 * @returns {{sparsha:number, moksha:number}} घटी में
 */
export function sparshaMokshaKala({ madhya, sthiti, lambanaSparsha, lambanaMoksha }) {
  assertFinite('मध्य', madhya);
  assertNonNegative('स्थिति', sthiti);
  assertFinite('स्पर्श-लम्बन', lambanaSparsha);
  assertFinite('मोक्ष-लम्बन', lambanaMoksha);

  const sparsha = madhya - sthiti + lambanaSparsha;
  const moksha = madhya + sthiti + lambanaMoksha;
  if (!(sparsha < moksha)) {
    throw new Error('स्पर्श मोक्ष से पहले होना चाहिए (स्थिति/लम्बन की जाँच करें)');
  }
  return { sparsha, moksha };
}

/**
 * इष्ट-ग्रास — पृ.207–209 (PDF 219–221) श्लोक ७।
 *
 * "इष्टं द्विघ्नं छन्नभुणं … रूपार्धोनोपेतम्" — इष्ट काल का दुगुना,
 * छन्न (अधिकतम ग्रास) से गुणा, स्पर्श-मोक्ष के अन्तर से भाग, फिर
 * **रूपार्ध (०|३०) जोड़ो** — उस इष्ट काल का ग्रास।
 *
 * पृ.209 की टीका से सूत्र-रूप पक्का होता है:
 *   इच = (छन्न × २ × इष्टकालकला) ÷ (मोक्ष − स्पर्श)
 * और अन्त में "०|३० इति क्षेपः प्रकल्पितः" — यही रूपार्ध है (देखें docs/35)।
 *
 * पुस्तक (पृ.207): इष्ट १, द्विघ्न २, छन्न ८|६ → गुणनफल १६|१२;
 * अन्तर (१६|४४ − ९|३) = ७|४१; भाग २|६; + क्षेप ०|३० = **२|३६**।
 *
 * @param {{ishtaGhati:number, chhanna:number, antara:number}} args
 *   ishtaGhati = इष्ट काल (घटी), chhanna = अधिकतम ग्रास (अंगुल), antara = स्पर्श-मोक्ष अन्तर (घटी)
 *   ishtaGhati व antara **दोनों घटी में** (एक ही इकाई) दें; सूत्र प्रथम-अर्ध
 *   (स्पर्श से मध्य तक, इष्ट ≤ अन्तर/२) के लिए है — द्वितीय-अर्ध में सममिति से लें।
 * @returns {number} इष्ट काल का ग्रास (अंगुल)
 */
export function istaGrasa({ ishtaGhati, chhanna, antara }) {
  assertNonNegative('इष्ट घटी', ishtaGhati);
  assertNonNegative('छन्न (ग्रास)', chhanna);
  assertFinite('अन्तर (स्पर्श-मोक्ष)', antara);
  if (!(antara > 0)) throw new Error('अन्तर धनात्मक होना चाहिए');
  if (!(ishtaGhati > 0)) throw new Error('इष्ट घटी धनात्मक होना चाहिए (प्रथम-अर्ध का सूत्र)');
  if (ishtaGhati * 2 > antara) throw new Error('इष्टकाल प्रथम-अर्ध (अन्तर/२) से बड़ा है — सूत्र वहाँ लागू नहीं');

  return (ishtaGhati * 2 * chhanna) / antara + 0.5; // ०|३० = आधा रूप
}
