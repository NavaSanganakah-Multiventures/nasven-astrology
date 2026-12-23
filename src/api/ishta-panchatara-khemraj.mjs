// Original Khemraj 1925 printed pp80–81 (PDF96–97), p83 (PDF99) shloka 1,
// and pp17–18, 32–52. Mean positions/inner centres advance before corrections.
import {assertNonNegative,normalizeDegrees} from '../core/validate.mjs';
import {degreesToDms} from '../core/units.mjs';
import {DAILY_GATI_VIKALA} from '../madhyamadhikara/daily-gati.mjs';
import {chalanaKhemraj} from '../chandragrahana/parva-khemraj.mjs';
import {panchataraKhemraj} from './panchatara-khemraj.mjs';
import {dwitiyaShighraPhala,sphutaTaraFromMeanCenter} from '../panchatara/shighra.mjs';
import {lastShighraPositionKhemraj,taraGatiKhemraj} from '../panchatara/gati-khemraj.mjs';
import {taraVakraKhemraj} from '../panchatara/events-khemraj.mjs';

function move(planet,deg,ishtaPala){
  const speedVikala=DAILY_GATI_VIKALA[planet];
  const moved=chalanaKhemraj({grahaDeg:deg,signedSpeedVikala:speedVikala,signedPala:ishtaPala});
  return {...moved,dms:degreesToDms(moved.deg),speedVikala};
}

/**
 * Advance source mean Sun and all five Tara mean positions/inner centres,
 * then rerun the source shighra/manda and special-position/speed rules.
 * Direct full-time example for Mars at printed pp80–81; the other four
 * use the source general chalana rule and their own printed mean speeds.
 * Same source reference and elapsed pala; no civil time or location conversion.
 */
export function ishtaPanchataraKhemraj(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
  const {ishtaPala,...counts}=input;
  assertNonNegative('ishtaPala',ishtaPala);
  if(ishtaPala>=3600)throw new Error('ishtaPala must be below 3600');
  const sourceDay=panchataraKhemraj(counts);
  const sunMean=move('surya',sourceDay.sunMean.deg,ishtaPala);
  const planets={};
  for(const [planet,p] of Object.entries(sourceDay.planets)){
    const mean=move(planet,p.mean.deg,ishtaPala);
    const inner=p.meanKind==='shighra-centre';
    const chain=inner
      ?sphutaTaraFromMeanCenter(planet,{madhyamaRavi:sunMean.deg,madhyamaKendra:mean.deg})
      :dwitiyaShighraPhala(planet,{madhyamaRavi:sunMean.deg,madhyamaGraha:mean.deg});
    const lastCorrectionDeg=lastShighraPositionKhemraj(planet,chain.kendra2);
    const deg=normalizeDegrees(chain.sphuta+lastCorrectionDeg);
    const speed=taraGatiKhemraj(planet,{
      meanVikala:DAILY_GATI_VIKALA[inner?'surya':planet],
      mandaKendraDeg:chain.mandaKendra,shighraKendraDeg:chain.kendra2
    });
    planets[planet]={meanKind:p.meanKind,mean,chain,lastCorrectionDeg,deg,dms:degreesToDms(deg),speed,
      vakraFromCenter:taraVakraKhemraj(planet,chain.kendra2)};
  }
  return {source:'grahalaghava-khemraj-1925',scope:'source mean movement and renewed corrections; not Gregorian civil instant',
    ishtaPala,ahargana:sourceDay.ahargana,chakra:sourceDay.chakra,sourceDay,sunMean,planets};
}
