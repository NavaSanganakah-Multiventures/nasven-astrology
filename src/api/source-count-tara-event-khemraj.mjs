// Khemraj 1925 pp40–46 printed second shighra centre examples;
// pp50–52 shlokas15–18 fixed event centres and approximate signed day offsets.
import {panchataraKhemraj} from './panchatara-khemraj.mjs';
import {taraEventCentersKhemraj,taraEventDayOffsetKhemraj} from '../panchatara/events-khemraj.mjs';
import {degreesToDms} from '../core/units.mjs';

/** Explicit source day/cycle -> actual second shighra centre -> p52 same-cycle event day difference.
 * Positive = days elapsed after the named threshold; negative = days remaining before it,
 * within the specified centre cycle only. No nearest-event search, wrap, civil calendar
 * or actual visibility prediction. The source's event offset is an approximation.
 */
export function sourceCountTaraEventKhemraj(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 const keys=['ahargana','chakra','planet','event'];
 for(const k of Object.keys(input))if(!keys.includes(k))throw new Error('Unsupported input: '+k);
 for(const k of keys)if(!Object.hasOwn(input,k))throw new Error('Missing required input: '+k);
 const {ahargana,chakra,planet,event}=input;
 if(typeof planet!=='string'||typeof event!=='string')throw new Error('Explicit source planet and event strings required');
 const centers=taraEventCentersKhemraj(planet);
 if(!Object.hasOwn(centers,event))throw new Error('Unknown source event: '+event);
 const graha=panchataraKhemraj({ahargana,chakra}).planets[planet];
 const secondCenterDeg=graha.chain.kendra2;
 const signedDaysFromThreshold=taraEventDayOffsetKhemraj(planet,{kendraDeg:secondCenterDeg,event});
 return {
  source:'grahalaghava-khemraj-1925',scope:'p52 same-centre-cycle approximate day offset; not nearest event, civil event date or observed event',
  ahargana,chakra,planet,event,secondCenterDeg,secondCenterDms:degreesToDms(secondCenterDeg),
  eventCenterDeg:centers[event],signedDaysFromThreshold,
  relation:signedDaysFromThreshold>0?'elapsed':signedDaysFromThreshold<0?'remaining':'at-threshold',
  vakraFromCenter:graha.vakraFromCenter,dailySpeedVikala:graha.speed.speedVikala,
  classicalSpeedRetrograde:graha.speed.retrograde
 };
}
