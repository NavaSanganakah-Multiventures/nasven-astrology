// Director-requested angular/sign relation utility. No planetary-position model
// or predictive phalita rules; source positions are supplied by the caller.
import {assertFinite,assertInteger} from '../core/validate.mjs';

const mod360=n=>((n%360)+360)%360;
const short=n=>Math.min(mod360(n),360-mod360(n));
const EPS=1e-9;
function checkedObject(o,name,allowed){
  if(!o||typeof o!=='object'||Array.isArray(o))throw new Error(name+' must be an object');
  for(const k of Object.keys(o))if(!allowed.includes(k))throw new Error('Unsupported '+name+' field: '+k);
}
function bounded(name,v,max,exclusive=false){
  assertFinite(name,v);
  if(v<0||(exclusive?v>=max:v>max))throw new Error(name+' outside supported range');
  return v;
}
function angleRule(angle){
  if(angle===undefined)return null;
  checkedObject(angle,'angle',['mode','targetDeg','toleranceDeg','minDeg','maxDeg']);
  const mode=angle.mode??'shortest';
  if(!['shortest','directed'].includes(mode))throw new Error('angle.mode must be shortest or directed');
  const max=mode==='shortest'?180:360;
  const target=Object.hasOwn(angle,'targetDeg');
  if(target){
    if(Object.hasOwn(angle,'minDeg')||Object.hasOwn(angle,'maxDeg'))throw new Error('Use target or range, not both');
    bounded('targetDeg',angle.targetDeg,max,mode==='directed');
    const tolerance=bounded('toleranceDeg',angle.toleranceDeg??0,180);
    return {mode,targetDeg:angle.targetDeg,toleranceDeg:tolerance};
  }
  if(Object.hasOwn(angle,'toleranceDeg'))throw new Error('toleranceDeg requires targetDeg');
  const minDeg=bounded('minDeg',angle.minDeg,max),maxDeg=bounded('maxDeg',angle.maxDeg,max);
  if(mode==='shortest'&&minDeg>maxDeg)throw new Error('shortest angle range must be ordered');
  // 360 is equivalent to zero only for a directed range endpoint.
  return {mode,minDeg,maxDeg};
}
function criteria(input){
  const angle=angleRule(input.angle);
  const rashiOffsets=input.rashiOffsets===undefined?null:input.rashiOffsets;
  if(rashiOffsets!==null){
    if(!Array.isArray(rashiOffsets)||!rashiOffsets.length)throw new Error('rashiOffsets must be a nonempty array');
    for(const n of rashiOffsets)assertInteger('rashiOffset',n,{min:1,max:12});
    if(new Set(rashiOffsets).size!==rashiOffsets.length)throw new Error('Duplicate rashiOffset');
  }
  const matchMode=input.matchMode??'all';
  if(!['all','any'].includes(matchMode))throw new Error('matchMode must be all or any');
  return {angle,rashiOffsets,matchMode};
}
function validatePositions(positions){
  if(!Array.isArray(positions)||positions.length<2)throw new Error('At least two positions are required');
  const names=new Set();
  for(const p of positions){
    if(!p||typeof p!=='object'||typeof p.id!=='string'||!p.id.trim())throw new Error('Position id is required');
    if(names.has(p.id))throw new Error('Duplicate position id: '+p.id);
    names.add(p.id);bounded('longitudeDegrees',p.longitudeDegrees,360,true);
  }
  return positions;
}
function makePairs(positions,referenceId){
  if(referenceId!==undefined){
    const ref=positions.find(p=>p.id===referenceId);
    if(!ref)throw new Error('Unknown referenceId');
    return positions.filter(p=>p!==ref).map(p=>[ref,p]);
  }
  return positions.flatMap((p,i)=>positions.slice(i+1).map(q=>[p,q]));
}
function compare(a,b,c){
  const delta=b.longitudeDegrees-a.longitudeDegrees;
  const directedDeg=mod360(delta),shortestDeg=short(delta);
  const fromRashi=Math.floor(a.longitudeDegrees/30)+1,toRashi=Math.floor(b.longitudeDegrees/30)+1;
  const rashiOffset=(toRashi-fromRashi+12)%12+1;
  const rashiMatch=c.rashiOffsets===null?null:c.rashiOffsets.includes(rashiOffset);
  let angleMatch=null,distanceToTargetDeg=null,comparedAngleDeg=null;
  if(c.angle){
    const rule=c.angle;
    comparedAngleDeg=rule.mode==='directed'?directedDeg:shortestDeg;
    if(Object.hasOwn(rule,'targetDeg')){
      distanceToTargetDeg=rule.mode==='directed'?short(comparedAngleDeg-rule.targetDeg):Math.abs(comparedAngleDeg-rule.targetDeg);
      angleMatch=distanceToTargetDeg<=rule.toleranceDeg+EPS;
    }else{
      const value=comparedAngleDeg,lo=rule.minDeg,hi=rule.maxDeg;
      angleMatch=lo<=hi?(value>=lo-EPS&&value<=hi+EPS):(value>=lo-EPS||value<=hi+EPS);
      if(rule.mode==='directed'&&hi===360&&value<=EPS)angleMatch=true;
    }
  }
  const checks=[angleMatch,rashiMatch].filter(x=>x!==null);
  const matched=checks.length?(c.matchMode==='all'?checks.every(Boolean):checks.some(Boolean)):null;
  return {from:a.id,to:b.id,fromLongitudeDegrees:a.longitudeDegrees,toLongitudeDegrees:b.longitudeDegrees,
    fromRashi,toRashi,rashiOffset,directedDeg,shortestDeg,comparedAngleDeg,distanceToTargetDeg,angleMatch,rashiMatch,matched};
}
/** From a reference to each target, or all pairs in input order.
 * Rashi counting is inclusive (same=1, opposite=7). No degree-range default.
 */
export function grahaRelations(input){
  checkedObject(input,'input',['positions','referenceId','angle','rashiOffsets','matchMode']);
  const positions=validatePositions(input.positions),c=criteria(input);
  const pairs=makePairs(positions,input.referenceId).map(([a,b])=>compare(a,b,c));
  return {criteria:c,pairs,matches:pairs.filter(p=>p.matched===true),
    allMatched:pairs.every(p=>p.matched===true),anyMatched:pairs.some(p=>p.matched===true)};
}

/** Scan a caller-defined time axis for predicate changes. The input provider
 * must return the same ordered IDs at every time. Boundaries are observed
 * matching/nonmatching samples, not guaranteed mathematical roots. Short
 * windows between samples may be missed; reduce sampleStepMs accordingly.
 */
export function findGrahaRelationWindows(input){
  checkedObject(input,'input',['positionsAt','startMs','endMs','sampleStepMs','boundaryResolutionMs','maxEvaluations','referenceId','angle','rashiOffsets','matchMode']);
  const {positionsAt,startMs,endMs,sampleStepMs,referenceId}=input;
  if(typeof positionsAt!=='function')throw new Error('positionsAt must be a function');
  for(const [n,v] of Object.entries({startMs,endMs,sampleStepMs}))assertInteger(n,v,{min:n==='sampleStepMs'?1:-8640000000000000,max:8640000000000000});
  if(endMs<=startMs||!Number.isSafeInteger(endMs-startMs))throw new Error('Invalid time range');
  const resolution=input.boundaryResolutionMs??Math.min(60000,sampleStepMs);
  const maxEvaluations=input.maxEvaluations??200000;
  assertInteger('boundaryResolutionMs',resolution,{min:1,max:sampleStepMs});
  assertInteger('maxEvaluations',maxEvaluations,{min:2,max:1000000});
  const c=criteria(input);
  if(c.angle===null&&c.rashiOffsets===null)throw new Error('At least one match criterion is required');
  const cache=new Map();let ids;
  function at(ms){
    if(cache.has(ms))return cache.get(ms);
    if(cache.size>=maxEvaluations)throw new Error('maxEvaluations exceeded; narrow range or increase sample step');
    const ps=validatePositions(positionsAt(ms));
    const nextIds=ps.map(p=>p.id);
    if(ids&&(ids.length!==nextIds.length||ids.some((id,i)=>id!==nextIds[i])))throw new Error('positionsAt IDs/order changed');
    ids??=nextIds;
    const pairs=makePairs(ps,referenceId).map(([a,b])=>compare(a,b,c));
    cache.set(ms,pairs);
    return pairs;
  }
  const first=at(startMs),active=first.map(p=>p.matched?{startMs,startClipped:true,entryBracket:null,startRelation:p}:null),windows=[];
  const close=(i,end,relation,exitBracket,endClipped)=>{
    const a=active[i];if(!a)throw new Error('Inconsistent window state');
    windows.push({from:relation.from,to:relation.to,...a,endMs:end,endClipped,exitBracket,endRelation:relation});
    active[i]=null;
  };
  let previousMs=startMs,previous=first,sampleCount=1;
  while(previousMs<endMs){
    const currentMs=previousMs+Math.min(sampleStepMs,endMs-previousMs),current=at(currentMs);
    sampleCount++;
    for(let i=0;i<current.length;i++){
      if(previous[i].matched===current[i].matched)continue;
      let lo=previousMs,hi=currentMs;const leftMatch=previous[i].matched;
      while(hi-lo>resolution){
        const mid=lo+Math.floor((hi-lo)/2);
        if(at(mid)[i].matched===leftMatch)lo=mid;else hi=mid;
      }
      if(current[i].matched)active[i]={startMs:hi,startClipped:false,entryBracket:{nonmatchingMs:lo,matchingMs:hi},startRelation:at(hi)[i]};
      else close(i,lo,at(lo)[i],{matchingMs:lo,nonmatchingMs:hi},false);
    }
    previousMs=currentMs;previous=current;
  }
  for(let i=0;i<previous.length;i++)if(active[i])close(i,endMs,previous[i],null,true);
  windows.sort((a,b)=>a.startMs-b.startMs||a.endMs-b.endMs);
  return {criteria:c,startMs,endMs,sampleStepMs,boundaryResolutionMs:resolution,sampleCount,evaluations:cache.size,
    method:'sampled predicates, transition brackets refined by bisection; shorter unobserved windows may be missed',windows};
}
