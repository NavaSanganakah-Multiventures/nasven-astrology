// सूर्यग्रहण — अधिकार 6 (ग्रहलाघव, 1925 खेमराज स्कैन)।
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
//   लम्बन की पूरी कड़ी (राशित्रय-भेद, हार १८।२७, फल ०।११) अभी नहीं मिलाई गई — docs/35।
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
