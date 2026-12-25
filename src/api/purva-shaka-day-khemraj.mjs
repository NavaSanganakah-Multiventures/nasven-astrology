// Original Khemraj pp207–209 means continued with earlier source algorithms.
// The printed pre-Shaka example independently proves only the mean Sun.
import {assertInteger,assertNonNegative,assertFinite,normalizeDegrees} from '../core/validate.mjs';
import {degreesToDms} from '../core/units.mjs';
import {purvaShakaMeansKhemraj} from './purva-shaka-means-khemraj.mjs';
import {calculateAyanamshaKhemraj} from './ayanamsha-khemraj.mjs';
import {akshamshaFromPalabhaKhemraj,dayNightKhemraj} from './local-time-khemraj.mjs';
import {charaFromSayana} from '../core/akshansha.mjs';
import {sphutaRaviKhemraj,sphutaChandraKhemraj} from '../sphutadhikara/manda-khemraj.mjs';
import {triphalaChandra,raviSphutaGatiKhemraj,chandraSphutaGatiKhemraj} from '../sphutadhikara/ravi-chandra-samskara.mjs';
import {panchangaLimbsKhemraj} from '../panchanga/limbs-khemraj.mjs';
import {DAILY_GATI_VIKALA} from '../madhyamadhikara/daily-gati.mjs';
import {dwitiyaShighraPhala,sphutaTaraFromMeanCenter} from '../panchatara/shighra.mjs';
import {lastShighraPositionKhemraj,taraGatiKhemraj} from '../panchatara/gati-khemraj.mjs';
const KEYS={mangala:'mangala',budha:'budhaKendra',guru:'guru',shukra:'shukraKendra',shani:'shani'};
function angle(deg,speedVikala,reference){return {deg,dms:degreesToDms(deg),speedVikala,speedDeg:speedVikala/3600,reference};}
/** Apply previously verified earlier-chapter procedures to backward means
 * from p209. Source input coordinates only, not independently printed true
 * pre-Shaka positions, and never a Gregorian date or common civil instant.
 */
export function purvaShakaDerivedDayKhemraj(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 const required=['shaka','gataMasa','gataTithi','measuredPalabha','signedYojana'];
 for(const k of Object.keys(input))if(!required.includes(k)&&k!=='expectedVaraIndex')throw new Error('Unsupported input: '+k);
 for(const k of required)if(!Object.hasOwn(input,k))throw new Error('Missing required input: '+k);
 const {shaka,gataMasa,gataTithi,measuredPalabha,signedYojana,expectedVaraIndex}=input;
 assertInteger('shaka',shaka,{min:444,max:1441}); // p22 ayana rule not established below 444.
 assertNonNegative('measuredPalabha',measuredPalabha);assertFinite('signedYojana',signedYojana);
 if(Math.abs(signedYojana)>Number.MAX_SAFE_INTEGER/10)throw new Error('signedYojana exceeds safe vikala arithmetic');
 const latitude=akshamshaFromPalabhaKhemraj(measuredPalabha);
 const backward=purvaShakaMeansKhemraj({shaka,gataMasa,gataTithi});
 if(Object.hasOwn(input,'expectedVaraIndex')){
  assertInteger('expectedVaraIndex',expectedVaraIndex,{min:0,max:6});
  if(expectedVaraIndex!==backward.day.varaIndex)throw new Error('Pre-Shaka source weekday mismatch; no unverified correction');
 }
 const {means,day}=backward;
 const ayanamsha=calculateAyanamshaKhemraj({shaka});
 const solarManda=sphutaRaviKhemraj(means.surya.deg);
 const sunSayanaDeg=normalizeDegrees(solarManda.totalDeg+ayanamsha.degrees);
 const chara=charaFromSayana(sunSayanaDeg,measuredPalabha);
 const dayNight=dayNightKhemraj({sunSayanaDeg,measuredPalabha});
 const sunDeg=normalizeDegrees(solarManda.totalDeg+chara.suryaCorrectionDeg);
 const lunarTriphala=triphalaChandra({madhyamaChandraDeg:means.chandra.deg,signedYojana,signedCharPala:chara.sign*chara.sourcePala,signedSolarMandaDeg:solarManda.phalaDeg});
 if(!Number.isSafeInteger(lunarTriphala.totalVikala))throw new Error('triphala exceeds safe vikala arithmetic');
 const lunarManda=sphutaChandraKhemraj(lunarTriphala.deg,means.chandraUchcha.deg);
 const solarSpeed=raviSphutaGatiKhemraj(solarManda.kendraDeg),lunarSpeed=chandraSphutaGatiKhemraj(lunarManda.kendraDeg);
 const grahas={
  surya:angle(sunDeg,solarSpeed.speedVikala,'derived source sunrise with chara'),
  chandra:angle(lunarManda.totalDeg,lunarSpeed.speedVikala,'derived source sunrise with triphala and manda')
 };
 const tara={};
 for(const [planet,key] of Object.entries(KEYS)){
  const inner=planet!==key;
  const chain=inner?sphutaTaraFromMeanCenter(planet,{madhyamaRavi:means.surya.deg,madhyamaKendra:means[key].deg}):dwitiyaShighraPhala(planet,{madhyamaRavi:means.surya.deg,madhyamaGraha:means[key].deg});
  const lastCorrectionDeg=lastShighraPositionKhemraj(planet,chain.kendra2);
  const deg=normalizeDegrees(chain.sphuta+lastCorrectionDeg);
  const speed=taraGatiKhemraj(planet,{meanVikala:DAILY_GATI_VIKALA[inner?'surya':planet],mandaKendraDeg:chain.mandaKendra,shighraKendraDeg:chain.kendra2});
  tara[planet]={mean:means[key],chain,lastCorrectionDeg,speed};
  grahas[planet]=angle(deg,speed.speedVikala,'derived earlier-chapter tara reference, no local ishta correction');
 }
 grahas.rahu=angle(means.rahu.deg,DAILY_GATI_VIKALA.rahu,'derived backward source mean Rahu');
 grahas.ketu=angle(backward.ketu.deg,DAILY_GATI_VIKALA.rahu,'opposite derived backward mean Rahu');
 const limbs=panchangaLimbsKhemraj({sunDeg,moonDeg:lunarManda.totalDeg,sunSpeedVikala:solarSpeed.speedVikala,moonSpeedVikala:lunarSpeed.speedVikala});
 return {source:'grahalaghava-khemraj-1925',provisional:true,scope:'backward source means plus earlier source rules; derived, not independently printed true pre-Shaka positions or common civil instant',
  day,weekdayChecked:Object.hasOwn(input,'expectedVaraIndex'),ayanamsha,latitude,dayNight,grahas,
  tithiConsistency:{sourceTithiOrdinal:gataTithi+1,derivedTithiOrdinal:limbs.tithi.index,same:limbs.tithi.index===gataTithi+1},
  panchanga:{...limbs,vara:day.vara,varaIndex:day.varaIndex},stages:{backward,solarManda,chara,lunarTriphala,lunarManda,solarSpeed,lunarSpeed,tara}};
}
