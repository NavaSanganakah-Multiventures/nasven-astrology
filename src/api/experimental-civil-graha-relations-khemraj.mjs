// Opt-in fixed-offset source civil-time relation search; no inferred sunrise,
// source-calendar correction, interpolation or new astronomy.
import {experimentalCivilIshtaDayKhemraj,parseCivilClockKhemraj} from './experimental-civil-ishta-day-khemraj.mjs';
import {findGrahaRelationWindows,grahaRelations} from './graha-relations.mjs';
import {assertInteger,assertFinite} from '../core/validate.mjs';

const DAY=86400000,PALA=DAY/3600;
const GRAHAS=new Set(['surya','chandra','mangala','budha','guru','shukra','shani','rahu','ketu']);
const DAY_KEYS=['dateISO','sunriseISO','shaka','measuredPalabha','signedYojana'];
const INPUT_KEYS=['startISO','endISO','sourceDays','nextSunriseISO','planets','fixedPositions','referenceId','angle',
  'rashiOffsets','matchMode','sampleStepMs','boundaryResolutionMs','maxEvaluations','experimentalCalendar'];

function checkObject(input,keys,name){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error(name+' must be an object');
  for(const k of Object.keys(input))if(!keys.includes(k))throw new Error('Unsupported '+name+' field: '+k);
}

function localISO(ms,offset){
  const abs=Math.abs(offset),suffix=offset===0?'Z':(offset<0?'-':'+')+
    String(Math.floor(abs/60)).padStart(2,'0')+':'+String(abs%60).padStart(2,'0');
  return new Date(ms+offset*60000).toISOString().replace(/Z$/,suffix);
}

/** sourceDays contains exactly the consecutive sunrise-defined days which
 * intersect the inclusive civil range; nextSunriseISO closes the last day.
 * The entire requested interval must have valid elapsed source ishta.
 * Explicit dates retain their own source Shaka/location inputs. */
export function experimentalCivilGrahaRelationWindowsKhemraj(input){
  checkObject(input,INPUT_KEYS,'input');
  if(input.experimentalCalendar!==true)throw new Error('Explicit experimentalCalendar:true required');
  const {startISO,endISO,sourceDays,nextSunriseISO,planets,referenceId,angle,rashiOffsets,matchMode}=input;
  if(!Array.isArray(planets)||planets.length<2||new Set(planets).size!==planets.length||[...planets].some(id=>!GRAHAS.has(id))){
    throw new Error('Choose at least two distinct source graha IDs');
  }
  const ids=[...planets],fixed=input.fixedPositions??{};
  if(!fixed||typeof fixed!=='object'||Array.isArray(fixed))throw new Error('fixedPositions must be an object');
  const fixedPositions=Object.fromEntries(Object.entries(fixed));
  for(const [id,deg] of Object.entries(fixedPositions)){
    if(!ids.includes(id))throw new Error('Fixed position not selected: '+id);
    assertFinite('fixed longitude',deg);
    if(deg<0||deg>=360)throw new Error('Fixed longitude outside [0,360)');
  }
  if(!Array.isArray(sourceDays)||sourceDays.length<1||sourceDays.length>10000)throw new Error('sourceDays must contain 1 to 10000 explicit source days');
  const start=parseCivilClockKhemraj('startISO',startISO),end=parseCivilClockKhemraj('endISO',endISO);
  const {offsetMinutes:offset,instantMs:startMs}=start,{instantMs:endMs}=end;
  if(end.offsetMinutes!==offset)throw new Error('All civil timestamps must use the same fixed UTC offset');
  if(endMs<=startMs)throw new Error('endISO must be after startISO');
  const sampleStepMs=input.sampleStepMs??3600000,boundaryResolutionMs=input.boundaryResolutionMs??Math.min(PALA,sampleStepMs);
  const maxEvaluations=input.maxEvaluations??200000;
  assertInteger('sampleStepMs',sampleStepMs,{min:1,max:DAY});
  assertInteger('boundaryResolutionMs',boundaryResolutionMs,{min:1,max:sampleStepMs});
  assertInteger('maxEvaluations',maxEvaluations,{min:2,max:1000000});
  // Validate the generic relation criteria before potentially expensive daily
  // source preflight. Dummy longitudes are used only for input validation.
  const criteria=grahaRelations({positions:ids.map(id=>({id,longitudeDegrees:0})),referenceId,angle,rashiOffsets,matchMode}).criteria;
  if(criteria.angle===null&&criteria.rashiOffsets===null)throw new Error('At least one match criterion is required');

  const days=Array.from(sourceDays,(day,i)=>{
    if(!day||typeof day!=='object'||Array.isArray(day))throw new Error('sourceDays['+i+'] must be an object');
    checkObject(day,DAY_KEYS,'source day');
    if(DAY_KEYS.some(k=>!Object.hasOwn(day,k)))throw new Error('sourceDays['+i+'] must explicitly supply '+DAY_KEYS.join(', '));
    const sunrise=parseCivilClockKhemraj('sourceDays['+i+'].sunriseISO',day.sunriseISO);
    if(day.dateISO!==sunrise.dateISO)throw new Error('source day dateISO must match its sunrise local Gregorian day label');
    if(sunrise.offsetMinutes!==offset)throw new Error('All civil timestamps must use the same fixed UTC offset');
    return {sourceInput:Object.fromEntries(DAY_KEYS.map(k=>[k,day[k]])),sunrise};
  });
  const terminal=parseCivilClockKhemraj('nextSunriseISO',nextSunriseISO);
  if(terminal.offsetMinutes!==offset)throw new Error('All civil timestamps must use the same fixed UTC offset');

  // Preflight the complete chronological coverage before any scan samples.
  // A late next sunrise can leave an unmodelled tail after 3600 pala; never
  // fill it by interpolation or skip it because the chosen samples miss it.
  for(let i=0;i<days.length;i++){
    const day=days[i],next=days[i+1]?.sunrise??terminal;
    if(next.dateStart!==day.sunrise.dateStart+DAY)throw new Error('sourceDays and terminal next sunrise must have consecutive local Gregorian dates');
    const a=day.sunrise.instantMs,b=next.instantMs;
    if(b<=a)throw new Error('Consecutive sunrises must increase in civil clock time');
    if(i===0&&(startMs<a||startMs>=b))throw new Error('startISO must lie in the first supplied sunrise-defined day');
    if(i===days.length-1&&(endMs<a||endMs>=b))throw new Error('endISO must lie in the last supplied sunrise-defined day');
    if(Math.max(startMs,a+DAY)<=Math.min(endMs,b-1)){
      throw new Error('Requested range includes unsupported elapsed >=3600 pala tail before next sunrise for '+day.sourceInput.dateISO);
    }
    day.nextSunriseISO=days[i+1]?.sourceInput.sunriseISO??nextSunriseISO;
  }

  const grahaReferences={};
  const preflightByDay=new Map();
  function getPositions(r){
    return ids.map(id=>{
      const isFixed=Object.hasOwn(fixedPositions,id),g=r.sourceResult.grahas[id];
      grahaReferences[id]=isFixed?'caller-supplied fixed longitude':g.reference;
      return {id,longitudeDegrees:isFixed?fixedPositions[id]:g.deg};
    });
  }
  // Independent daily source validation, even when a coarse scan would not
  // sample that day's sunrise. Store only nine-position values, not charts.
  for(const day of days){
    const r=experimentalCivilIshtaDayKhemraj({...day.sourceInput,instantISO:day.sourceInput.sunriseISO,
      nextSunriseISO:day.nextSunriseISO,experimentalCalendar:true});
    preflightByDay.set(day.sunrise.instantMs,getPositions(r));
  }
  function dayAt(ms){
    let lo=0,hi=days.length-1;
    while(lo<hi){
      const mid=Math.ceil((lo+hi)/2);
      if(days[mid].sunrise.instantMs<=ms)lo=mid;else hi=mid-1;
    }
    return days[lo];
  }
  function positionsAt(ms){
    if(preflightByDay.has(ms))return preflightByDay.get(ms);
    const day=dayAt(ms);
    return getPositions(experimentalCivilIshtaDayKhemraj({...day.sourceInput,instantISO:localISO(ms,offset),
      nextSunriseISO:day.nextSunriseISO,experimentalCalendar:true}));
  }
  function timeLabel(ms){
    const day=dayAt(ms),elapsed=ms-day.sunrise.instantMs;
    const ishtaGhati=Math.floor(elapsed/(60*PALA)),ishtaPal=elapsed%(60*PALA)/PALA;
    return {instantISO:localISO(ms,offset),sourceDateISO:day.sourceInput.dateISO,
      sunriseISO:day.sourceInput.sunriseISO,ishtaGhati,ishtaPal,ishtaPala:60*ishtaGhati+ishtaPal};
  }
  function labelledBracket(bracket){
    return bracket===null?null:{...bracket,matching:timeLabel(bracket.matchingMs),nonmatching:timeLabel(bracket.nonmatchingMs)};
  }

  const search=findGrahaRelationWindows({positionsAt,startMs,endMs,sampleStepMs,boundaryResolutionMs,maxEvaluations,
    referenceId,angle,rashiOffsets,matchMode});
  return {...search,source:'grahalaghava-khemraj-1925',provisional:true,startISO,endISO,
    planets:ids,fixedPositions,grahaReferences,offsetMinutes:offset,sourceDayCount:days.length,preflightEvaluations:days.length,
    timeConvention:'inclusive fixed-offset civil timestamps mapped by caller-established daily sunrises; not independently verified civil astronomy',
    scope:'source graha reference conventions differ; observed sample brackets, no interpolated positions or exact event claims',
    windows:search.windows.map(w=>({...w,start:timeLabel(w.startMs),end:timeLabel(w.endMs),
      entryBracket:labelledBracket(w.entryBracket),exitBracket:labelledBracket(w.exitBracket)}))};
}
