// अहर्गण — ग्रहलाघव, अधिकार 1 (मध्यमाधिकार) + अधिकार 15 (उपसंहार)
// नियम का स्रोत: मुद्रित पन्ना 12 (शक 1555 व 1574 व 1530 के उदाहरण) तथा मुद्रित पन्ना 343 (विधि का पाठ)
//
// पन्ना 343 का पाठ (हिन्दी, केदारदत्त):
//   "१४४२ में शक वर्ष कम कर शेष में १० का भाग देने से लब्ध तुल्य चक्र होता है। शेष को १२ से गुणित कर
//    चैत्रादि चान्द्रमास ... एक जगह उसमें द्विगुणित चक्र में २४ जोड़कर ३३ से भाग देकर लब्ध तुल्य अधिक मास ...
//    पुनः इसे ३० से गुणा कर उसमें गत तिथि ... शेष वे चक्र का षडंश जोड़ने से ... एक जगह ६४ से भाग देकर
//    लब्ध तुल्य क्षय दिन को दूसरी जगह रखे हुए अंक में से घटाने से वह अहर्गण हो जाता है।"
// पन्ना 12 का उदाहरण इस पाठ से मिलता है, इसलिए अंक वहीं से लिए गए हैं (नीचे टेस्ट देखें)।
import { assertInteger } from './validate.mjs';

export const EPOCH_SHAKA = 1442;      // पृ.12, 343
export const CHAKRA_DIVISOR = 11;     // पृ.12 ("एकादशभिर्भक्ते"), 343
export const ADHIMASA_DIVISOR = 33;   // पृ.12 ("अमरैर्भक्तं" = 33), 343
export const ADHIMASA_CONST = 10;     // पृ.12 ("दशयुतं ६६")
export const KSHAYA_DIVISOR = 64;     // पृ.12 ("चतुःषष्टि ६४ भक्तं फलं क्षयाः")
// पृ.14 का नियम: "चक्र संख्या × ५ को उक्त सावन अहर्गण में जोड़कर उसमें ७ का भाग देने से १,२,३,४,५,६,७ या ०
// शेष से सोमवारादिक गतवार समझना चाहिए।"
//
// ⚠ पर सारणी का क्रम पन्ने से एक दिन हटा हुआ है। जाँच (शेष → वास्तविक वार):
//   शक १९०१, चक्र ४१, अहर्गण ३३२८ → शेष ५ ; १ मार्च १९७९ वास्तव में **गुरुवार** था
//   शक १९४८, चक्र ४६, अहर्गण ३३८  → शेष १
// ⭐ Director-correction (2026-12-12): (शक १९४८, गत मास ८, गत तिथि ६) → ३३८ की सही Gregorian तिथि
//    **१५-१२-२०२६** है — पहले यहाँ १५ नवम्बर २०२६ (रविवार) लिखा था, वह गलती थी और हटा दी गई है।
//    इसलिए नीचे की VARA_ORDER (शेष १ = रवि …) अब केवल १९७९ के उदाहरण + code-परिपाटी पर टिकती है;
//    वार STATUS PARTIAL ही है (नीचे देखें) — इसे calendar-वार का प्रमाण न मानें।
// (पृ.15 की हिन्दी टीका शेष ५ को "शुक्रवार" कहती है — वह छपाई/गणना की भूल है, क्योंकि वह तिथि गुरुवार थी।)
export const VARA_ORDER = ['शनि', 'रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र']; // शेष 0…6
export const CHAKRA_VARA_MULTIPLIER = 5;

/** चक्र व शेष: शक − १४४२, फिर ११ से भाग — पृ.12, 343 */
export function chakraShesha(shaka) {
  assertInteger('shaka', shaka, { min: EPOCH_SHAKA });
  const s = shaka - EPOCH_SHAKA;
  return { sheshaVarsha: s, chakra: Math.floor(s / CHAKRA_DIVISOR), shesha: s % CHAKRA_DIVISOR };
}

/** अधिमास (नियम से): (मास + २×चक्र + १०) ÷ ३३ का भागफल — पृ.12 */
export function adhimasaRaw(masa, chakra) {
  return Math.floor((masa + 2 * chakra + ADHIMASA_CONST) / ADHIMASA_DIVISOR);
}

/**
 * अहर्गण।
 * @param {object} o
 * @param {number} o.shaka        इष्ट शक वर्ष (जैसे 1555)
 * @param {number} o.gataMasa     चैत्रादि गत चान्द्र मास (0 आधारित; चैत्र में 0)
 * @param {number} o.gataTithi    गत तिथि (शुक्ल प्रतिपदा पर 0)
 * @param {number} [o.nireka=0]   अधिमास में से घटाने की संख्या — पृ.12 का अपवाद
 *                                ("वैशाखात् प्रागेवाधिको मासो लभ्यते स न ग्राह्यः ... निरेक एव ग्राह्यः")
 * @param {number} [o.saika=0]    वार ठीक करने के लिए अहर्गण में जोड़ी/घटाई जाने वाली संख्या — पृ.12
 *                                ("अभीष्टवारार्थं सैकः कृतः" = +1), पृ.13 ("अभीष्टवारार्थं निरेकः कृतः" = −1)
 */
export function ahargana({ shaka, gataMasa = 0, gataTithi = 0, nireka = 0, adhika = 0, saika = 0 }) {
  // debug 2026-12: पहले कोई validation नहीं था — NaN/भिन्नांश शक, gataTithi 30, gataMasa 12
  // चुपचाप अगले मास/वर्ष में alias हो जाते थे। अब स्पष्ट त्रुटि।
  assertInteger('shaka', shaka, { min: EPOCH_SHAKA });
  assertInteger('gataMasa', gataMasa, { min: 0, max: 11 });
  assertInteger('gataTithi', gataTithi, { min: 0, max: 29 });
  assertInteger('nireka', nireka, { min: 0 });
  assertInteger('adhika', adhika, { min: 0 });
  assertInteger('saika', saika);
  const { chakra, shesha } = chakraShesha(shaka);
  const masa = 12 * shesha + gataMasa;                 // पृ.12 "रविहतम् ३६ ... गतमासयुक्तम्"
  const adhimasaNiyam = adhimasaRaw(masa, chakra);
  const adhimasa = adhimasaNiyam - nireka + adhika;   // अपवाद: पृ.12 (निरेक) व पृ.13 (अधिक)
  if (adhimasa < 0) throw new Error(`अधिमास ऋणात्मक आ रहा है (nireka=${nireka} > नियम=${adhimasaNiyam})`);
  const totalMasa = masa + adhimasa;                   // पृ.12 "अनेन युतं दृष्टं ३७"
  const tithiBase = totalMasa * 30 + gataTithi;        // पृ.12 "त्रिंशद्गुणितं १११० ... गततिथियुतम्"
  const chakraShadamsa = Math.floor(chakra / 6);       // पृ.12 "चक्रस्य षडंशेन १ युतम्"
  const tithi = tithiBase + chakraShadamsa;
  const kshaya = Math.floor(tithi / KSHAYA_DIVISOR);   // पृ.12 "६४ भक्तं फलं क्षयाः १७"
  return {
    chakra, shesha, masa, adhimasaNiyam, adhimasa, totalMasa,
    tithi, kshaya, ahargana: tithi - kshaya + saika,
    aharganaShuddha: tithi - kshaya,
  };
}

/**
 * वार: (५×चक्र + अहर्गण) ÷ ७ का शेष — पृ.14 का नियम।
 * सारणी का क्रम १-३-१९७९ के उदाहरण से तय: शेष ५ → गुरुवार। (पहले यहाँ १५-११-२०२६/रविवार भी
 * सत्यापित बताया था — वह तिथि-लेबल Director-correction से १५-१२-२०२६ हो गया, इसलिए वह दावा हटा दिया;
 * vara PARTIAL ही है, देखें नीचे STATUS-टिप्पणी।)
 */
export function vara(chakra, aharganaValue) {
  assertInteger('chakra', chakra, { min: 0 });
  assertInteger('aharganaValue', aharganaValue, { min: 0 });
  const r = (((CHAKRA_VARA_MULTIPLIER * chakra + aharganaValue) % 7) + 7) % 7;
  return { remainder: r, vara: VARA_ORDER[r] };
}

/**
 * स्थिति: PARTIAL
 *
 * अधिमास-अपवाद के दोनों पक्ष पुस्तक में मिलते हैं, पर सामान्य शर्त नहीं मिली:
 *  - निरेक (एक कम): शक 1555 — "अत्र वैशाखात् प्रागेवाधिको मासो लभ्यते स न ग्राह्यः ... निरेक एव
 *    ग्राह्यः" (पृ.12)। अधिक मास वैशाख से पहले पड़ रहा हो तो एक घटाओ।
 *  - अधिक (एक ज़्यादा): शक 1530 — "अत्राधिमासोऽधिको न लभ्यते तथापि ग्राह्यः ... अधिमासौ २" (पृ.13)।
 *    नियम से न मिले पर वर्ष में अधिक मास हो तो एक बढ़ाओ।
 * दोनों को कॉलर `nireka` / `adhika` से देता है; स्वतः निर्णय की शर्त पन्ने से निकालनी बाकी है।
 *
 * वार (vara) भी PARTIAL: शक 1555 का उदाहरण मिलता है, 1530 और 1574 नहीं (देखें tests में todo)।
 */
export const STATUS = 'PARTIAL';
