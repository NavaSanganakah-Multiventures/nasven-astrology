// Opt-in civil-clock arithmetic for an explicitly established source day.
// Printed Khemraj pp57–61: ishta measures elapsed ghati/pala from sunrise.
// This adapter does not calculate, verify, or infer sunrise or location.
import {experimentalDateIshtaDayKhemraj} from './experimental-date-ishta-day-khemraj.mjs';

const INPUTS=new Set(['dateISO','instantISO','sunriseISO','nextSunriseISO','shaka','measuredPalabha','signedYojana','experimentalCalendar']);
const DAY_MS=86400000; // ordinary clock comparison, not a new astronomical constant
const PALA_MS=DAY_MS/(60*60);
const GHATI_MS=60*PALA_MS;

// Shared strict fixed-offset clock parsing for the civil relation adapter.
export function parseCivilClockKhemraj(field,value){
  if(typeof value!=='string')throw new Error(field+' must be an explicit ISO offset timestamp');
  const match=/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2})(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/.exec(value);
  if(!match||match[0]!==value)throw new Error(field+' must be YYYY-MM-DDTHH:mm[:ss[.sss]] with explicit Z or ±HH:mm offset');
  const [,dateISO,hh,mm,ss='00',fraction='',offset]=match;
  const dateStart=Date.parse(dateISO+'T00:00:00.000Z');
  // Reject JavaScript Date's silent normalization of e.g. February 30.
  if(!Number.isFinite(dateStart)||new Date(dateStart).toISOString().slice(0,10)!==dateISO)throw new Error(field+' invalid Gregorian date');
  const h=Number(hh),m=Number(mm),s=Number(ss);
  if(h>=24||m>=60||s>=60)throw new Error(field+' invalid ordinary clock time');
  let offsetMinutes=0;
  if(offset!=='Z'){
    const oh=Number(offset.slice(1,3)),om=Number(offset.slice(4,6));
    if(oh>14||om>=60||(oh===14&&om!==0)||offset==='-00:00')throw new Error(field+' invalid or unknown civil UTC offset');
    offsetMinutes=(offset[0]==='-'?-1:1)*(oh*60+om);
  }
  const ms=Number(fraction.slice(1).padEnd(3,'0'));
  const instantMs=dateStart+(h*3600+m*60+s-offsetMinutes*60)*1000+ms;
  return {dateISO,dateStart,offsetMinutes,instantMs};
}

/** Caller establishes sunrise at one fixed civil offset and the original
 * source inputs. dateISO labels the sunrise day, not UTC midnight of the
 * target instant or automatically its local civil day after midnight.
 * A supplied next sunrise is an additional bound only; omit the property
 * (or pass undefined) when unavailable. Explicit null is invalid.
 * Without it, an earlier next sunrise cannot be detected from clock math.
 * Source elapsed time remains within the supported [0,3600) pala domain. */
export function experimentalCivilIshtaDayKhemraj(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit civil source inputs required');
  for(const k of Object.keys(input))if(!INPUTS.has(k))throw new Error('Unsupported input: '+k);
  const {dateISO,instantISO,sunriseISO,nextSunriseISO,shaka,measuredPalabha,signedYojana,experimentalCalendar}=input;
  if(experimentalCalendar!==true)throw new Error('Explicit experimentalCalendar:true required');

  const sunrise=parseCivilClockKhemraj('sunriseISO',sunriseISO);
  const instant=parseCivilClockKhemraj('instantISO',instantISO);
  // All labels refer to one explicitly supplied fixed-offset civil clock.
  if(dateISO!==sunrise.dateISO)throw new Error('dateISO must match sunriseISO local Gregorian day label');
  if(sunrise.offsetMinutes!==instant.offsetMinutes)throw new Error('instantISO and sunriseISO must use the same civil UTC offset');
  const elapsedMs=instant.instantMs-sunrise.instantMs;
  if(elapsedMs<0)throw new Error('Instant precedes supplied sunrise');
  if(elapsedMs>=DAY_MS)throw new Error('Elapsed ishta must be below 3600 pala (24 clock hours)');
  if(nextSunriseISO===null)throw new Error('nextSunriseISO must be omitted or undefined when unavailable, not null');
  if(nextSunriseISO!==undefined){
    const next=parseCivilClockKhemraj('nextSunriseISO',nextSunriseISO);
    if(next.offsetMinutes!==sunrise.offsetMinutes)throw new Error('nextSunriseISO must use the same civil UTC offset');
    if(next.dateStart!==sunrise.dateStart+DAY_MS)throw new Error('nextSunriseISO must have the next local Gregorian date');
    if(instant.instantMs>=next.instantMs)throw new Error('Instant is at or after supplied next sunrise');
  }

  const ishtaGhati=Math.floor(elapsedMs/GHATI_MS);
  const ishtaPal=(elapsedMs%GHATI_MS)/PALA_MS;
  const r=experimentalDateIshtaDayKhemraj({dateISO,shaka,ishtaGhati,ishtaPal,measuredPalabha,signedYojana,experimentalCalendar});
  return {...r,civilClock:{
    instantISO,sunriseISO,nextSunriseISO:nextSunriseISO??null,
    dateLabel:dateISO,offsetMinutes:sunrise.offsetMinutes,
    elapsedMilliseconds:elapsedMs,elapsedSeconds:elapsedMs/1000,
    secondsPerPala:PALA_MS/1000,nextSunriseChecked:nextSunriseISO!==undefined,
    scope:'caller-supplied sunrise(s) and fixed offset; clock arithmetic only, no verified or inferred sunrise or civil astronomical instant'
  }};
}
