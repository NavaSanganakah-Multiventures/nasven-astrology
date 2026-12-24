// Nine-graha source relation search, composed from the original Khemraj
// ishta-day adapter and generic sampled relation search. No inferred civil
// sunrise, calendar conversion, astronomical constants or phalita.
import {experimentalDateIshtaDayKhemraj} from './experimental-date-ishta-day-khemraj.mjs';
import {findGrahaRelationWindows} from './graha-relations.mjs';
import {assertFinite,assertInteger} from '../core/validate.mjs';

const DAY=86400000,PALA=24000;
const GRAHAS=new Set(['surya','chandra','mangala','budha','guru','shukra','shani','rahu','ketu']);
const SOURCE_INPUTS=['shaka','measuredPalabha','signedYojana'];
const INPUTS=['startDate','endDate','planets','fixedPositions','sourceInputsAt','referenceId','angle','rashiOffsets','matchMode',
  'sampleStepPala','boundaryResolutionPala','maxEvaluations','experimentalCalendar'];

function dateLabel(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))throw new Error('Expected YYYY-MM-DD date label');
  const ms=Date.parse(value+'T00:00:00.000Z');
  if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==value)throw new Error('Invalid date label');
  return ms;
}
function timeLabel(ms){
  const dateISO=new Date(ms).toISOString().slice(0,10);
  const ishtaPala=(ms-dateLabel(dateISO))/PALA;
  return {dateISO,ishtaGhati:Math.floor(ishtaPala/60),ishtaPal:ishtaPala%60,ishtaPala};
}
function checkedSourceInputs(value,dateISO){
  if(!value||typeof value!=='object'||Array.isArray(value)||
    SOURCE_INPUTS.some(k=>!Object.hasOwn(value,k))||
    Object.keys(value).some(k=>!SOURCE_INPUTS.includes(k))){
    throw new Error('sourceInputsAt must synchronously supply only shaka, measuredPalabha and signedYojana for '+dateISO);
  }
  // Copy the three explicit inputs so subsequent callback calls cannot
  // mutate a previously sampled source day during bisection.
  return Object.fromEntries(SOURCE_INPUTS.map(k=>[k,value[k]]));
}

/** Inclusive Gregorian date labels, using source elapsed ishta only.
 * sourceInputsAt(dateISO) supplies explicit source Shaka, measured palabha
 * and signed yojana for each sampled date; the first value per date is
 * cached. The underlying source adapter validates Shaka/chakra compatibility.
 * Optional fixedPositions override individual selected grahas. The remaining
 * grahas retain the source reference conventions (not a common civil instant).
 */
export function experimentalDateGrahaRelationWindowsKhemraj(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit search inputs required');
  for(const k of Object.keys(input))if(!INPUTS.includes(k))throw new Error('Unsupported input: '+k);
  const {startDate,endDate,planets,sourceInputsAt,referenceId,angle,rashiOffsets,matchMode,maxEvaluations}=input;
  if(input.experimentalCalendar!==true)throw new Error('Explicit experimentalCalendar:true required');
  if(typeof sourceInputsAt!=='function')throw new Error('sourceInputsAt must be a synchronous function');
  if(!Array.isArray(planets)||planets.length<2||new Set(planets).size!==planets.length||planets.some(id=>!GRAHAS.has(id))){
    throw new Error('Choose at least two distinct source graha IDs');
  }
  const ids=[...planets];
  const fixed=input.fixedPositions??{};
  if(!fixed||typeof fixed!=='object'||Array.isArray(fixed))throw new Error('fixedPositions must be an object');
  const fixedPositions=Object.fromEntries(Object.entries(fixed));
  for(const [id,deg] of Object.entries(fixedPositions)){
    if(!ids.includes(id))throw new Error('Fixed position not selected: '+id);
    assertFinite('fixed longitude',deg);
    if(deg<0||deg>=360)throw new Error('Fixed longitude outside [0,360)');
  }
  const startMs=dateLabel(startDate),endDay=dateLabel(endDate);
  if(endDay<startMs)throw new Error('endDate precedes startDate');
  const sampleStepPala=input.sampleStepPala??300,boundaryResolutionPala=input.boundaryResolutionPala??1;
  assertInteger('sampleStepPala',sampleStepPala,{min:1,max:3600});
  assertInteger('boundaryResolutionPala',boundaryResolutionPala,{min:1,max:sampleStepPala});

  const inputsByDate=new Map(),grahaReferences={};
  function positionsAt(ms){
    const {dateISO,ishtaGhati,ishtaPal}=timeLabel(ms);
    if(!inputsByDate.has(dateISO))inputsByDate.set(dateISO,checkedSourceInputs(sourceInputsAt(dateISO),dateISO));
    const r=experimentalDateIshtaDayKhemraj({dateISO,ishtaGhati,ishtaPal,...inputsByDate.get(dateISO),experimentalCalendar:true});
    const grahas=r.sourceResult.grahas;
    return ids.map(id=>{
      const isFixed=Object.hasOwn(fixedPositions,id);
      // Preserve explicit source conventions; never apply a second local
      // correction (or an inferred timezone) to the source-returned graha.
      grahaReferences[id]=isFixed?'caller-supplied fixed longitude':grahas[id].reference;
      return {id,longitudeDegrees:isFixed?fixedPositions[id]:grahas[id].deg};
    });
  }
  const search=findGrahaRelationWindows({positionsAt,startMs,endMs:endDay+DAY-1,sampleStepMs:sampleStepPala*PALA,
    boundaryResolutionMs:boundaryResolutionPala*PALA,maxEvaluations,referenceId,angle,rashiOffsets,matchMode});
  return {...search,source:'grahalaghava-khemraj-1925',provisional:true,startDate,endDate,planets:ids,
    fixedPositions,grahaReferences,sampleStepPala,boundaryResolutionPala,sourceInputDateCount:inputsByDate.size,
    timeConvention:'Gregorian day labels plus source elapsed ishta; timestamps are labels, not civil UTC/IST event times',
    scope:'explicit per-date local source inputs; graha reference conventions differ, not a verified common civil instant',
    windows:search.windows.map(w=>({...w,start:timeLabel(w.startMs),end:timeLabel(w.endMs)}))};
}
