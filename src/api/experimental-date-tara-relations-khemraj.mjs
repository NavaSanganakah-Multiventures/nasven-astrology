// Director-requested time search on the approved date-label and source ishta
// axis. Not a verified local civil clock, ephemeris or fruit prediction.
import {experimentalDatePanchataraKhemraj} from './experimental-date-panchatara-khemraj.mjs';
import {findGrahaRelationWindows} from './graha-relations.mjs';
import {assertInteger,assertFinite} from '../core/validate.mjs';
const DAY=86400000,PALA=24000;
const TARA=new Set(['mangala','budha','guru','shukra','shani']);
function dateLabel(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))throw new Error('Expected YYYY-MM-DD date label');
  const ms=Date.parse(value+'T00:00:00.000Z');
  if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==value)throw new Error('Invalid date label');
  return ms;
}
function timeLabel(ms){
  const d=new Date(ms),dateISO=d.toISOString().slice(0,10),pala=(ms-Date.parse(dateISO+'T00:00:00.000Z'))/PALA;
  return {dateISO,ishtaGhati:Math.floor(pala/60),ishtaPal:pala%60,ishtaPala:pala};
}
/** Inclusive date labels; each source day runs from 0 to <3600 pala.
 * Optional fixedPositions override individually selected Tara longitudes
 * (e.g. a natal reference). Other positions are recalculated at each sample.
 */
export function experimentalDateTaraRelationWindowsKhemraj(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit search inputs required');
  for(const k of Object.keys(input))if(!['startDate','endDate','planets','fixedPositions','referenceId','angle','rashiOffsets','matchMode','sampleStepPala','boundaryResolutionPala','maxEvaluations','experimentalCalendar'].includes(k))throw new Error('Unsupported input: '+k);
  const {startDate,endDate,planets,referenceId,angle,rashiOffsets,matchMode,maxEvaluations}=input;
  if(input.experimentalCalendar!==true)throw new Error('Explicit experimentalCalendar:true required');
  if(!Array.isArray(planets)||planets.length<2||new Set(planets).size!==planets.length||planets.some(id=>!TARA.has(id)))throw new Error('Choose at least two distinct source Tara IDs');
  const fixed=input.fixedPositions??{};
  if(!fixed||typeof fixed!=='object'||Array.isArray(fixed))throw new Error('fixedPositions must be an object');
  for(const [id,deg] of Object.entries(fixed)){
    if(!planets.includes(id))throw new Error('Fixed position not selected: '+id);
    assertFinite('fixed longitude',deg);if(deg<0||deg>=360)throw new Error('Fixed longitude outside [0,360)');
  }
  const startMs=dateLabel(startDate),endDay=dateLabel(endDate);
  if(endDay<startMs)throw new Error('endDate precedes startDate');
  const sampleStepPala=input.sampleStepPala??300,boundaryResolutionPala=input.boundaryResolutionPala??1;
  assertInteger('sampleStepPala',sampleStepPala,{min:1,max:3600});
  assertInteger('boundaryResolutionPala',boundaryResolutionPala,{min:1,max:sampleStepPala});
  const positionsAt=ms=>{
    const {dateISO,ishtaGhati,ishtaPal}=timeLabel(ms);
    const r=experimentalDatePanchataraKhemraj({dateISO,ishtaGhati,ishtaPal,experimentalCalendar:true});
    return planets.map(id=>({id,longitudeDegrees:Object.hasOwn(fixed,id)?fixed[id]:r.sourceResult.planets[id].deg}));
  };
  const search=findGrahaRelationWindows({positionsAt,startMs,endMs:endDay+DAY-1,sampleStepMs:sampleStepPala*PALA,
    boundaryResolutionMs:boundaryResolutionPala*PALA,maxEvaluations,referenceId,angle,rashiOffsets,matchMode});
  return {...search,source:'grahalaghava-khemraj-1925',provisional:true,startDate,endDate,planets:[...planets],
    fixedPositions:{...fixed},sampleStepPala,boundaryResolutionPala,
    timeConvention:'Gregorian day labels plus source elapsed ishta; timestamps are labels, not civil UTC/IST event times',
    windows:search.windows.map(w=>({...w,start:timeLabel(w.startMs),end:timeLabel(w.endMs)}))};
}
