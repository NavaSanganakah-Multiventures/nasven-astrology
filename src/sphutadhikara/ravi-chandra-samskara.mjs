// खेमराज 1925, मुद्रित पृ.24–28: त्रिफल चन्द्र और रवि-चन्द्र स्पष्ट गति।
// दशमलव input को विकला में बदलकर प्रत्येक छपी भाग-विधि में पूर्ण विकला रखी जाती है।
import { assertFinite, normalizeDegrees } from '../core/validate.mjs';
import { degreesToDms } from '../core/units.mjs';
import { DAILY_GATI_VIKALA } from '../madhyamadhikara/daily-gati.mjs';

const whole = n => Math.floor(n + 1e-9);
const truncSigned = n => Math.sign(n) * whole(Math.abs(n));

/**
 * पृ.25: तीन फल, पहले देशान्तर (योजन/6 कला; पश्चिम धन),
 * दूसरा चर (2/9 कला), तीसरा रवि मन्दफल/27 (अंश)।
 * signedCharPala: उत्तरगोल ऋण, दक्षिणगोल धन, छपा उदाहरण -93;39।
 * signedSolarMandaDeg: धन/ऋण सहित मन्दफल, सौर मन्दस्पष्ट और मध्यम का अन्तर।
 */
export function triphalaChandra({ madhyamaChandraDeg, signedYojana, signedCharPala, signedSolarMandaDeg }) {
  for (const [name, v] of Object.entries({madhyamaChandraDeg,signedYojana,signedCharPala,signedSolarMandaDeg})) {
    assertFinite(name, v);
  }
  const deshVikala = truncSigned(signedYojana * 10);
  const charVikala = truncSigned(signedCharPala * 2 / 9 * 60);
  const mandaVikala = truncSigned(signedSolarMandaDeg * 3600 / 27);
  const totalVikala = deshVikala + charVikala + mandaVikala;
  const deg = normalizeDegrees(madhyamaChandraDeg + totalVikala / 3600);
  return { deshVikala, charVikala, mandaVikala, totalVikala, deg, dms: degreesToDms(deg) };
}

// केन्द्र यहां मूल ग्रन्थ की दिशा (उच्च − ग्रह) में है।
function kotiAndSign(kendraDeg) {
  const k = normalizeDegrees(kendraDeg);
  const bhuja = k <= 90 ? k : k <= 180 ? 180-k : k <= 270 ? k-180 : 360-k;
  return { koti: 90-bhuja, sign: k >= 90 && k < 270 ? 1 : -1 };
}

export function raviSphutaGatiKhemraj(kendraDeg) {
  const { koti, sign } = kotiAndSign(kendraDeg);
  const q = whole(koti / 20 * 3600) / 3600;
  const product = whole((11-q)*q*3600)/3600;
  const magnitudeVikala = whole(product/13*60);
  const speedVikala = DAILY_GATI_VIKALA.surya + sign*magnitudeVikala;
  return { koti, sign, magnitudeVikala, speedVikala, speedDeg: speedVikala / 3600 };
}

/**
 * पृ.27 हिन्दी में एक स्थान 'तीस' छपा है, पर श्लोक/पृ.28 का
 * प्रत्यक्ष गणित 20 से भाग करता है। इसलिये 20 ही प्रत्यक्ष उदाहरण से लिया।
 * q को कला में पूर्ण विकला तक लें; P = (11-q)*q; 2P + (2P)/6।
 */
export function chandraSphutaGatiKhemraj(kendraDeg) {
  const { koti, sign } = kotiAndSign(kendraDeg);
  const q = whole(koti/20*60)/60;
  const p = whole((11-q)*q*60);
  const doubled = p*2;
  const magnitudeVikala = doubled + whole(doubled/6);
  const speedVikala = DAILY_GATI_VIKALA.chandra + sign*magnitudeVikala;
  return { koti, sign, magnitudeVikala, speedVikala, speedDeg: speedVikala / 3600 };
}
