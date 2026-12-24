import test from 'node:test';
import assert from 'node:assert/strict';
import {experimentalCivilGrahaRelationWindowsKhemraj as search} from '../src/api/experimental-civil-graha-relations-khemraj.mjs';
import {experimentalCivilIshtaDayKhemraj as chart} from '../src/api/experimental-civil-ishta-day-khemraj.mjs';
import {grahaRelations} from '../src/api/graha-relations.mjs';

// Synthetic sunrise clock fixtures; not observed or independently verified
// civil astronomical dates. Source elapsed-ishta convention: pp24,57,60–61.
const common={shaka:1948,measuredPalabha:5.75,signedYojana:-64};
const first={...common,dateISO:'2027-01-19',sunriseISO:'2027-01-19T06:00:00+05:30'};
const second={...common,dateISO:'2027-01-20',sunriseISO:'2027-01-20T05:59:00+05:30'};
const terminal='2027-01-21T05:59:00+05:30';
const base={startISO:'2027-01-19T07:00:00+05:30',endISO:'2027-01-19T19:00:00+05:30',
  sourceDays:[first],nextSunriseISO:second.sunriseISO,planets:['surya','chandra'],angle:{minDeg:0,maxDeg:180},
  sampleStepMs:3600000,boundaryResolutionMs:1000,experimentalCalendar:true};
function direct(label,ids,fixed={}){
  const day=label.sourceDateISO===first.dateISO?first:second;
  const nextSunriseISO=day===first?second.sunriseISO:terminal;
  const r=chart({...day,instantISO:label.instantISO,nextSunriseISO,experimentalCalendar:true});
  assert.equal(label.ishtaGhati,r.ishtaGhati);assert.equal(label.ishtaPal,r.ishtaPal);assert.equal(label.ishtaPala,r.ishtaPala);
  return ids.map(id=>({id,longitudeDegrees:Object.hasOwn(fixed,id)?fixed[id]:r.sourceResult.grahas[id].deg}));
}

test('fixed-offset relation search retains one source day across local midnight and starts new source day at next sunrise',()=>{
  const args={...base,sourceDays:[first,second],nextSunriseISO:terminal,
    startISO:'2027-01-19T23:00:00+05:30',endISO:'2027-01-20T06:30:00+05:30',
    planets:['surya','chandra','mangala','budha','guru','shukra','shani','rahu','ketu'],
    referenceId:'surya',sampleStepMs:3600000};
  const r=search(args);
  assert.equal(r.offsetMinutes,330);assert.equal(r.provisional,true);
  assert.equal(r.sourceDayCount,2);assert.equal(r.preflightEvaluations,2);
  assert.equal(r.windows.length,8);
  for(const w of r.windows){
    assert.equal(w.start.instantISO,'2027-01-19T23:00:00.000+05:30');
    assert.equal(w.end.instantISO,'2027-01-20T06:30:00.000+05:30');
    assert.equal(w.start.sourceDateISO,first.dateISO);assert.equal(w.end.sourceDateISO,second.dateISO);
    assert.equal(w.startClipped,true);assert.equal(w.endClipped,true);
    for(const [label,relation] of [[w.start,w.startRelation],[w.end,w.endRelation]]){
      const ps=direct(label,args.planets);
      assert.deepEqual(relation,grahaRelations({positions:ps,referenceId:'surya',angle:args.angle}).pairs.find(p=>p.to===w.to));
    }
  }
  const midnight=search({...base,startISO:'2027-01-20T00:00:00+05:30',endISO:'2027-01-20T00:01:00+05:30'});
  assert.equal(midnight.windows[0].start.sourceDateISO,first.dateISO);
  assert.equal(midnight.windows[0].start.ishtaPala,2700);
  const sunrise=search({...base,sourceDays:[second],nextSunriseISO:terminal,startISO:second.sunriseISO,
    endISO:'2027-01-20T06:00:00+05:30'});
  assert.equal(sunrise.windows[0].start.sourceDateISO,second.dateISO);
  assert.equal(sunrise.windows[0].start.ishtaPala,0);
});

test('actual restrictive angle with moving Moon and fixed natal longitude returns verified matching/nonmatching brackets',()=>{
  const fixedPositions={surya:52.2},angle={targetDeg:0,toleranceDeg:0.5},ids=['surya','chandra'];
  const r=search({...base,fixedPositions,angle,rashiOffsets:[1]});
  assert.equal(r.windows.length,1);const w=r.windows[0];
  assert.equal(w.startClipped,false);assert.equal(w.endClipped,false);
  assert.equal(r.grahaReferences.surya,'caller-supplied fixed longitude');
  assert.ok(w.start.instantISO>'2027-01-19T12:00'&&w.end.instantISO<'2027-01-19T14:00');
  for(const b of [w.entryBracket,w.exitBracket]){
    assert.ok(Math.abs(b.matchingMs-b.nonmatchingMs)<=1000);
    for(const [label,matched] of [[b.matching,true],[b.nonmatching,false]]){
      const positions=direct(label,ids,fixedPositions);
      assert.equal(grahaRelations({positions,angle,rashiOffsets:[1]}).pairs[0].matched,matched);
    }
  }
  assert.equal(w.startRelation.fromLongitudeDegrees,52.2);assert.equal(w.endRelation.fromLongitudeDegrees,52.2);
});

test('strict opposition/sign criterion uses source Rahu and Ketu, not fixed or interpolated axes',()=>{
  const r=search({...base,planets:['rahu','ketu'],angle:{targetDeg:180,toleranceDeg:0.001},rashiOffsets:[7]});
  assert.equal(r.windows.length,1);
  assert.ok(Math.abs(r.windows[0].startRelation.shortestDeg-180)<=1e-9);
  assert.equal(r.windows[0].endRelation.rashiOffset,7);
});

test('a longer-than-24-hour supplied span is accepted only before its unsupported tail; even unsampled tail causes rejection',()=>{
  const late={...second,sunriseISO:'2027-01-20T06:01:00+05:30'};
  const earlyRange=search({...base,nextSunriseISO:late.sunriseISO,endISO:'2027-01-20T05:59:59.999+05:30'});
  assert.ok(earlyRange.windows[0].end.ishtaPala<3600);
  assert.throws(()=>search({...base,nextSunriseISO:late.sunriseISO,endISO:'2027-01-20T06:00:00+05:30'}),/unsupported elapsed >=3600 pala tail/);
  // Coarse sample endpoints could otherwise jump across the gap.
  assert.throws(()=>search({...base,sourceDays:[first,late],nextSunriseISO:terminal,
    startISO:'2027-01-20T05:59:00+05:30',endISO:'2027-01-20T06:02:00+05:30'}),/unsupported elapsed >=3600 pala tail/);
  // A final day can also have a late closing sunrise, provided the requested
  // continuous range ends before that day's unsupported tail.
  const lateTerminal='2027-01-21T06:00:00+05:30';
  const finalRange={...base,sourceDays:[first,second],nextSunriseISO:lateTerminal,endISO:'2027-01-21T05:58:59.999+05:30'};
  const clipped=search(finalRange);
  assert.equal(clipped.windows[0].end.instantISO,finalRange.endISO);
  assert.equal(clipped.windows[0].end.sourceDateISO,second.dateISO);
  assert.ok(clipped.windows[0].end.ishtaPala<3600);
  assert.throws(()=>search({...finalRange,endISO:'2027-01-21T05:59:00+05:30'}),/unsupported elapsed >=3600 pala tail/);
});

test('coverage rejects nonconsecutive, reversed, extraneous, malformed, different-offset and insufficient sunrise inputs',()=>{
  for(const [overrides,err] of [
    [{startISO:'2027-01-19T05:59:59+05:30'},/startISO must lie/],
    [{endISO:second.sunriseISO},/endISO must lie/],
    [{sourceDays:[first,second]},/endISO must lie|consecutive/],
    [{sourceDays:[first,{...second,dateISO:'2027-01-21',sunriseISO:'2027-01-21T06:00+05:30'}],nextSunriseISO:'2027-01-22T06:00+05:30'},/consecutive/],
    [{sourceDays:[second,first]},/consecutive/],
    [{sourceDays:[{...first,dateISO:'2027-01-18'}]},/dateISO must match/],
    [{sourceDays:[{...first,sunriseISO:'2027-02-30T06:00+05:30'}]},/invalid Gregorian date/],
    [{sourceDays:[{...first,sunriseISO:'2027-01-19T06:00Z'}]},/same fixed UTC offset/],
    [{nextSunriseISO:'2027-01-20T06:00Z'},/same fixed UTC offset/],
    [{nextSunriseISO:null},/nextSunriseISO/],
    [{endISO:'2027-01-19T19:00Z'},/same fixed UTC offset/],
    [{sourceDays:[{...first,shaka:undefined}]},/shaka/],
    [{sourceDays:[{...first,latitude:23}]},/Unsupported source day field/],
    [{experimentalCalendar:false},/experimentalCalendar:true/],
    [{planets:['rahu','rahu']},/distinct/],
    [{planets:['rahu']},/at least two distinct/],
    [{fixedPositions:{rahu:12}},/Fixed position not selected: rahu/],
    [{referenceId:'rahu'},/Unknown referenceId/],
    [{sampleStepMs:0},/sampleStepMs/],
    [{sampleStepMs:86400001},/sampleStepMs/],
    [{sampleStepMs:1000,boundaryResolutionMs:1001},/boundaryResolutionMs/],
    [{boundaryResolutionMs:0},/boundaryResolutionMs/],
    [{endISO:base.startISO},/endISO must be after startISO/],
    [{sourceDays:[]},/sourceDays must contain 1 to 10000/],
    [{sourceDays:Array(10001).fill(first)},/sourceDays must contain 1 to 10000/],
    [{nextSunriseISO:first.sunriseISO},/consecutive local Gregorian dates/],
    [{nextSunriseISO:'2027-01-19T05:59:00+05:30'},/consecutive local Gregorian dates/],
    [{angle:undefined},/criterion/],
    [{maxEvaluations:2},/maxEvaluations/]
  ])assert.throws(()=>search({...base,...overrides}),err);
  const missing={...second};delete missing.signedYojana;
  assert.throws(()=>search({...base,sourceDays:[first,missing],nextSunriseISO:terminal,endISO:'2027-01-20T07:00+05:30'}),/explicitly supply/);
});

test('preflight validates source day input even if coarse scan skips its sunrise',()=>{
  const third={...common,dateISO:'2027-01-21',sunriseISO:terminal};
  assert.throws(()=>search({...base,startISO:'2027-01-19T23:00+05:30',endISO:'2027-01-21T07:00+05:30',
    sourceDays:[first,{...second,shaka:1937},third],nextSunriseISO:'2027-01-22T05:59+05:30',sampleStepMs:86400000}),/chakra|चक्र/);
});
