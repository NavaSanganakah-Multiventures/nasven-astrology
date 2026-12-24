// Original Khemraj 1925 printed pp83–84 (PDF99–100), shloka 1 and example.
import {assertNonNegative,normalizeDegrees} from '../core/validate.mjs';
import {degreesToDms} from '../core/units.mjs';
import {DAILY_GATI_VIKALA} from '../madhyamadhikara/daily-gati.mjs';
import {chalanaKhemraj} from '../chandragrahana/parva-khemraj.mjs';
import {sphutaRaviKhemraj,sphutaChandraKhemraj} from '../sphutadhikara/manda-khemraj.mjs';
import {charaFromSayana} from '../core/akshansha.mjs';
import {triphalaChandra,raviSphutaGatiKhemraj,chandraSphutaGatiKhemraj} from '../sphutadhikara/ravi-chandra-samskara.mjs';
import {dayNightKhemraj} from './local-time-khemraj.mjs';
import {panchangaLimbsKhemraj} from '../panchanga/limbs-khemraj.mjs';
import {sourceDayKhemraj,sourceCountDayKhemraj} from './source-day-khemraj.mjs';

const angle=deg=>({deg,dms:degreesToDms(deg)});
const move=(planet,deg,pala)=>{
  const r=chalanaKhemraj({grahaDeg:deg,signedSpeedVikala:DAILY_GATI_VIKALA[planet],signedPala:pala});
  return {...r,dms:degreesToDms(r.deg),speedVikala:DAILY_GATI_VIKALA[planet]};
};

/**
 * Source lunar day plus elapsed local source pala, using p84 eclipse example
 * method: advance mean Sun/Moon/apogee/Rahu, then recompute manda, chara and
 * lunar triphala using whole chara pala as printed at p84.
 * Explicit source calendar, measured northern shadow and signed yojana inputs.
 * Not a Gregorian birth-clock solution or full eclipse/planetary solver.
 */
export function ishtaLuminariesKhemraj(input){
  return composeLuminaries(input,sourceDayKhemraj);
}
/** Same p84 method; caller establishes source ahargana/chakra explicitly. */
export function ishtaCountLuminariesKhemraj(input){
  return composeLuminaries(input,sourceCountDayKhemraj);
}
function composeLuminaries(input,sourceDayFn){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
  const {ishtaPala,...sourceInput}=input;
  assertNonNegative('ishtaPala',ishtaPala);
  if(ishtaPala>=3600)throw new Error('ishtaPala must be below 3600');
  const sourceDay=sourceDayFn(sourceInput);
  const {luminaries,node}=sourceDay.stages;
  const sunMean=move('surya',luminaries.sun.mean.reducedDeg,ishtaPala);
  const moonMean=move('chandra',luminaries.moon.mean.reducedDeg,ishtaPala);
  const moonApogee=move('chandraUchcha',luminaries.moon.apogee.reducedDeg,ishtaPala);
  const rahuMoved=move('rahu',node.rahu.deg,ishtaPala);

  const sunManda=sphutaRaviKhemraj(sunMean.deg);
  const sunSayanaBeforeChara=normalizeDegrees(sunManda.totalDeg+sourceDay.ayanamsha.degrees);
  const chara=charaFromSayana(sunSayanaBeforeChara,sourceInput.measuredPalabha);
  const sunDeg=normalizeDegrees(sunManda.totalDeg+chara.suryaCorrectionDeg);
  // p84 explicitly uses whole 114 pala, unlike the earlier sunrise example.
  const triphala=triphalaChandra({
    madhyamaChandraDeg:moonMean.deg,signedYojana:sourceInput.signedYojana,
    signedCharPala:chara.signedPala,signedSolarMandaDeg:sunManda.phalaDeg
  });
  if(!Number.isSafeInteger(triphala.totalVikala))throw new Error('triphala exceeds safe vikala arithmetic');
  const moonManda=sphutaChandraKhemraj(triphala.deg,moonApogee.deg);
  const sunSpeed=raviSphutaGatiKhemraj(sunManda.kendraDeg);
  const moonSpeed=chandraSphutaGatiKhemraj(moonManda.kendraDeg);
  const panchanga=panchangaLimbsKhemraj({sunDeg,moonDeg:moonManda.totalDeg,
    sunSpeedVikala:sunSpeed.speedVikala,moonSpeedVikala:moonSpeed.speedVikala});
  return {source:'grahalaghava-khemraj-1925',scope:'p84 source ishta at verified elapsed pala; not Gregorian civil instant',
    method:'mean chalana, recalculate manda and whole-pala chara/triphala',ishtaPala,sourceDay,
    sun:{...angle(sunDeg),mean:sunMean,manda:sunManda,chara,speed:sunSpeed},
    moon:{...angle(moonManda.totalDeg),mean:moonMean,apogee:moonApogee,triphala,manda:moonManda,speed:moonSpeed},
    rahu:{...angle(rahuMoved.deg),moved:rahuMoved,reference:'moved source mean Rahu'},
    ketu:{...angle(normalizeDegrees(rahuMoved.deg+180)),derived:'opposite moved mean Rahu'},
    dayNight:dayNightKhemraj({sunSayanaDeg:sunSayanaBeforeChara,measuredPalabha:sourceInput.measuredPalabha}),
    panchanga:{...panchanga,vara:sourceDay.day.vara,varaIndex:sourceDay.day.varaIndex,weekdayMatched:sourceDay.day.weekdayMatched}
  };
}
