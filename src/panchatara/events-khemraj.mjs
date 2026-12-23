// खेमराज 1925 मुद्रित पृ.50–52, श्लोक 15–18।
import {assertFinite,normalizeDegrees} from '../core/validate.mjs';
const VAKRA = Object.freeze({mangala:163,budha:145,guru:125,shukra:167,shani:113});
const UDAYA_ASTA = Object.freeze({
  mangala:Object.freeze({eastRise:28,westSet:332}),
  budha:Object.freeze({westRise:50,westSet:155,eastRise:205,eastSet:310}),
  guru:Object.freeze({eastRise:14,westSet:346}),
  shukra:Object.freeze({westRise:24,westSet:177,eastRise:183,eastSet:336}),
  shani:Object.freeze({eastRise:17,westSet:343})
});
const DAY_FACTOR=Object.freeze({mangala:2,budha:1/3,guru:10/9,shukra:10/6,shani:1});
function planetCheck(p){if(!Object.hasOwn(VAKRA,p))throw new Error(`अज्ञात ग्रह: ${p}`);}
/** श्लोक 15–17 की निश्चित केन्द्र-सीमाएँ; वास्तविक आकाशीय visibility का दावा नहीं। */
export function taraEventCentersKhemraj(planet){
  planetCheck(planet);return {vakra:VAKRA[planet],margi:360-VAKRA[planet],...UDAYA_ASTA[planet]};
}
/** पृ.50–51: दोनों सीमा-अंशों के बीच वक्री। सीमा पर क्रम बदलता है। */
export function taraVakraKhemraj(planet,kendraDeg){
  const {vakra,margi}=taraEventCentersKhemraj(planet);
  const k=normalizeDegrees(kendraDeg);
  return k>=vakra&&k<margi;
}
/** पृ.52 श्लोक 18: एक ही चक्र में दी हुई घटना-सीमा से दिन; ऋण = अभी शेष, धन = बीते। kendraDeg पहले ही [0,360) में चाहिए; normalize करने से पिछला/अगला चक्र छिप सकता है। */
export function taraEventDayOffsetKhemraj(planet,{kendraDeg,event}={}){
  const centers=taraEventCentersKhemraj(planet);
  assertFinite('kendraDeg',kendraDeg);
  if(kendraDeg<0||kendraDeg>=360)throw new Error('kendraDeg 0–360 के भीतर रखें');
  if(!Object.hasOwn(centers,event))throw new Error(`अज्ञात घटना: ${event}`);
  return (kendraDeg-centers[event])*DAY_FACTOR[planet];
}
