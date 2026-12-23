// 1925 खेमराज मुद्रित पृ.46–50, श्लोक 11–14।
// गतिफल में अङ्कान्तर को कला मानकर पूर्ण विकला तक लें।
import { assertFinite, assertInteger, normalizeDegrees } from '../core/validate.mjs';
import { phalaFromAnkaTable, phalaFromTable180, SHIGHRA_ANKA } from '../madhyamadhikara/anka-table.mjs';
import { TARA_MANDA_ANKA } from '../madhyamadhikara/tara-mandoccha.mjs';

const MANDA_FACTOR = Object.freeze({mangala:1/5,budha:2/5,guru:1/30,shukra:2/5,shani:1/75});
const SHIGHRA_FACTOR = Object.freeze({mangala:1/5,budha:6/5,guru:1/3,shukra:1/4,shani:2/5});
// अन्तिम खंड 165–180: श्लोक 14 का विशेष गतिफल। [गुणनफल का भाजक, स्थिर कला]
const LAST_GATI = Object.freeze({mangala:[7,35],budha:[7,97],shukra:[3,53]});
const LAST_POSITION = Object.freeze({mangala:5,shukra:3});
function validPlanet(planet) {
  if (!Object.hasOwn(MANDA_FACTOR,planet)) throw new Error(`अज्ञात ग्रह: ${planet}`);
}
const whole = n => Math.floor(n+1e-9);
const signedVikala = n => Math.sign(n)*whole(Math.abs(n)*60) || 0;

/** पृ.49 श्लोक 13: अन्तिम शीघ्रांक-खण्ड में मंगल/शुक्र का अतिरिक्त स्पष्ट संस्कार। */
export function lastShighraPositionKhemraj(planet,kendraDeg) {
  validPlanet(planet); assertFinite('kendraDeg',kendraDeg);
  const k=normalizeDegrees(kendraDeg), folded=Math.min(k,360-k);
  if(!Object.hasOwn(LAST_POSITION,planet)||folded<165) return 0;
  const rem=folded-165;
  return (k<=180?1:-1)*Math.min(rem,15-rem)/LAST_POSITION[planet] || 0;
}

/**
 * पृ.46–50: मन्द स्पष्ट गति, द्वितीय शीघ्र गति, वक्रता।
 * meanVikala/day पृ.18 से; बुध/शुक्र में रवि की मध्यम गति (59 कला 8 विकला),
 * केन्द्र की 186/37 कला भुक्ति नहीं। mandaKendraDeg ग्रन्थ की उच्च − ग्रह दिशा।
 * shighraKendraDeg द्वितीय (दृक्) शीघ्रकेन्द्र; पहली संख्या नहीं।
 */
export function taraGatiKhemraj(planet,{ meanVikala,mandaKendraDeg,shighraKendraDeg }={}) {
  validPlanet(planet);
  assertInteger('meanVikala',meanVikala,{min:1});
  assertFinite('mandaKendraDeg',mandaKendraDeg);
  assertFinite('shighraKendraDeg',shighraKendraDeg);
  const m=normalizeDegrees(mandaKendraDeg);
  const mr=phalaFromAnkaTable(m,TARA_MANDA_ANKA[planet]);
  const mandaDifference=mr.ankaUsed[1]-mr.ankaUsed[0];
  const mandaSign=m>=90&&m<270?1:-1;
  const mandaCorrectionVikala=signedVikala(mandaSign*mandaDifference*MANDA_FACTOR[planet]);
  const mandaSpeedVikala=meanVikala+mandaCorrectionVikala;
  const s=phalaFromTable180(shighraKendraDeg,SHIGHRA_ANKA[planet]);
  const shighraDifference=s.ankaUsed[1]-s.ankaUsed[0];
  const special=s.pos>=165&&Object.hasOwn(LAST_GATI,planet);
  let shighraKala=shighraDifference*SHIGHRA_FACTOR[planet];
  // अन्तिम खंड में गिरते अङ्कों के कारण ऋण; भाग के शेष को 0..15 में रखें।
  if(special) {
    const [divisor,base]=LAST_GATI[planet];
    shighraKala=-(base+(s.pos-165)*10/divisor);
  }
  const shighraCorrectionVikala=signedVikala(shighraKala);
  const speedVikala=mandaSpeedVikala+shighraCorrectionVikala;
  return {mandaDifference,mandaCorrectionVikala,mandaSpeedVikala,shighraDifference,shighraCorrectionVikala,special,speedVikala,speedDeg:speedVikala/3600,retrograde:speedVikala<0};
}
