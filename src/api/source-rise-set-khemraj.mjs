// Khemraj 1925 pp23–24,156–159: compose existing source day/night calculations.
// Clock labels are arithmetic using caller-supplied local noon, never inferred.
import {sourceNightlyMoonKhemraj,sourceCountNightlyMoonKhemraj} from './source-nightly-moon-khemraj.mjs';
import {solarRiseSetKhemraj} from './rise-set-khemraj.mjs';
import {sourceClockFromSerialPala} from './source-clock-khemraj.mjs';

/** Source lunar day + explicit local noon in pala since civil midnight. */
export function sourceRiseSetKhemraj(input){return compose(input,sourceNightlyMoonKhemraj);}
/** Explicit source count + explicit local noon; no lunar date reconstruction. */
export function sourceCountRiseSetKhemraj(input){return compose(input,sourceCountNightlyMoonKhemraj);}
function compose(input,nightlyMoon){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 for(const k of Object.keys(input))if(k!=='sourceInput'&&k!=='localNoonPala')throw new Error('Unsupported input: '+k);
 const {sourceInput,localNoonPala}=input;
 const lunar=nightlyMoon({sourceInput});
 const solar=solarRiseSetKhemraj({localNoonPala,dayLengthPala:lunar.elapsedDayPala});
 const event=lunar.classification?.event;
 function slot(kind){
  if(event!==kind)return {event:kind,offsetPala:null,withinNight:false,clock:null,reason:event?'not the source-classified nighttime candidate':lunar.reason};
  return {event:kind,offsetPala:lunar.candidate?.offsetPala??null,withinNight:lunar.withinNight,
   clock:lunar.withinNight?sourceClockFromSerialPala(solar.sunsetPala+lunar.candidate.offsetPala):null,reason:lunar.reason};
 }
 return {source:lunar.source,scope:'source-derived Sun and classified nighttime Moon; caller-supplied clock anchor; no daytime or observed event claim',
  localNoonPala,solar,moonrise:slot('rise'),moonset:slot('set'),lunar};
}
