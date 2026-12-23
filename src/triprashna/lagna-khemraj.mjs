// ग्रहलाघव, खेमराज 1925, मुद्रित पृ.21–23, 55–60 (PDF 37–39, 71–76)।
// तात्कालिक स्पष्ट निरयण रवि व स्थानीय उदय से इष्टकाल caller से लें।
// जन्मतिथि → स्थानीय सूर्योदय/तात्कालिक रवि की अभी अप्रमाणित कड़ी यहाँ नहीं मिलाते।
import {assertFinite,assertNonNegative,normalizeDegrees} from '../core/validate.mjs';
import {degreesToDms} from '../core/units.mjs';
import {charaKhanda} from '../core/akshansha.mjs';
import {ayanamshaFromShaka} from '../core/ayanamsha.mjs';
import {udayaFromCharaKhandas} from './udaya.mjs';
import {sunBhogyaKala,lagnaFromIshtaKala,ishtaKalaFromLagna} from './lagna.mjs';

function inputs({sunNirayana,shaka,measuredPalabha}={}) {
  assertFinite('तात्कालिक स्पष्ट निरयण रवि',sunNirayana);
  assertNonNegative('मापी हुई पलभा',measuredPalabha);
  const ayanamsha=ayanamshaFromShaka(shaka).degrees;
  const rawKhandas=charaKhanda(measuredPalabha).map(k=>k.angula+k.vikala/60);
  const charaKhandas=rawKhandas.map(Math.floor);
  const udaya=udayaFromCharaKhandas(charaKhandas);
  const sunSayana=normalizeDegrees(sunNirayana+ayanamsha);
  const bhogyaPala=sunBhogyaKala({sunNirayana,ayanamsha,udaya});
  return {ayanamsha,rawCharaKhandas:rawKhandas,charaKhandas,udaya,sunSayana,bhogyaPala};
}

/** पृ.56–59, श्लोक 2–4: स्थानीय इष्टकाल (कुल पल) से सायन व निरयण लग्न।
 * उत्तरी अक्षांश/विषुवत्-रेखा की ग्रंथ-प्रमाणित स्थानीय उदय परिपाटी।
 * इष्टकाल में अंशात्मक पल भी मान्य (विपल/प्रतिविपल और उलटी गणना के लिये)।
 * भोग्यकाल और अंतिम फल में दशमलव गणित रखते हैं; केवल चरखण्ड के पूर्ण पल।
 */
export function lagnaSadhanaKhemraj({sunNirayana,shaka,measuredPalabha,ishtaPala}={}) {
  assertNonNegative('इष्टकाल (पल)',ishtaPala);
  if(ishtaPala>=3600) throw new Error('इष्टकाल 0 से 3600 पल से कम होना चाहिए');
  const r=inputs({sunNirayana,shaka,measuredPalabha});
  const lagnaSayana=lagnaFromIshtaKala({...r,ishtaPala});
  const lagnaNirayana=normalizeDegrees(lagnaSayana-r.ayanamsha);
  return {...r,ishtaPala,lagnaSayana,lagnaNirayana,sayanaDms:degreesToDms(lagnaSayana),nirayanaDms:degreesToDms(lagnaNirayana)};
}

/** पृ.59–60: निरयण लग्न से इष्टकाल; अंतर 0 हो तो उदय (0 पल)। */
export function ishtaFromLagnaKhemraj({sunNirayana,shaka,measuredPalabha,lagnaNirayana}={}) {
  assertFinite('निरयण लग्न',lagnaNirayana);
  const r=inputs({sunNirayana,shaka,measuredPalabha});
  const lagnaSayana=normalizeDegrees(lagnaNirayana+r.ayanamsha);
  const ishtaPala=ishtaKalaFromLagna({...r,lagnaSayana});
  return {...r,lagnaSayana,ishtaPala};
}
