// 1925 Khemraj printed pp83–90, example p84: first estimate then true-speed chalana.
import {assertFinite,assertInteger} from '../core/validate.mjs';
import {degreesToDms} from '../core/units.mjs';
import {DAILY_GATI_VIKALA} from '../madhyamadhikara/daily-gati.mjs';
import {panchangaLimbsKhemraj} from '../panchanga/limbs-khemraj.mjs';
import {chalanaKhemraj,parvantaPalaKhemraj,eclipseSharaKhemraj,eclipseBimbaKhemraj,eclipseContactsKhemraj} from '../chandragrahana/parva-khemraj.mjs';

/** One printed full-moon correction step and the ensuing lunar eclipse measures.
 * Inputs are corrected Ravi/Chandra and moved mean Rahu at a known source pala.
 * Not a civil date search, visibility computation or iterative modern solver.
 */
export function lunarParvaKhemraj(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
  const allowed=['basePala','sunDeg','moonDeg','rahuDeg','sunSpeedVikala','moonSpeedVikala'];
  for(const k of Object.keys(input))if(!allowed.includes(k))throw new Error('Unsupported input: '+k);
  const {basePala,sunDeg,moonDeg,rahuDeg,sunSpeedVikala,moonSpeedVikala}=input;
  assertInteger('basePala',basePala,{min:0,max:3599});
  assertFinite('rahuDeg',rahuDeg);
  const tithi=panchangaLimbsKhemraj({sunDeg,moonDeg,sunSpeedVikala,moonSpeedVikala}).tithi;
  if(tithi.elapsed!==14&&tithi.elapsed!==15)throw new Error('Full moon or immediately following pratipada required');
  const midpoint=parvantaPalaKhemraj({basePala,elapsedTithis:tithi.elapsed,
    bhuktaPala:tithi.bhukta.totalPala,bhogyaPala:tithi.bhogya.totalPala});
  const correctionPala=midpoint.totalPala-basePala;
  const move=(deg,speed)=>{
    const r=chalanaKhemraj({grahaDeg:deg,signedSpeedVikala:speed,signedPala:correctionPala});
    return {...r,dms:degreesToDms(r.deg)};
  };
  const sun=move(sunDeg,sunSpeedVikala),moon=move(moonDeg,moonSpeedVikala),rahu=move(rahuDeg,DAILY_GATI_VIKALA.rahu);
  const shara=eclipseSharaKhemraj({sunDeg:sun.deg,nodeDeg:rahu.deg});
  const bimba=eclipseBimbaKhemraj({sunSpeedVikala,moonSpeedVikala});
  // Contact helper accepts nonnegative source midpoint. Don't silently wrap days.
  const contacts=midpoint.totalPala<0||midpoint.totalPala>=3600?null:
    eclipseContactsKhemraj({...bimba,sharaPratiAngula:shara.sharaPratiAngula,vyangya:shara.vyangya,midPala:midpoint.totalPala});
  return {source:'grahalaghava-khemraj-1925',scope:'one printed lunar parva correction; not civil date or visibility',
    basePala,tithi,correctionPala,midpoint,sun,moon,rahu,shara,bimba,contacts,
    contactStatus:contacts===null?'midpoint-outside-source-day':contacts.exists?'source-eclipse':'no-source-eclipse'};
}
