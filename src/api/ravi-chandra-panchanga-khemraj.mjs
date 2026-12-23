// Khemraj 1925 pp10–13, 20–31: source-input Sun, Moon and four Panchanga limbs.
// No Gregorian date conversion, latitude-derived shadow, or external ephemeris.
import {assertInteger,assertFinite,assertNonNegative,normalizeDegrees} from '../core/validate.mjs';
import {degreesToDms} from '../core/units.mjs';
import {chakraShesha} from '../core/ahargana.mjs';
import {ayanamshaFromShaka} from '../core/ayanamsha.mjs';
import {charaFromSayana} from '../core/akshansha.mjs';
import {madhyamaSuryaBudhaShukra} from '../madhyamadhikara/surya-budha-shukra.mjs';
import {madhyamaChandra} from '../madhyamadhikara/chandra.mjs';
import {madhyamaChandraUchcha} from '../madhyamadhikara/chandrochcha-rahu.mjs';
import {madhyamaFromParts} from '../madhyamadhikara/dhruva.mjs';
import {kshepakaDegrees} from '../madhyamadhikara/kshepaka.mjs';
import {sphutaRaviKhemraj,sphutaChandraKhemraj} from '../sphutadhikara/manda-khemraj.mjs';
import {triphalaChandra,raviSphutaGatiKhemraj,chandraSphutaGatiKhemraj} from '../sphutadhikara/ravi-chandra-samskara.mjs';
import {panchangaLimbsKhemraj} from '../panchanga/limbs-khemraj.mjs';
import {dayNightKhemraj,akshamshaFromPalabhaKhemraj} from './local-time-khemraj.mjs';

const INPUTS=new Set(['shaka','chakra','ahargana','measuredPalabha','signedYojana']);
const checkedInteger=(label,n,min,max)=>{
  assertInteger(label,n,{min,max});
  if(!Number.isSafeInteger(n))throw new Error(`${label} must be a safe integer`);
};

/**
 * Integrate the source-input Kashi procedure, including local chara and triphala.
 * @param {{shaka:number,chakra:number,ahargana:number,measuredPalabha:number,signedYojana:number}} input Already established post-epoch Shaka/cycle/day count, measured northern-location shadow in angula, and source longitude-distance in yojana (east negative).
 * @returns {object} Source-labelled stages, normalized nirayana Sun/Moon, classical daily speeds, local day/night and four Panchanga limbs at the source sunrise.
 * The caller must independently establish the calendar/day count and input quantities.
 * Does not compute civil clock sunrise, weekday or a birth-time horoscope.
 */
export function raviChandraPanchangaKhemraj(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
  for(const key of Object.keys(input))if(!INPUTS.has(key))throw new Error(`Unsupported input: ${key}`);
  const {shaka,chakra,ahargana,measuredPalabha,signedYojana}=input;
  checkedInteger('shaka',shaka,1442,444+360*60-1);
  checkedInteger('chakra',chakra,0);
  // Bound arithmetic, not a claim of valid dates: the Moon helper starts with 14 times the day count.
  checkedInteger('ahargana',ahargana,0,Math.floor(Number.MAX_SAFE_INTEGER/(14*3600)));
  if(chakra!==chakraShesha(shaka).chakra)throw new Error('chakra does not match source Shaka cycle');
  assertNonNegative('measuredPalabha',measuredPalabha);
  const latitude=akshamshaFromPalabhaKhemraj(measuredPalabha);
  assertFinite('signedYojana',signedYojana);
  if(Math.abs(signedYojana)>Number.MAX_SAFE_INTEGER/10)throw new Error('signedYojana exceeds safe vikala arithmetic');

  // Explicitly choose the approved printed kshepaka table, not the legacy alias.
  const mean=(born,planet)=>{
    const kshepakaDeg=kshepakaDegrees(planet,'khemraj');
    const stages=madhyamaFromParts({aharganaBornDeg:normalizeDegrees(born),planet,chakra,source:'book',kshepakaDeg});
    // The general helper labels explicit values as external; here the value comes
    // directly from our approved printed table, not from the API caller.
    return {...stages,kshepakaTable:'khemraj',kshepakaSource:'printed p9 (PDF25), shloka 8'};
  };
  const sunMean=mean(madhyamaSuryaBudhaShukra(ahargana).totalDeg,'surya');
  const moonMean=mean(madhyamaChandra(ahargana).totalDeg,'chandra');
  const moonApogee=mean(madhyamaChandraUchcha(ahargana).totalDeg,'chandraUchcha');
  const solarManda=sphutaRaviKhemraj(sunMean.reducedDeg);
  const ayanamsha=ayanamshaFromShaka(shaka);
  const sunSayanaDeg=normalizeDegrees(solarManda.totalDeg+ayanamsha.degrees);
  const chara=charaFromSayana(sunSayanaDeg,measuredPalabha);
  const dayNight=dayNightKhemraj({sunSayanaDeg,measuredPalabha});
  const sunDeg=normalizeDegrees(solarManda.totalDeg+chara.suryaCorrectionDeg);
  const lunarTriphala=triphalaChandra({
    madhyamaChandraDeg:moonMean.reducedDeg,signedYojana,
    signedCharPala:chara.sign*chara.sourcePala,
    signedSolarMandaDeg:solarManda.phalaDeg
  });
  if(!Number.isSafeInteger(lunarTriphala.totalVikala))throw new Error('triphala exceeds safe vikala arithmetic');
  const lunarManda=sphutaChandraKhemraj(lunarTriphala.deg,moonApogee.reducedDeg);
  const solarSpeed=raviSphutaGatiKhemraj(solarManda.kendraDeg);
  const lunarSpeed=chandraSphutaGatiKhemraj(lunarManda.kendraDeg);
  const panchanga=panchangaLimbsKhemraj({
    sunDeg,moonDeg:lunarManda.totalDeg,
    sunSpeedVikala:solarSpeed.speedVikala,moonSpeedVikala:lunarSpeed.speedVikala
  });
  return {
    source:'grahalaghava-khemraj-1925',reference:'source sunrise; explicit verified calendar and location inputs required',
    shaka,chakra,ahargana,measuredPalabha,signedYojana,latitude,ayanamsha,chara,dayNight,
    sun:{mean:sunMean,manda:solarManda,deg:sunDeg,dms:degreesToDms(sunDeg),speed:solarSpeed},
    moon:{mean:moonMean,apogee:moonApogee,triphala:lunarTriphala,manda:lunarManda,deg:lunarManda.totalDeg,dms:lunarManda.dms,speed:lunarSpeed},
    panchanga
  };
}
