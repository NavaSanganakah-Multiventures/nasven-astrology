// खेमराज 1925 मुद्रित पृ.21–24 (PDF 37–40), श्लोक 19–22।
// स्थानीय पलभा मापी हुई और तात्कालिक सायन सूर्य source input हैं।
import {assertNonNegative,normalizeDegrees} from '../core/validate.mjs';
import {degreesToDms} from '../core/units.mjs';
import {charaFromSayana} from '../core/akshansha.mjs';

/** पृ.24, श्लोक 22: उत्तर भारतीय स्थान के लिए पलभा×5 − पलभा²/10 अक्षांश।
 * यह ग्रंथ की सन्निकट विधि है, आधुनिक त्रिकोणमिति नहीं। 25 से अधिक पलभा
 * पर सूत्र घटने लगता है; असमर्थित विस्तार से बचने हेतु उस भाग को अस्वीकार करें।
 */
export function akshamshaFromPalabhaKhemraj(measuredPalabha) {
  assertNonNegative('मापी हुई पलभा',measuredPalabha);
  if(measuredPalabha>25) throw new Error('पलभा 25 से अधिक: सूत्र का एकदिश गणितीय परिसर बाहर है');
  const fivefoldDeg=5*measuredPalabha;
  const tenthSquareDeg=measuredPalabha**2/10;
  const degrees=fivefoldDeg-tenthSquareDeg;
  return {measuredPalabha,fivefoldDeg,tenthSquareDeg,degrees,dms:degreesToDms(degrees)};
}

/** पृ.24: सायन रवि मेषादि छह में उत्तरगोल, तुलादि छह में दक्षिणगोल।
 * मकरादि छह उत्तरायण, कर्कादि छह दक्षिणायन। पूर्ण चर पल को 15 घटी में
 * जोड़/घटा कर दिनार्ध; 30 घटी से घटाकर रात्र्यर्ध। काशी की उत्तरस्थ परिपाटी। */
export function dayNightKhemraj({sunSayanaDeg,measuredPalabha}={}) {
  const sun=normalizeDegrees(sunSayanaDeg);
  assertNonNegative('मापी हुई पलभा',measuredPalabha);
  const northern=sun<180;
  const chara=charaFromSayana(sun,measuredPalabha);
  if(chara.wholePala>=900) throw new Error('चर 900 पल से कम होना चाहिए');
  const dayHalfPala=900+(northern?chara.wholePala:-chara.wholePala);
  const nightHalfPala=1800-dayHalfPala;
  return {sunSayanaDeg:sun,sunHemisphere:northern?'uttara':'dakshina',ayana:sun>=270||sun<90?'uttarayana':'dakshinayana',charaPala:chara.wholePala,dayHalfPala,nightHalfPala,dayPala:2*dayHalfPala,nightPala:2*nightHalfPala,totalPala:3600};
}

/** Source diagrams require integer pratiangula. Remove only binary floating
 * representation noise in parsed decimal inputs; never round a genuine
 * sub-pratiangula measurement (e.g. 4.101). */
export function wholePalabhaPratiAngula(measuredPalabha) {
  assertNonNegative('measuredPalabha',measuredPalabha);
  const scaled=measuredPalabha*60, whole=Math.round(scaled);
  const tolerance=4*Number.EPSILON*Math.max(1,Math.abs(scaled));
  if(!Number.isSafeInteger(whole)||Math.abs(scaled-whole)>tolerance)
    throw new Error('Measured palabha must correspond to whole pratiangula for this source diagram');
  return whole;
}
