// Director-requested relation utility, not a new Grahalaghava formula.
// Positions ONLY from p84/p80–81/p57–61 explicit-source-count ishta chain.
import {ishtaCountDayKhemraj} from './ishta-day-khemraj.mjs';
import {grahaRelations,findGrahaRelationWindows} from './graha-relations.mjs';
import {assertInteger,assertFinite} from '../core/validate.mjs';

const DAY=3600;
const GRAHAS=new Set(['surya','chandra','mangala','budha','guru','shukra','shani','rahu','ketu']);
const DAY_KEYS=['shaka','ahargana','chakra','expectedVaraIndex','measuredPalabha','signedYojana'];
const REQUIRED=DAY_KEYS.filter(k=>k!=='expectedVaraIndex');
const KEYS=['sourceDays','startOffsetPala','endOffsetPala','planets','fixedPositions','referenceId','angle',
  'rashiOffsets','matchMode','sampleStepPala','boundaryResolutionPala','maxEvaluations'];

function checked(input,allowed,name){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error(name+' must be an object');
  for(const k of Object.keys(input))if(!allowed.includes(k))throw new Error('Unsupported '+name+' field: '+k);
}

function selection(input){
  const {planets}=input;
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
  return {ids,fixedPositions};
}
function selectedPositions(chart,ids,fixedPositions,grahaReferences){
  return ids.map(id=>{
    const isFixed=Object.hasOwn(fixedPositions,id),g=chart.grahas[id];
    grahaReferences[id]=isFixed?'caller-supplied fixed longitude':g.reference;
    return {id,longitudeDegrees:isFixed?fixedPositions[id]:g.deg};
  });
}

/** Compare selected source grahas at one explicitly established source
 * count and elapsed pala. No Gregorian mapping, phalita or new formula. */
export function sourceCountGrahaRelationsKhemraj(input){
  checked(input,['sourceInput','planets','fixedPositions','referenceId','angle','rashiOffsets','matchMode'],'input');
  const {sourceInput,referenceId,angle,rashiOffsets,matchMode}=input;
  const {ids,fixedPositions}=selection(input);
  const grahaReferences={};
  const chart=ishtaCountDayKhemraj(sourceInput);
  const positions=selectedPositions(chart,ids,fixedPositions,grahaReferences);
  const result=grahaRelations({positions,referenceId,angle,rashiOffsets,matchMode});
  return {...result,source:'grahalaghava-khemraj-1925',
    scope:'Director relation utility over explicit source-count ishta positions; differing graha references, not a civil timestamp or phalita',
    day:chart.day,ishtaPala:chart.ishtaPala,planets:ids,fixedPositions,grahaReferences};
}

/** Inclusive integer-pala offsets from the first supplied source day.
 * Start must lie in the first record and end in the last; supply only the
 * consecutive days being searched. The 1..10000-day cap is independent of
 * maxEvaluations (2..1000000, including sampled and refinement points).
 * The minimum sample budget is ceil((end-start)/step)+1; refinement may need
 * additional evaluations. No scan results are returned on budget exhaustion.
 * Each day must be independently supplied; no guessed calendar, rollover,
 * sunrise, interpolation or astronomical constant. Same Shaka/chakra only.
 * Separate sign and angular predicates use the existing Director utility.
 */
export function sourceCountGrahaRelationWindowsKhemraj(input){
  checked(input,KEYS,'input');
  const {sourceDays,startOffsetPala,endOffsetPala,referenceId,angle,rashiOffsets,matchMode}=input;
  const {ids,fixedPositions}=selection(input);
  if(!Array.isArray(sourceDays)||sourceDays.length<1||sourceDays.length>10000)throw new Error('Supply 1 to 10000 explicit source days');
  const days=Array.from(sourceDays,(day,i)=>{
    checked(day,DAY_KEYS,'sourceDays['+i+']');
    if(REQUIRED.some(k=>!Object.hasOwn(day,k)))throw new Error('Missing explicit source day input at '+i);
    return {...day};
  });
  assertInteger('startOffsetPala',startOffsetPala,{min:0,max:DAY-1});
  assertInteger('endOffsetPala',endOffsetPala,{min:(days.length-1)*DAY,max:days.length*DAY-1});
  if(endOffsetPala<=startOffsetPala)throw new Error('endOffsetPala must exceed startOffsetPala');
  const sampleStepPala=input.sampleStepPala??300,boundaryResolutionPala=input.boundaryResolutionPala??1;
  const maxEvaluations=input.maxEvaluations??200000;
  assertInteger('sampleStepPala',sampleStepPala,{min:1,max:DAY});
  assertInteger('boundaryResolutionPala',boundaryResolutionPala,{min:1,max:sampleStepPala});
  assertInteger('maxEvaluations',maxEvaluations,{min:2,max:1000000});
  const c=grahaRelations({positions:ids.map(id=>({id,longitudeDegrees:0})),referenceId,angle,rashiOffsets,matchMode}).criteria;
  if(c.angle===null&&c.rashiOffsets===null)throw new Error('At least one match criterion is required');
  // The scanner always visits both endpoints and the intervening sample grid.
  // Reject an impossible budget before the potentially long source preflight.
  const minimumSamples=Math.ceil((endOffsetPala-startOffsetPala)/sampleStepPala)+1;
  if(minimumSamples>maxEvaluations)throw new Error('maxEvaluations exceeded by minimum sample grid; supply fewer days or increase sampleStepPala');
  // Preflight every supplied day, including days a coarse sample may miss.
  // No silently filled missing day or guessed rollover.
  const preflightByDay=new Map(),grahaReferences={};
  const getPositions=r=>selectedPositions(r,ids,fixedPositions,grahaReferences);
  for(let i=0;i<days.length;i++){
    const day=days[i],prev=days[i-1];
    if(prev&&(day.shaka!==prev.shaka||day.chakra!==prev.chakra||day.ahargana!==prev.ahargana+1)){
      throw new Error('Consecutive source days in one Shaka/chakra required; no inferred rollover');
    }
    preflightByDay.set(i*DAY,getPositions(ishtaCountDayKhemraj({...day,ishtaPala:0})));
  }
  const dayAt=pala=>days[Math.floor(pala/DAY)];
  function positionsAt(pala){
    if(preflightByDay.has(pala))return preflightByDay.get(pala);
    return getPositions(ishtaCountDayKhemraj({...dayAt(pala),ishtaPala:pala%DAY}));
  }
  // Generic scanner works over an integer axis; in this adapter that axis
  // is source pala, NOT Unix milliseconds. Strip every ms-labelled field.
  const r=findGrahaRelationWindows({positionsAt,startMs:startOffsetPala,endMs:endOffsetPala,
    sampleStepMs:sampleStepPala,boundaryResolutionMs:boundaryResolutionPala,maxEvaluations,
    referenceId,angle,rashiOffsets,matchMode});
  function label(pala){
    const day=dayAt(pala);
    return {offsetPala:pala,dayIndex:Math.floor(pala/DAY),shaka:day.shaka,chakra:day.chakra,ahargana:day.ahargana,ishtaPala:pala%DAY};
  }
  function bracket(b){
    return b===null?null:{matching:label(b.matchingMs),nonmatching:label(b.nonmatchingMs)};
  }
  return {source:'grahalaghava-khemraj-1925',scope:'Director relation utility over explicit source-count ishta positions; differing graha references, not civil timestamps or phalita',
    timeConvention:'inclusive integer source pala offsets; sampled transitions, no exact roots; windows shorter than sampling may be missed',
    criteria:r.criteria,planets:ids,fixedPositions,grahaReferences,sourceDayCount:days.length,preflightEvaluations:days.length,
    start:label(startOffsetPala),end:label(endOffsetPala),sampleStepPala,boundaryResolutionPala,sampleCount:r.sampleCount,evaluations:r.evaluations,
    windows:r.windows.map(({startMs,endMs,entryBracket,exitBracket,...w})=>({...w,start:label(startMs),end:label(endMs),entryBracket:bracket(entryBracket),exitBracket:bracket(exitBracket)}))};
}
