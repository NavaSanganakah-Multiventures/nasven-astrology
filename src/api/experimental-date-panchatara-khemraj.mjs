// Explicitly provisional civil-date adapter. The fixed 4016-day anchor is
// the Director-approved experiment, not an independently verified Grahalaghava
// calendar rule. The Tara equations themselves are the original-source API.
import {aharganaFromDate} from '../core/ahargana-date.mjs';
import {ishtaPanchataraKhemraj} from './ishta-panchatara-khemraj.mjs';
import {assertInteger,assertFinite} from '../core/validate.mjs';
/** Use an already established elapsed local ishta, exactly once. Do not
 * recalculate local sunrise or apply additional chara/deshantara. No location
 * conversion or common local birth-instant certification is implied.
 */
export function experimentalDatePanchataraKhemraj(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 for(const k of Object.keys(input))if(!['dateISO','ishtaGhati','ishtaPal','experimentalCalendar'].includes(k))throw new Error('Unsupported input: '+k);
 const {dateISO,ishtaGhati,ishtaPal,experimentalCalendar}=input;
 if(experimentalCalendar!==true)throw new Error('Explicit experimentalCalendar:true required');
 if(typeof dateISO!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(dateISO))throw new Error('dateISO must be YYYY-MM-DD');
 const date=new Date(dateISO+'T00:00:00.000Z');
 if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==dateISO)throw new Error('Invalid civil date');
 assertInteger('ishtaGhati',ishtaGhati,{min:0,max:59});
 assertFinite('ishtaPal',ishtaPal);
 if(ishtaPal<0||ishtaPal>=60)throw new Error('ishtaPal must be 0 <= pala < 60');
 const ishtaPala=60*ishtaGhati+ishtaPal;
 const calendar=aharganaFromDate(date);
 const sourceResult=ishtaPanchataraKhemraj({ahargana:calendar.ahargana,chakra:calendar.chakra,ishtaPala});
 return {source:'grahalaghava-khemraj-1925',provisional:true,calendarMethod:'experimental Gregorian 2000-01-01 anchor; not independently validated source calendar',
   scope:'source-reference Tara position at supplied elapsed ishta; no location or additional chara/deshantara correction',
   dateISO,ishtaGhati,ishtaPal,ishtaPala,calendar,sourceResult};
}
