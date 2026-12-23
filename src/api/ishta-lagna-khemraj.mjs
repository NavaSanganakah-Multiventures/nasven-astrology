// Khemraj 1925 printed pp57–61 and p83 shloka 1, explicit source sunrise input.
import {assertFinite,assertNonNegative,normalizeDegrees} from '../core/validate.mjs';
import {degreesToDms} from '../core/units.mjs';
import {ayanamshaFromShaka} from '../core/ayanamsha.mjs';
import {charaFromSayana} from '../core/akshansha.mjs';
import {DAILY_GATI_VIKALA} from '../madhyamadhikara/daily-gati.mjs';
import {sphutaRaviKhemraj} from '../sphutadhikara/manda-khemraj.mjs';
import {chalanaKhemraj} from '../chandragrahana/parva-khemraj.mjs';
import {dayNightKhemraj,akshamshaFromPalabhaKhemraj} from './local-time-khemraj.mjs';
import {lagnaSadhanaKhemraj} from '../triprashna/lagna-khemraj.mjs';
import {lagnaFromIshtaKala} from '../triprashna/lagna.mjs';

const INPUTS=new Set(['sunMeanDeg','shaka','measuredPalabha','ishtaPala']);
const floorVikala=deg=>Math.floor(normalizeDegrees(deg)*3600+1e-8)/3600;

/**
 * Printed p57–61: move the mean Sun using printed mean daily speed,
 * recompute manda and chara, and calculate lagna. Night: add six signs to
 * instantaneous Sun, subtract instantaneous source day length from elapsed pala.
 * Caller must establish the source sunrise mean and local elapsed time.
 * Does not determine civil sunrise, Gregorian date or a complete birth chart.
 */
export function ishtaLagnaKhemraj(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
  for(const key of Object.keys(input))if(!INPUTS.has(key))throw new Error(`Unsupported input: ${key}`);
  const {sunMeanDeg,shaka,measuredPalabha,ishtaPala}=input;
  assertFinite('sunMeanDeg',sunMeanDeg);
  assertNonNegative('ishtaPala',ishtaPala);
  if(ishtaPala>=3600)throw new Error('ishtaPala must be below 3600');
  const latitude=akshamshaFromPalabhaKhemraj(measuredPalabha);
  const ayanamsha=ayanamshaFromShaka(shaka);
  const moved=chalanaKhemraj({grahaDeg:sunMeanDeg,signedSpeedVikala:DAILY_GATI_VIKALA.surya,signedPala:ishtaPala});
  const manda=sphutaRaviKhemraj(moved.deg);
  const sunSayanaBeforeChara=normalizeDegrees(manda.totalDeg+ayanamsha.degrees);
  const chara=charaFromSayana(sunSayanaBeforeChara,measuredPalabha);
  const sunDeg=normalizeDegrees(manda.totalDeg+chara.suryaCorrectionDeg);
  const dayNight=dayNightKhemraj({sunSayanaDeg:sunSayanaBeforeChara,measuredPalabha});
  const night=ishtaPala>=dayNight.dayPala;
  const anchorSunDeg=normalizeDegrees(sunDeg+(night?180:0));
  const elapsedPala=night?ishtaPala-dayNight.dayPala:ishtaPala;
  const continuous=lagnaSadhanaKhemraj({sunNirayana:anchorSunDeg,shaka,measuredPalabha,ishtaPala:elapsedPala});
  // p61 takes full bhogya pala (59), subtracts middle whole udayas,
  // then takes full vikala of the last rising sign. Retain the continuous
  // result separately. No whole-pala subtraction when still in anchor sign.
  let bookNight=null;
  if(night&&elapsedPala>continuous.bhogyaPala){
    const wholeBhogyaPala=Math.floor(continuous.bhogyaPala);
    const lagnaSayana=floorVikala(lagnaFromIshtaKala({...continuous,bhogyaPala:wholeBhogyaPala}));
    const lagnaNirayana=normalizeDegrees(lagnaSayana-ayanamsha.degrees);
    bookNight={wholeBhogyaPala,lagnaSayana,lagnaNirayana,nirayanaDms:degreesToDms(lagnaNirayana),rounding:'p61 whole bhogya pala and whole final vikala'};
  }
  return {source:'grahalaghava-khemraj-1925',scope:'source sunrise mean and elapsed pala, not Gregorian birth instant',
    shaka,measuredPalabha,ishtaPala,latitude,ayanamsha,
    sun:{sunMeanDeg:normalizeDegrees(sunMeanDeg),moved,meanDms:degreesToDms(moved.deg),manda,chara,deg:sunDeg,dms:degreesToDms(sunDeg)},
    dayNight,night,anchorSunDeg,elapsedPala,lagna:continuous,bookNight};
}
