// Opt-in composition of the Director-approved Gregorian day-count anchor
// and original Khemraj source ishta-day. No civil-clock or location inference.
import {aharganaFromDate} from '../core/ahargana-date.mjs';
import {assertInteger,assertFinite} from '../core/validate.mjs';
import {ishtaCountDayKhemraj} from './ishta-day-khemraj.mjs';

const INPUTS=new Set(['dateISO','shaka','ishtaGhati','ishtaPal','measuredPalabha','signedYojana','experimentalCalendar']);

/** Caller establishes the source Shaka year, measured northern shadow,
 * signed yojana and already-local elapsed ghati/pala. Calendar supplies only
 * the explicit count/chakra on a UTC Gregorian calendar-day label; civil
 * sunrise and timezone are not inferred. No timestamp conversion.
 * Fractional elapsed pala is passed through; source chalana truncates the
 * moved angle to whole vikala, not sub-vikala precision.
 * The original reference conventions of each graha remain visible.
 */
export function experimentalDateIshtaDayKhemraj(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
  for(const k of Object.keys(input))if(!INPUTS.has(k))throw new Error('Unsupported input: '+k);
  const {dateISO,shaka,ishtaGhati,ishtaPal,measuredPalabha,signedYojana,experimentalCalendar}=input;
  if(experimentalCalendar!==true)throw new Error('Explicit experimentalCalendar:true required');
  if(typeof dateISO!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(dateISO))throw new Error('dateISO must be YYYY-MM-DD (UTC calendar day label)');
  const date=new Date(dateISO+'T00:00:00.000Z');
  if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==dateISO)throw new Error('Invalid UTC calendar day');
  assertInteger('shaka',shaka,{min:1442,max:Math.floor(Number.MAX_SAFE_INTEGER/100)});
  assertInteger('ishtaGhati',ishtaGhati,{min:0,max:59});
  assertFinite('ishtaPal',ishtaPal);
  if(ishtaPal<0||ishtaPal>=60)throw new Error('ishtaPal must be 0 <= pala < 60');
  const ishtaPala=60*ishtaGhati+ishtaPal;
  const calendar=aharganaFromDate(date);
  const sourceInput={shaka,ahargana:calendar.ahargana,chakra:calendar.chakra,measuredPalabha,signedYojana,ishtaPala};
  // The source composition independently validates the Shaka cycle. Do
  // not change an explicit Shaka or anchor count to bypass a disagreement.
  const sourceResult=ishtaCountDayKhemraj(sourceInput);
  return {source:'grahalaghava-khemraj-1925',provisional:true,dateISO,calendar,
    calendarMethod:'Director-approved Gregorian 2000-01-01 anchor; not independently verified source calendar',
    scope:'explicit local source inputs; reference conventions differ; not a common verified civil birth instant',
    weekdayArithmeticMatched:calendar.weekday===sourceResult.day.vara,
    sourceInput,ishtaGhati,ishtaPal,ishtaPala,sourceResult};
}
