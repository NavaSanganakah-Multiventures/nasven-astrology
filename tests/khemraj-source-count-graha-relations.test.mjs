import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceCountGrahaRelationWindowsKhemraj as scan,sourceCountGrahaRelationsKhemraj as compare} from '../src/api/source-count-graha-relations-khemraj.mjs';
import {ishtaCountDayKhemraj} from '../src/api/ishta-day-khemraj.mjs';

// p84 source sample (636/9, 2291p), p80–81 Tara and p57–61 lagna.
// Comparison arithmetic is Director utility; no independent printed graha
// relation event is claimed. Day637 below is explicit synthetic next count.
const day={shaka:1542,ahargana:636,chakra:9,expectedVaraIndex:2,measuredPalabha:5.75,signedYojana:-64};
const next={...day,ahargana:637,expectedVaraIndex:3};
const base={sourceDays:[day],startOffsetPala:2291,endOffsetPala:2360,planets:['surya','chandra','guru','mangala'],
  referenceId:'surya',sampleStepPala:30,rashiOffsets:[1,2,3,4,5,6,7,8,9,10,11,12]};
test('explicit p84 count/time: relation positions equal source ishta, no civil timestamps',()=>{
  const r=scan(base),chart=ishtaCountDayKhemraj({...day,ishtaPala:2291});
  assert.deepEqual(chart.grahas.surya.dms,{rashi:8,amsha:0,kala:9,vikala:26});
  assert.deepEqual(chart.grahas.chandra.dms,{rashi:1,amsha:29,kala:36,vikala:6});
  assert.equal(r.windows.length,3);
  for(const w of r.windows){
    assert.equal(w.start.offsetPala,2291);
    assert.equal(w.start.ishtaPala,2291);
    assert.equal(w.start.ahargana,636);
    assert.equal(w.startRelation.fromLongitudeDegrees,chart.grahas.surya.deg);
    assert.equal(w.startRelation.toLongitudeDegrees,chart.grahas[w.to].deg);
    assert.equal(w.startClipped,true);
    assert.equal(w.end.offsetPala,2360);
    assert.equal(w.endClipped,true);
  }
  assert.equal(r.grahaReferences.chandra,chart.grahas.chandra.reference);
  assert.equal(r.sourceDayCount,1);
  assert.doesNotMatch(JSON.stringify(r),/"[^"]*Ms":/);
});
test('explicit adjacent count boundary, fixed position, separate angle/sign predicates',()=>{
  const r=scan({...base,sourceDays:[day,next],startOffsetPala:3598,endOffsetPala:3602,
    planets:['guru','mangala'],referenceId:'guru',fixedPositions:{guru:210,mangala:30},
    angle:{targetDeg:180,toleranceDeg:0},rashiOffsets:[7],sampleStepPala:3});
  assert.equal(r.windows.length,1);
  const [w]=r.windows;
  assert.deepEqual(w.start,{offsetPala:3598,dayIndex:0,shaka:1542,chakra:9,ahargana:636,ishtaPala:3598});
  assert.deepEqual(w.end,{offsetPala:3602,dayIndex:1,shaka:1542,chakra:9,ahargana:637,ishtaPala:2});
  assert.equal(w.startRelation.angleMatch,true);
  assert.equal(w.endRelation.rashiMatch,true);
  assert.equal(r.grahaReferences.guru,'caller-supplied fixed longitude');
  assert.equal(r.preflightEvaluations,2);
});
test('sample transition is bracketed to integer pala and agrees at endpoints',()=>{
  const at=p=>ishtaCountDayKhemraj({...day,ishtaPala:p}).grahas.chandra.deg;
  const middle=at(2000);
  const r=scan({...base,startOffsetPala:1900,endOffsetPala:2100,planets:['surya','chandra'],referenceId:'surya',
    fixedPositions:{surya:middle},rashiOffsets:undefined,angle:{targetDeg:0,toleranceDeg:0.1},sampleStepPala:5});
  const [w]=r.windows;
  assert.ok(w&&!w.startClipped&&!w.endClipped);
  assert.equal(w.entryBracket.matching.offsetPala-w.entryBracket.nonmatching.offsetPala,1);
  assert.equal(w.exitBracket.nonmatching.offsetPala-w.exitBracket.matching.offsetPala,1);
  assert.ok(w.startRelation.angleMatch&&w.endRelation.angleMatch);
});
test('reject missing count, bad weekday, skipped day, Shaka rollover and calendar substitutions',()=>{
  assert.throws(()=>scan({...base,sourceDays:[{...day,ahargana:undefined}]}));
  assert.throws(()=>scan({...base,sourceDays:[{...day,expectedVaraIndex:0}]}),/weekday/);
  assert.throws(()=>scan({...base,sourceDays:[day,{...next,ahargana:638}],endOffsetPala:3601}),/Consecutive/);
  assert.throws(()=>scan({...base,sourceDays:[day,{...next,shaka:1543}],endOffsetPala:3601}),/Consecutive/);
  assert.throws(()=>scan({...base,sourceDays:[{...day,dateISO:'2000-01-01'}]}),/Unsupported/);
  assert.throws(()=>scan({...base,endOffsetPala:3600}),/endOffsetPala/);
  assert.throws(()=>scan({...base,planets:['guru',,'mangala']}),/distinct/);
  assert.throws(()=>scan({...base,angle:undefined,rashiOffsets:undefined}),/criterion/);
});

test('all nine grahas yield 36 ordered combinations at the printed source instant',()=>{
  const ids=['surya','chandra','mangala','budha','guru','shukra','shani','rahu','ketu'];
  const r=scan({...base,planets:ids,referenceId:undefined,endOffsetPala:2292});
  const chart=ishtaCountDayKhemraj({...day,ishtaPala:2291});
  assert.equal(r.windows.length,36);
  for(const w of r.windows){
    assert.ok(ids.indexOf(w.from)<ids.indexOf(w.to));
    assert.equal(w.startRelation.fromLongitudeDegrees,chart.grahas[w.from].deg);
    assert.equal(w.startRelation.toLongitudeDegrees,chart.grahas[w.to].deg);
  }
});

test('one explicit source count/ishta compares all nine grahas and matches scan instant',()=>{
  const sourceInput={...day,ishtaPala:2291};
  const ids=['surya','chandra','mangala','budha','guru','shukra','shani','rahu','ketu'];
  const r=compare({sourceInput,planets:ids});
  const chart=ishtaCountDayKhemraj(sourceInput);
  assert.equal(r.pairs.length,36);
  assert.equal(r.ishtaPala,2291);
  assert.equal(r.day.ahargana,636);
  for(const pair of r.pairs){
    assert.equal(pair.matched,null);
    assert.equal(pair.fromLongitudeDegrees,chart.grahas[pair.from].deg);
    assert.equal(pair.toLongitudeDegrees,chart.grahas[pair.to].deg);
  }
  const fixed={planets:['guru','mangala'],referenceId:'guru',fixedPositions:{guru:210,mangala:30},
    angle:{targetDeg:180},rashiOffsets:[7],matchMode:'all'};
  const hit=compare({sourceInput,...fixed});
  assert.equal(hit.matches.length,1);
  assert.equal(hit.grahaReferences.guru,'caller-supplied fixed longitude');
  assert.deepEqual(hit.pairs[0],scan({...base,...fixed}).windows[0].startRelation);
  assert.throws(()=>compare({sourceInput:{...sourceInput,date:'2000-01-01'},planets:ids}),/Unsupported input/);
  assert.throws(()=>compare({sourceInput,planets:['guru','mangala'],fixedPositions:{rahu:10}}),/not selected/);
});

test('source scan validates sampling/refinement budget before expensive day preflight',()=>{
  for(const v of [0,1.5,3601,NaN])assert.throws(()=>scan({...base,sampleStepPala:v}),/sampleStepPala/);
  for(const v of [0,1.5,31])assert.throws(()=>scan({...base,boundaryResolutionPala:v}),/boundaryResolutionPala/);
  for(const v of [1,2.5,1000001])assert.throws(()=>scan({...base,maxEvaluations:v}),/maxEvaluations/);
  // 70 pala inclusive at step30 needs 4 grid points, independently of matches.
  assert.throws(()=>scan({...base,maxEvaluations:3}),/minimum sample grid/);
  const constant={...base,planets:['guru','mangala'],referenceId:'guru',fixedPositions:{guru:210,mangala:30},rashiOffsets:[7]};
  const r=scan({...constant,maxEvaluations:4});
  assert.equal(r.sampleCount,4);assert.equal(r.evaluations,4);
  // Even when the grid fits, bisection of real transitions can exhaust the budget.
  const mid=ishtaCountDayKhemraj({...day,ishtaPala:2000}).grahas.chandra.deg;
  assert.throws(()=>scan({...base,startOffsetPala:1900,endOffsetPala:2100,planets:['surya','chandra'],referenceId:'surya',
    fixedPositions:{surya:mid},rashiOffsets:undefined,angle:{targetDeg:0,toleranceDeg:0.1},sampleStepPala:5,maxEvaluations:41}),/maxEvaluations exceeded/);
});
test('source relation selection and full supplied-day range validation',()=>{
  for(const fixed of [NaN,Infinity,-1,360]){
    assert.throws(()=>scan({...base,fixedPositions:{guru:fixed}}),/fixed longitude/i);
    assert.throws(()=>compare({sourceInput:{...day,ishtaPala:2291},planets:['guru','mangala'],fixedPositions:{guru:fixed}}),/fixed longitude/i);
  }
  assert.throws(()=>scan({...base,planets:['guru','not-a-graha']}),/distinct/);
  const two={...base,sourceDays:[day,next],startOffsetPala:3598,endOffsetPala:3602};
  assert.throws(()=>scan({...two,startOffsetPala:3600}),/startOffsetPala/);
  assert.throws(()=>scan({...two,endOffsetPala:3599}),/endOffsetPala/);
  assert.throws(()=>scan({...two,endOffsetPala:7200}),/endOffsetPala/);
  const fixed={planets:['guru','mangala'],referenceId:'guru',fixedPositions:{guru:210,mangala:30},rashiOffsets:[7],angle:{targetDeg:90}};
  assert.equal(scan({...base,...fixed,matchMode:'all'}).windows.length,0);
  const any=scan({...base,...fixed,matchMode:'any'}).windows[0];
  assert.equal(any.startRelation.rashiMatch,true);assert.equal(any.startRelation.angleMatch,false);
  assert.deepEqual(any.startRelation,compare({sourceInput:{...day,ishtaPala:2291},...fixed,matchMode:'any'}).pairs[0]);
});
