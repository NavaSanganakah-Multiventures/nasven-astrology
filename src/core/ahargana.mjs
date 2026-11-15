// अहर्गण — ग्रहलाघव, अधिकार 1 (मध्यमाधिकार) + अधिकार 15 (उपसंहार)
// नियम का स्रोत: मुद्रित पन्ना 12 (शक 1555 व 1574 व 1530 के उदाहरण) तथा मुद्रित पन्ना 343 (विधि का पाठ)
//
// पन्ना 343 का पाठ (हिन्दी, केदारदत्त):
//   "१४४२ में शक वर्ष कम कर शेष में १० का भाग देने से लब्ध तुल्य चक्र होता है। शेष को १२ से गुणित कर
//    चैत्रादि चान्द्रमास ... एक जगह उसमें द्विगुणित चक्र में २४ जोड़कर ३३ से भाग देकर लब्ध तुल्य अधिक मास ...
//    पुनः इसे ३० से गुणा कर उसमें गत तिथि ... शेष वे चक्र का षडंश जोड़ने से ... एक जगह ६४ से भाग देकर
//    लब्ध तुल्य क्षय दिन को दूसरी जगह रखे हुए अंक में से घटाने से वह अहर्गण हो जाता है।"
// पन्ना 12 का उदाहरण इस पाठ से मिलता है, इसलिए अंक वहीं से लिए गए हैं (नीचे टेस्ट देखें)।

export const EPOCH_SHAKA = 1442;      // पृ.12, 343
export const CHAKRA_DIVISOR = 11;     // पृ.12 ("एकादशभिर्भक्ते"), 343
export const ADHIMASA_DIVISOR = 33;   // पृ.12 ("अमरैर्भक्तं" = 33), 343
export const ADHIMASA_CONST = 10;     // पृ.12 ("दशयुतं ६६")
export const KSHAYA_DIVISOR = 64;     // पृ.12 ("चतुःषष्टि ६४ भक्तं फलं क्षयाः")
// पृ.14 का स्पष्ट नियम (पृ.15 के पूरे उदाहरण से पुष्ट):
//   "चक्र संख्या × ५ को उक्त सावन अहर्गण में जोड़कर उसमें ७ का भाग देने से १,२,३,४,५,६,७ या ० शेष से
//    सोमवारादिक गतवार समझना चाहिए।" → शेष १ = सोमवार, २ = मंगल … ५ = शुक्र, ० = रविवार
export const VARA_ORDER = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि']; // शेष 0…6
export const CHAKRA_VARA_MULTIPLIER = 5;

/** चक्र व शेष: शक − १४४२, फिर ११ से भाग — पृ.12, 343 */
export function chakraShesha(shaka) {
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
  const { chakra, shesha } = chakraShesha(shaka);
  const masa = 12 * shesha + gataMasa;                 // पृ.12 "रविहतम् ३६ ... गतमासयुक्तम्"
  const adhimasaNiyam = adhimasaRaw(masa, chakra);
  const adhimasa = adhimasaNiyam - nireka + adhika;   // अपवाद: पृ.12 (निरेक) व पृ.13 (अधिक)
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
 * वार: (५×चक्र + अहर्गण) ÷ ७ का शेष — पृ.14 का नियम, पृ.15 के उदाहरण से पुष्ट
 * (शक १९०१, अहर्गण ३३२८, चक्र ४१ → ३५३३ ÷ ७ = शेष ५ → शुक्रवार ✓)
 */
export function vara(chakra, aharganaValue) {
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
