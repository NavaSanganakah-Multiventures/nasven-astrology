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
