import test from 'node:test';
import assert from 'node:assert/strict';
import {experimentalDateGrahaRelationWindowsKhemraj as search} from '../src/api/experimental-date-graha-relations-khemraj.mjs';
import {experimentalDateIshtaDayKhemraj as source} from '../src/api/experimental-date-ishta-day-khemraj.mjs';
import {experimentalDateTaraRelationWindowsKhemraj as taraSearch} from '../src/api/experimental-date-tara-relations-khemraj.mjs';
import {grahaRelations} from '../src/api/graha-relations.mjs';

const grahas=['surya','chandra','mangala','budha','guru','shukra','shani','rahu','ketu'];
const allRashis=[1,2,3,4,5,6,7,8,9,10,11,12];
// Same generic source input as the date-ishta composition regression.
// Khemraj pp80–84 mean movement/luminary corrections, pp57–61 lagna;
// not an independent printed Gregorian date or civil instant.
const location={shaka:1948,measuredPalabha:5.75,signedYojana:-64};
const base={startDate:'2027-01-19',endDate:'2027-01-19',planets:grahas,
  sourceInputsAt:()=>location,experimentalCalendar:true,sampleStepPala:900};

function directAt(ms,sourceInputsAt=base.sourceInputsAt){
  const dateISO=new Date(ms).toISOString().slice(0,10);
  const p=(ms-Date.parse(dateISO+'T00:00:00.000Z'))/24000;
  return source({dateISO,ishtaGhati:Math.floor(p/60),ishtaPal:p%60,
    ...sourceInputsAt(dateISO),experimentalCalendar:true});
}
function relationAt(ms,ids,criteria,sourceInputsAt=base.sourceInputsAt,fixed={}){
  const g=directAt(ms,sourceInputsAt).sourceResult.grahas;
  return grahaRelations({positions:ids.map(id=>({id,longitudeDegrees:Object.hasOwn(fixed,id)?fixed[id]:g[id].deg})),...criteria}).pairs;
}

test('all nine source grahas: all 36 ordered pair endpoints equal the source adapter, with distinct source references',()=>{
  const called=[];
  const r=search({...base,sourceInputsAt:dateISO=>{called.push(dateISO);return location;},rashiOffsets:allRashis});
  assert.equal(r.provisional,true);
  assert.match(r.timeConvention,/not civil UTC\/IST/);
  assert.match(r.scope,/not a verified common civil instant/);
  assert.equal(r.sourceInputDateCount,1);
  assert.deepEqual(called,['2027-01-19']);
  assert.equal(r.windows.length,36);
  const start=relationAt(r.startMs,grahas,{rashiOffsets:allRashis});
  const end=relationAt(r.endMs,grahas,{rashiOffsets:allRashis});
  for(const [i,w] of r.windows.entries()){
    assert.equal(w.startClipped,true);assert.equal(w.endClipped,true);
    assert.equal(w.start.dateISO,'2027-01-19');assert.equal(w.start.ishtaPala,0);
    assert.equal(w.end.dateISO,'2027-01-19');assert.ok(w.end.ishtaPala<3600);
    assert.deepEqual(w.startRelation,start[i]);assert.deepEqual(w.endRelation,end[i]);
  }
  const direct=directAt(r.startMs).sourceResult.grahas;
  assert.deepEqual(r.grahaReferences,Object.fromEntries(grahas.map(id=>[id,direct[id].reference])));
  const node=r.windows.find(w=>w.from==='rahu'&&w.to==='ketu');
  assert.equal(node.startRelation.rashiOffset,7);
  assert.ok(Math.abs(node.endRelation.shortestDeg-180)<1e-9);
  assert.notEqual(r.grahaReferences.surya,r.grahaReferences.guru);
});

test('source-day boundary, per-date inputs and bisection: caller value cached once and snapshotted',()=>{
  const calls=[],mutable={...location};
  const inputs=dateISO=>dateISO==='2027-01-19'?location:{...location,measuredPalabha:5.5,signedYojana:0};
  const sourceInputsAt=dateISO=>{calls.push(dateISO);Object.assign(mutable,inputs(dateISO));return mutable;};
  const planets=['surya','chandra'];
  const angle={mode:'directed',minDeg:140,maxDeg:155},criteria={referenceId:'surya',angle};
  const r=search({...base,endDate:'2027-01-20',planets,sourceInputsAt,sampleStepPala:3600,...criteria});
  assert.deepEqual(calls,['2027-01-19','2027-01-20']);
  assert.equal(r.sourceInputDateCount,2);
  assert.equal(r.windows.length,1);
  const w=r.windows[0];
  assert.equal(w.start.dateISO,'2027-01-19');
  assert.equal(w.end.dateISO,'2027-01-20');
  assert.equal(w.startClipped,false);assert.equal(w.endClipped,false);
  const direct=ms=>relationAt(ms,planets,criteria,inputs)[0];
  assert.deepEqual(w.startRelation,direct(w.startMs));
  assert.deepEqual(w.endRelation,direct(w.endMs));
  assert.equal(direct(w.entryBracket.nonmatchingMs).matched,false);
  assert.equal(direct(w.entryBracket.matchingMs).matched,true);
  assert.equal(direct(w.exitBracket.matchingMs).matched,true);
  assert.equal(direct(w.exitBracket.nonmatchingMs).matched,false);
  assert.ok(w.entryBracket.matchingMs-w.entryBracket.nonmatchingMs<=24000);
  assert.ok(w.exitBracket.nonmatchingMs-w.exitBracket.matchingMs<=24000);
  assert.equal(r.endMs-Date.parse('2027-01-20T00:00:00.000Z'),86400000-1);
});

test('restrictive multi-day nine-graha search finds only actual matching transition windows',()=>{
  const criteria={referenceId:'guru',angle:{mode:'shortest',targetDeg:180,toleranceDeg:5},rashiOffsets:[7],matchMode:'all'};
  const r=search({...base,endDate:'2027-02-19',sampleStepPala:150,...criteria});
  assert.equal(r.sourceInputDateCount,32);
  assert.deepEqual(r.windows.map(w=>[w.from,w.to,w.start.dateISO,w.end.dateISO]),[
    ['guru','budha','2027-01-28','2027-02-04'],
    ['guru','chandra','2027-02-07','2027-02-07'],
    ['guru','surya','2027-02-13','2027-02-18']
  ]);
  for(const w of r.windows){
    assert.equal(w.startClipped,false);assert.equal(w.endClipped,false);
    const direct=ms=>relationAt(ms,grahas,criteria).find(p=>p.from===w.from&&p.to===w.to);
    assert.deepEqual(w.startRelation,direct(w.startMs));
    assert.deepEqual(w.endRelation,direct(w.endMs));
    assert.equal(direct(w.entryBracket.nonmatchingMs).matched,false);
    assert.equal(direct(w.entryBracket.matchingMs).matched,true);
    assert.equal(direct(w.exitBracket.matchingMs).matched,true);
    assert.equal(direct(w.exitBracket.nonmatchingMs).matched,false);
    assert.ok(w.entryBracket.matchingMs-w.entryBracket.nonmatchingMs<=24000);
    assert.ok(w.exitBracket.nonmatchingMs-w.exitBracket.matchingMs<=24000);
  }
});

test('angle-only criteria permit omitted rashi offsets, while no criteria is invalid',()=>{
  const planets=['rahu','ketu'],angle={targetDeg:180,toleranceDeg:1};
  const r=search({...base,planets,angle});
  assert.equal(r.criteria.rashiOffsets,null);
  assert.equal(r.windows.length,1);
  assert.equal(r.windows[0].startRelation.rashiMatch,null);
  assert.equal(r.windows[0].endRelation.matched,true);
  assert.throws(()=>search({...base,planets}),/criterion/);
});

test('fixed reference and multiple transit/fixed targets use generic criteria, not a second local correction',()=>{
  const planets=['guru','surya','chandra','rahu','ketu'],fixedPositions={guru:210,chandra:180};
  const criteria={referenceId:'guru',rashiOffsets:allRashis,angle:{targetDeg:180,toleranceDeg:1},matchMode:'any'};
  const r=search({...base,planets,fixedPositions,...criteria});
  assert.equal(r.windows.length,4);
  const expected=relationAt(r.startMs,planets,criteria,base.sourceInputsAt,fixedPositions);
  const expectedEnd=relationAt(r.endMs,planets,criteria,base.sourceInputsAt,fixedPositions);
  for(const [i,w] of r.windows.entries()){
    assert.deepEqual(w.startRelation,expected[i]);assert.deepEqual(w.endRelation,expectedEnd[i]);
    assert.equal(w.startRelation.fromLongitudeDegrees,210);assert.equal(w.endRelation.fromLongitudeDegrees,210);
  }
  assert.equal(r.windows.find(w=>w.to==='chandra').endRelation.toLongitudeDegrees,180);
  assert.equal(r.grahaReferences.chandra,'caller-supplied fixed longitude');
  assert.equal(r.grahaReferences.guru,'caller-supplied fixed longitude');
  assert.equal(r.grahaReferences.rahu,directAt(r.startMs).sourceResult.grahas.rahu.reference);
});

test('five-Tara search stays compatible: same original transit results and labels',()=>{
  const oldInput={startDate:base.startDate,endDate:'2027-01-20',planets:['guru','mangala','shukra','shani','budha'],
    referenceId:'guru',rashiOffsets:allRashis,experimentalCalendar:true,sampleStepPala:900};
  const old=taraSearch(oldInput);
  const r=search({...oldInput,sourceInputsAt:base.sourceInputsAt});
  assert.deepEqual(r.windows,old.windows);
  assert.equal(r.sampleCount,old.sampleCount);
  assert.equal(r.evaluations,old.evaluations);
});

test('reject missing or incompatible local/day inputs, invalid labels, IDs, ranges and fixed positions',()=>{
  const valid={...base,rashiOffsets:[7]};
  for(const o of [
    {sourceInputsAt:undefined},{sourceInputsAt:async()=>location},{sourceInputsAt:()=>null},
    {sourceInputsAt:()=>({...location,shaka:1937})},{sourceInputsAt:()=>({...location,shaka:1948.5})},
    {sourceInputsAt:()=>({...location,measuredPalabha:NaN})},{sourceInputsAt:()=>({shaka:1948,measuredPalabha:5.75})},
    {sourceInputsAt:()=>({...location,signedYojana:'-64'})},{sourceInputsAt:()=>({...location,localCharaShift:92})},
    {startDate:'2027-02-29'},{startDate:'2027-01-19T00:00:00+05:30'},{endDate:'2027-01-18'},
    {experimentalCalendar:false},{experimentalCalendar:1},{planets:['guru','guru']},{planets:['guru','lagna']},{planets:['guru']},
    {fixedPositions:{unknown:10}},{fixedPositions:{guru:360}},{fixedPositions:{guru:NaN}},
    {sampleStepPala:0},{sampleStepPala:3601},{sampleStepPala:1.5},{sampleStepPala:10,boundaryResolutionPala:11},
    {rashiOffsets:[7,7]},{rashiOffsets:[13]},{referenceId:'unknown'},{maxEvaluations:2},{timezone:'Asia/Kolkata'},
    {endDate:'2027-01-20',sourceInputsAt:date=>date==='2027-01-19'?location:undefined}
  ])assert.throws(()=>search({...valid,...o}),undefined,JSON.stringify(o));
});
