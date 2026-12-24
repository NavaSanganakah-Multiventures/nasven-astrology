// 1925 Khemraj p98 onward: explicit source new-moon date and estimated parva.
// No automatic Gregorian date conversion, location search or visibility.
import {assertInteger} from '../core/validate.mjs';
import {degreesToDms} from '../core/units.mjs';
import {parvantaPalaKhemraj,chalanaKhemraj} from '../chandragrahana/parva-khemraj.mjs';
import {ishtaLuminariesKhemraj,ishtaCountLuminariesKhemraj} from './ishta-luminaries-khemraj.mjs';
import {akshamshaFromPalabhaKhemraj} from './local-time-khemraj.mjs';
import {lagnaSadhanaKhemraj} from '../triprashna/lagna-khemraj.mjs';
import {solarParvaKhemraj} from './solar-parva-khemraj.mjs';

export function sourceSolarEclipseKhemraj(input){return sourceSolarEclipse(input,ishtaLuminariesKhemraj);}
/** Same pp98–104 source estimate from explicit counts, not a date search. */
export function sourceCountSolarEclipseKhemraj(input){return sourceSolarEclipse(input,ishtaCountLuminariesKhemraj);}
function sourceSolarEclipse(input,composeLuminaries){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
  const {sharaRounding,...sourceInput}=input;
  assertInteger('ishtaPala',sourceInput.ishtaPala,{min:0,max:3599});
  const initial=composeLuminaries(sourceInput);
  const tithi=initial.panchanga.tithi;
  if(tithi.elapsed!==29&&tithi.elapsed!==0)throw new Error('New moon or immediately following pratipada required');
  const amanta=parvantaPalaKhemraj({basePala:initial.ishtaPala,elapsedTithis:tithi.elapsed,
    bhogyaPala:tithi.bhogya.totalPala,bhuktaPala:tithi.bhukta.totalPala});
  // Only the printed daytime branch is integrated; a different source sunrise is not inferred.
  if(amanta.totalPala<0||amanta.totalPala>=initial.dayNight.dayPala)throw new Error('Amanta outside supported source daytime interval');
  const correctionPala=amanta.totalPala-initial.ishtaPala;
  const move=(deg,speed)=>{
    const r=chalanaKhemraj({grahaDeg:deg,signedSpeedVikala:speed,signedPala:correctionPala});
    return {...r,dms:degreesToDms(r.deg)};
  };
  const sun=move(initial.sun.deg,initial.sun.speed.speedVikala);
  const moon=move(initial.moon.deg,initial.moon.speed.speedVikala);
  const rahu=move(initial.rahu.deg,initial.rahu.moved.speedVikala);
  const lagna=lagnaSadhanaKhemraj({sunNirayana:sun.deg,shaka:sourceInput.shaka,
    measuredPalabha:sourceInput.measuredPalabha,ishtaPala:amanta.totalPala});
  const latitude=akshamshaFromPalabhaKhemraj(sourceInput.measuredPalabha);
  const v=deg=>Math.round(deg*3600);
  const angleV=deg=>((v(deg)%1296000)+1296000)%1296000;
  const parva=solarParvaKhemraj({amantaPala:amanta.totalPala,sunVikala:angleV(sun.deg),
    nodeVikala:angleV(rahu.deg),lagnaVikala:angleV(lagna.lagnaNirayana),latitudeVikala:v(latitude.degrees),
    ayanamshaVikala:angleV(initial.sourceDay.ayanamsha.degrees),sunSpeedVikala:initial.sun.speed.speedVikala,
    moonSpeedVikala:initial.moon.speed.speedVikala,sharaRounding});
  return {source:'grahalaghava-khemraj-1925',scope:'source new-moon date and known estimated parva; daytime source calculation, not civil visibility',
    day:initial.sourceDay.day,initial,amanta,correctionPala,amantaGrahas:{sun,moon,rahu},lagna,latitude,parva};
}
