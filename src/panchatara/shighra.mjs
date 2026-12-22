// पञ्चतारास्पष्टीकरणाधिकार — ग्रहलाघव (गणेश दैवज्ञ), **1925 खेमराज संस्करण**
// मुद्रित पन्ना 88–94; इस स्कैन में **PDF पन्ना = मुद्रित पन्ना + १३**
// (जाँचा: मुद्रित ८८ = PDF १०१, ९१ = १०४, ९४ = १०७)।
//
// पढ़े हुए मूल वाक्य (पन्ने के साथ):
//  • पृ.88–89 — पाँचों ताराओं की शीघ्राङ्क-सारणियाँ (श्लोक १–५)। प्रत्येक १३ अङ्क,
//    शीघ्रकेन्द्र ०°–१८०° तक १५° के चरण पर, अङ्क दसवें अंश में (मङ्गल का शीर्ष ४०० = ४०.०°)।
//  • पृ.91 (सुधाकर) — "मौमस्य महत्तमोऽङ्कश्चत्वारि शतानि ४०० … दशमकं फलं परमशीघ्रफलभागाः ४०°"।
//    परम शीघ्रफल: मङ्गल ४०°, बुध २१°१२', गुरु १०°४८', शुक्र ४६°६', शनि ५°४२'।
//  • पृ.91 श्लोक ६ — "भौमार्कीज्यविहीनमध्यमरविः स्यात् स्वाशुकेन्द्रं …" ; पृ.92 विश्वनाथ:
//    "भौमो मङ्गळः। आर्किः शनिः। इज्यो गुरुः। एभिर्विहीनो मध्यमरविः स्वस्य आशुकेन्द्रं शीघ्रकेन्द्रं भवति।
//     … तयोः (बुध-शुक्रयोः) शीघ्रकेन्द्रं (विलोमम्) स्यात्"।
//    → मङ्गल/गुरु/शनि: केन्द्र = मध्यम रवि − मध्यम ग्रह ; बुध/शुक्र: केन्द्र = मध्यम ग्रह − मध्यम रवि।
//    सरल एक नियम में: **केन्द्र = शीघ्रोच्च − मध्यम ग्रह**, जहाँ शीघ्रोच्च तीनों बाह्यों का मध्यम रवि है
//    और बुध-शुक्र का स्वयं मध्यम ग्रह।
//  • पृ.92 विश्वनाथ — अंतर्वेशन: "पञ्चदशभक्तं … गताङ्कः … तयोरन्तरं … गुणयेत् … पञ्चदशभक्त फलेन
//    गताङ्को हीनो युक्तः कार्यः … दशभक्तो भाग्ये शीघ्रफलं स्यात्। मेषादिकेन्द्रे धनं तुलादिकेन्द्रे ऋणम्"।
//  • पृ.92 — मन्दांक-सारणियाँ (७ अङ्क, ०°–९०°, १५° चरण) मङ्गल ०,२९,५७,८५,१०९,१२४,१३० आदि।
//  • पृ.94 श्लोक १० — "प्राङ्मध्यमे चलफलस्य दलं विदध्यात्। तस्माच्च मान्दमखिलं विदधीत मध्ये।
//    द्राक्केन्द्रकेऽपि च विलोममतश्च शीघ्रं। सर्वं च तत्र विदधीत भवेत् स्फुटोऽसौ॥१०॥"
//    → पहले मध्यम में आधा शीघ्रफल, फिर पूरा मन्दफल, फिर शेष आधा शीघ्रफल (दृक्केन्द्र में विलोम मन्द)।
//
// स्थिति: 3-01, 3-02, 3-03, 3-04 IMPLEMENTED (नियम, सारणी-अङ्क व पृ.96 के
// गुरु/शुक्र हल किए उदाहरण; गुरु-अंतिम अंक की १०′ पुस्तक-छपाई-भूल docs/28 में दर्ज)।
import { phalaFromTable180, SHIGHRA_ANKA } from '../madhyamadhikara/anka-table.mjs';
import { taraMandaPhala, TARA_MANDOCHCHA, TARA_MANDA_ANKA } from '../madhyamadhikara/tara-mandoccha.mjs';
import { normalizeDegrees, assertFinite } from '../core/validate.mjs';
import { degreesToDms, rashiOf } from '../core/units.mjs';

/** पाँच तारे — पुस्तक का क्रम (मङ्गल, बुध, गुरु, शुक्र, शनि) */
export const TARA_PLANETS = ['mangala', 'budha', 'guru', 'shukra', 'shani'];

/** बाह्य तारे — इनका शीघ्रोच्च मध्यम रवि है (पृ.91 श्लोक ६) */
export const BAHYA_TARA = ['mangala', 'guru', 'shani'];

/** अन्तःस्थ तारे — इनका शीघ्रोच्च स्वयं ग्रह है, इसलिए केन्द्र विलोम (पृ.92 विश्वनाथ) */
export const ANTASSTHA_TARA = ['budha', 'shukra'];

/** परम शीघ्रफल (अंशों में) — पृ.91, सुधाकर की टीका से शब्दश: */
export const PARAMA_SHIGHRA_PHALA = {
  mangala: 40,      // ४०°
  budha: 21.2,      // २१°१२'
  guru: 10.8,       // १०°४८'
  shukra: 46.1,     // ४६°६'
  shani: 5.7,       // ५°४२'
};

function assertPlanet(planet, name = 'planet') {
  if (!TARA_PLANETS.includes(planet)) {
    throw new Error(`${name} अज्ञात: ${planet} (मान्य: ${TARA_PLANETS.join(', ')})`);
  }
  // हर तारा ठीक एक वर्ग में हो — वरना नया ग्रह जोड़ने पर वह चुपचाप अन्तःस्थ मान लिया जाएगा
  const inBahya = BAHYA_TARA.includes(planet);
  const inAntasstha = ANTASSTHA_TARA.includes(planet);
  if (inBahya === inAntasstha) {
    throw new Error(`${name} ${planet} ठीक एक वर्ग (बाह्य/अन्तःस्थ) में होना चाहिए — `
      + `BAHYA_TARA व ANTASSTHA_TARA में जोड़ें`);
  }
}

/**
 * शीघ्रोच्च (3-01) — पृ.91 श्लोक ६ व पृ.92 की टीका।
 * बाह्य (मङ्गल, गुरु, शनि) का शीघ्रोच्च = **मध्यम रवि**;
 * अन्तःस्थ (बुध, शुक्र) का शीघ्रोच्च = **स्वयं मध्यम ग्रह**।
 */
export function shighrochcha(planet, opts) {
  const { madhyamaRavi, madhyamaGraha } = opts ?? {};   // null/undefined दोनों पर स्पष्ट assertFinite-त्रुटि (debug)
  assertPlanet(planet);
  assertFinite('madhyamaRavi', madhyamaRavi);
  assertFinite('madhyamaGraha', madhyamaGraha);
  const bahya = BAHYA_TARA.includes(planet);
  const uchcha = normalizeDegrees(bahya ? madhyamaRavi : madhyamaGraha);
  return { planet, uchcha, kind: bahya ? 'ravi' : 'graha',
           dms: degreesToDms(uchcha), rashi: rashiOf(uchcha) };
}

/**
 * शीघ्रकेन्द्र (3-01) — शीघ्रोच्च में से वह ग्रह घटाकर जिससे केन्द्र बनता है (०–३६० में)।
 *   बाह्य (मङ्गल, गुरु, शनि): केन्द्र = **मध्यम रवि − मध्यम ग्रह** (पृ.91 श्लोक ६)
 *   अन्तःस्थ (बुध, शुक्र): केन्द्र = **मध्यम ग्रह − मध्यम रवि** (पृ.92: "तयोः … विलोमम्")
 */
export function shighraKendra(planet, opts) {
  const { madhyamaRavi, madhyamaGraha } = opts ?? {};
  const { uchcha, kind } = shighrochcha(planet, { madhyamaRavi, madhyamaGraha });
  // बाह्यों में शीघ्रोच्च रवि है, इसलिए रवि में से ग्रह घटता है; अन्तःस्थों में उलटा।
  const minus = kind === 'ravi' ? madhyamaGraha : madhyamaRavi;
  const kendra = normalizeDegrees(uchcha - minus);
  return { planet, uchcha, kendra, dms: degreesToDms(kendra), rashi: rashiOf(kendra) };
}

/**
 * शीघ्रफल (3-02) — पृ.88–89 की सारणी, पृ.92 की अंतर्वेशन-विधि।
 * चिह्न: केन्द्र मेषादि छह राशि (०–१८०°) में **धन**, तुलादि में **ऋण**।
 */
export function shighraPhala(planet, kendraDeg) {
  assertPlanet(planet);
  assertFinite('kendraDeg', kendraDeg);
  const anka = SHIGHRA_ANKA[planet];
  if (!anka) throw new Error(`इस ग्रह की शीघ्राङ्क-सारणी नहीं जुड़ी: ${planet}`);
  const r = phalaFromTable180(kendraDeg, anka);
  const phala = r.phala * r.sign + 0;   // +0: -0 को 0 करता है
  return { planet, kendra: normalizeDegrees(kendraDeg), phala,
           phalaMagnitude: Math.abs(phala), bhuja: r.pos,
           ankaUsed: r.ankaUsed, dms: degreesToDms(Math.abs(phala)) };
}

/**
 * मन्दफल — तारा (3-03) — पृ.92 की मन्दांक-सारणियाँ (०°–९०°, १५° चरण, सात अङ्क)।
 * केन्द्र = ग्रह − मन्दोच्च ; पहली छह राशि में फल ऋण, आखिरी छह में धन (manda.mjs का वही नियम)।
 */
export function mandaPhalaTara(planet, spashtaDeg) {
  assertPlanet(planet);
  assertFinite('spashtaDeg', spashtaDeg);
  const m = taraMandaPhala(planet, spashtaDeg);
  return { planet, kendra: m.kendra, bhuja: m.bhuja, phala: m.phala + 0,
           phalaMagnitude: Math.abs(m.phala), uchcha: m.ochcha,
           anka: TARA_MANDA_ANKA[planet], dms: degreesToDms(Math.abs(m.phala)) };
}

/**
 * द्वितीय शीघ्रफल — पूरी कड़ी (3-04) — पृ.94 श्लोक १० व **हल किए उदाहरणों** (पृ.95–97) से:
 *   १) मध्यम में **आधा** शीघ्रफल (प्रथम शीघ्रकेन्द्र से शीघ्रफल ÷ २)
 *   २) उससे मन्दकेन्द्र → **पूरा** मन्दफल **मध्यम** में (आधे-शीघ्र वाली स्थिति पर नहीं —
 *      गुरु-उदाहरण पृ.96: मन्दस्पष्ट = मध्यम + मन्दफल, ४।१२।५२।४४)
 *   ३) दृक्केन्द्र = प्रथम शीघ्रकेन्द्र − मन्दफल (पृ.96: "प्रथमशीघ्रफलानयने शीघ्रकेन्द्रम् ... मन्दफलं
 *      विहीनो जातः शीघ्रकेन्द्रः") → उससे **पूरा द्वितीय शीघ्रफल** मन्दस्पष्ट पर (शुक्र के
 *      उदाहरण से विकला तक मिलता है; "शेष-आधा" शब्दार्थ यहाँ लागू नहीं होता)
 */
export function dwitiyaShighraPhala(planet, opts) {
  const { madhyamaRavi, madhyamaGraha } = opts ?? {};
  assertPlanet(planet);
  assertFinite('madhyamaRavi', madhyamaRavi);
  assertFinite('madhyamaGraha', madhyamaGraha);
  const mean = normalizeDegrees(madhyamaGraha);
  const kendra1 = shighraKendra(planet, { madhyamaRavi, madhyamaGraha: mean }).kendra;
  return taraFromBaseAndKendra(planet, mean, madhyamaRavi, kendra1);
}

/**
 * खेमराज मुद्रित पृ.36, 40–44: बुध/शुक्र का पहले से साधित मध्यम
 * केन्द्र ही प्रथम शीघ्रकेन्द्र है। संस्कार लगाने का मध्यम आधार मध्यम रवि है।
 * पुराने longitude-आधारित API से अलग, ताकि केन्द्र और देशांतर न मिलें।
 */
export function sphutaTaraFromMeanCenter(planet, { madhyamaRavi, madhyamaKendra } = {}) {
  assertPlanet(planet);
  if (!ANTASSTHA_TARA.includes(planet)) throw new Error('मध्यम केन्द्र वाला पथ केवल बुध/शुक्र के लिए है');
  assertFinite('madhyamaRavi', madhyamaRavi);
  assertFinite('madhyamaKendra', madhyamaKendra);
  return taraFromBaseAndKendra(planet, normalizeDegrees(madhyamaRavi), madhyamaRavi, normalizeDegrees(madhyamaKendra));
}

function taraFromBaseAndKendra(planet, mean, madhyamaRavi, kendra1) {
  const sh1 = shighraPhala(planet, kendra1).phala;
  const withHalf = normalizeDegrees(mean + sh1 / 2);

  const manda = mandaPhalaTara(planet, withHalf);
  const mandaSanskrta = normalizeDegrees(mean + manda.phala);

  // दृक्केन्द्र = प्रथम शीघ्रकेन्द्र − मन्दफल (पृ.96 की टीका)
  const k2 = normalizeDegrees(kendra1 - manda.phala);
  const sh2 = shighraPhala(planet, k2).phala;
  const sphuta = normalizeDegrees(mandaSanskrta + sh2);

  return {
    planet, mean, madhyamaRavi: normalizeDegrees(madhyamaRavi),
    kendra1, shighra1: sh1, withHalf,
    mandaKendra: manda.kendra, mandaPhala: manda.phala, mandaSanskrta,
    kendra2: k2, shighra2: sh2,
    sphuta, dms: degreesToDms(sphuta), rashi: rashiOf(sphuta),
  };
}

/** किसी भी तारे का स्पष्ट (3-05 … 3-07) — 3-04 की कड़ी का सीधा नाम */
export function sphutaTara(planet, opts) {
  const { madhyamaRavi, madhyamaGraha } = opts ?? {};
  return dwitiyaShighraPhala(planet, { madhyamaRavi, madhyamaGraha });
}

/** मन्दोच्च (राशियों में) — पृ.92/पृ.38 से, बाहर भेजने के लिए */
export const MANDOCHCHA = TARA_MANDOCHCHA;

export const STATUS = 'IMPLEMENTED';   // 3-01..3-04 IMPLEMENTED (पृ.96 गुरु/शुक्र उदाहरणों से)
