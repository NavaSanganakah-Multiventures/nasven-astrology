import test from 'node:test';
import assert from 'node:assert/strict';
import {grahaRelations as f,findGrahaRelationWindows as scan} from '../src/api/graha-relations.mjs';
import {experimentalDateTaraRelationWindowsKhemraj as sourceScan} from '../src/api/experimental-date-tara-relations-khemraj.mjs';
import {experimentalDatePanchataraKhemraj as source} from '../src/api/experimental-date-panchatara-khemraj.mjs';

const p=(id,longitudeDegrees)=>({id,longitudeDegrees});
const pair=[p('guru',210),p('mangala',30)];
test('inclusive seventh rashi and actual angles are separate, all/any selectable',()=>{
 const positions=[p('guru',209),p('mangala',1),p('shani',31)];
 const r=f({positions,referenceId:'guru',rashiOffsets:[7],angle:{targetDeg:180,toleranceDeg:5}});
 assert.equal(r.pairs.length,2);assert.equal(r.pairs[0].rashiOffset,7);
 assert.equal(r.pairs[0].shortestDeg,152);assert.equal(r.pairs[0].rashiMatch,true);
 assert.equal(r.pairs[0].angleMatch,false);assert.equal(r.pairs[0].matched,false);
 assert.equal(r.pairs[1].rashiOffset,8);assert.equal(r.pairs[1].angleMatch,true);
 assert.equal(r.pairs[1].matched,false);
 assert.equal(f({positions,referenceId:'guru',rashiOffsets:[7],angle:{targetDeg:180,toleranceDeg:5},matchMode:'any'}).allMatched,true);
 assert.equal(f({positions:pair,rashiOffsets:[7],angle:{targetDeg:180}}).matches.length,1);
 assert.equal(f({positions,referenceId:'guru'}).pairs[0].matched,null);
});
test('directed count, shortest distance, wrap-around range and target tolerance',()=>{
 const positions=[p('a',359),p('b',1),p('c',350)];
 const r=f({positions,referenceId:'a',angle:{mode:'directed',minDeg:350,maxDeg:5}});
 assert.equal(r.pairs[0].directedDeg,2);assert.equal(r.pairs[0].shortestDeg,2);
 assert.equal(r.pairs[0].rashiOffset,2);assert.equal(r.pairs[1].rashiOffset,1);
 assert.equal(r.pairs[1].directedDeg,351);assert.equal(r.allMatched,true);
 assert.equal(f({positions:[p('a',1),p('b',359)],angle:{mode:'directed',targetDeg:0,toleranceDeg:2}}).matches.length,1);
 assert.equal(f({positions:[p('a',1),p('b',359)],angle:{minDeg:1,maxDeg:2}}).matches.length,1);
 assert.equal(f({positions}).pairs.length,3);
});
test('validate malformed positions, criteria and reference',()=>{
 for(const x of [[p('x',NaN),p('b',1)],[p('x',360),p('b',1)],[p('x',10),p('x',20)]])assert.throws(()=>f({positions:x}));
 for(const angle of [{targetDeg:181},{mode:'directed',targetDeg:360},{minDeg:30,maxDeg:20},{targetDeg:90,minDeg:80,maxDeg:90},{targetDeg:90,toleranceDeg:-1}])assert.throws(()=>f({positions:pair,angle}));
 for(const rashiOffsets of [[0],[13],[1.5],[1,1],[]])assert.throws(()=>f({positions:pair,rashiOffsets}));
 assert.throws(()=>f({positions:pair,referenceId:'unknown'}));
});
test('multiple pairs, repeated windows, bracket precision and clipped range',()=>{
 const positionsAt=ms=>[p('a',0),p('b',(ms>=100&&ms<300)||(ms>=600&&ms<800)?180:170),p('c',180)];
 const x=scan({positionsAt,startMs:0,endMs:1000,sampleStepMs:70,boundaryResolutionMs:1,referenceId:'a',angle:{targetDeg:180,toleranceDeg:1}});
 assert.equal(x.windows.length,3);
 const b=x.windows.filter(w=>w.to==='b'),c=x.windows.find(w=>w.to==='c');
 assert.deepEqual(b.map(w=>[w.startMs,w.endMs]),[[100,299],[600,799]]);
 assert.deepEqual(b[0].entryBracket,{nonmatchingMs:99,matchingMs:100});
 assert.deepEqual(b[0].exitBracket,{matchingMs:299,nonmatchingMs:300});
 assert.equal(c.startClipped,true);assert.equal(c.endClipped,true);assert.equal(c.endMs,1000);
 assert.equal(x.sampleCount,16);
});
test('search rejects missing criterion, unstable IDs and over-budget search',()=>{
 const input={positionsAt:()=>pair,startMs:0,endMs:1000,sampleStepMs:100,boundaryResolutionMs:1};
 assert.throws(()=>scan(input),/criterion/);
 assert.throws(()=>scan({...input,rashiOffsets:[7],maxEvaluations:2}),/maxEvaluations/);
 assert.throws(()=>scan({...input,positionsAt:t=>t===0?pair:[p('mangala',0),p('guru',180)],rashiOffsets:[7]}),/IDs\/order/);
});
test('source search uses same original Tara positions at explicit date and source ishta, fixed reference optional',()=>{
 const r=source({dateISO:'2027-01-19',ishtaGhati:0,ishtaPal:0,experimentalCalendar:true});
 const base={startDate:'2027-01-19',endDate:'2027-01-19',planets:['guru','mangala'],referenceId:'guru',experimentalCalendar:true,sampleStepPala:900};
 const query=sourceScan({...base,rashiOffsets:[1,2,3,4,5,6,7,8,9,10,11,12]});
 assert.equal(query.provisional,true);assert.equal(query.windows.length,1);
 assert.equal(query.windows[0].start.dateISO,'2027-01-19');
 assert.equal(query.windows[0].startRelation.fromLongitudeDegrees,r.sourceResult.planets.guru.deg);
 assert.equal(query.windows[0].startRelation.toLongitudeDegrees,r.sourceResult.planets.mangala.deg);
 assert.equal(query.windows[0].end.dateISO,'2027-01-19');
 assert.ok(query.windows[0].end.ishtaPala<3600);
 const fixed=sourceScan({...base,fixedPositions:{guru:210},rashiOffsets:[1,2,3,4,5,6,7,8,9,10,11,12]});
 assert.equal(fixed.windows[0].startRelation.fromLongitudeDegrees,210);
 assert.equal(fixed.windows[0].endRelation.fromLongitudeDegrees,210);
 assert.throws(()=>sourceScan({...base,endDate:'2027-01-18',rashiOffsets:[7]}));
 assert.throws(()=>sourceScan({...base,experimentalCalendar:false,rashiOffsets:[7]}));
});

test('source search across months detects repeated moving guru–mangala seventh-sign windows',()=>{
 const r=sourceScan({startDate:'2001-02-01',endDate:'2001-10-31',planets:['guru','mangala'],referenceId:'guru',rashiOffsets:[7],experimentalCalendar:true,sampleStepPala:300});
 assert.deepEqual(r.windows.map(w=>[w.start.dateISO,w.end.dateISO]),[
  ['2001-02-09','2001-04-15'],['2001-06-11','2001-06-30'],['2001-08-06','2001-10-12']
 ]);
 for(const w of r.windows){
  assert.equal(w.startRelation.rashiOffset,7);assert.equal(w.endRelation.rashiOffset,7);
  assert.ok(w.entryBracket.matchingMs-w.entryBracket.nonmatchingMs<=24000);
  assert.ok(w.exitBracket.nonmatchingMs-w.exitBracket.matchingMs<=24000);
 }
});
