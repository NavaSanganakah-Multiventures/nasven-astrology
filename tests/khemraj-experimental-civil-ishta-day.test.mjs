import test from 'node:test';
import assert from 'node:assert/strict';
import {experimentalCivilIshtaDayKhemraj as f} from '../src/api/experimental-civil-ishta-day-khemraj.mjs';
import {experimentalDateIshtaDayKhemraj as direct} from '../src/api/experimental-date-ishta-day-khemraj.mjs';

const source={dateISO:'2027-01-19',shaka:1948,measuredPalabha:5.75,signedYojana:-64,experimentalCalendar:true};
// Synthetic clock inputs: no birth details or astronomical sunrise claim.
const input={...source,sunriseISO:'2027-01-19T06:00:00+05:30',instantISO:'2027-01-19T11:29:36+05:30'};

test('clock arithmetic produces explicit 824 pala and identical source chart',()=>{
  const r=f(input),d=direct({...source,ishtaGhati:13,ishtaPal:44});
  assert.equal(r.provisional,true);assert.equal(r.ishtaPala,824);
  assert.equal(r.civilClock.elapsedSeconds,19776);assert.equal(r.civilClock.offsetMinutes,330);
  assert.equal(r.civilClock.nextSunriseChecked,false);
  assert.equal(r.civilClock.nextSunriseISO,null); // output sentinel only, not accepted as input
  assert.deepEqual(r.sourceResult,d.sourceResult);assert.deepEqual(r.sourceInput,d.sourceInput);
  assert.equal(Object.keys(r.sourceResult.grahas).length,9);
  assert.deepEqual(r.sourceResult.grahas.shukra.dms,{rashi:7,amsha:18,kala:28,vikala:41});
});

test('printed p57 sunrise-relative 10 ghati 30 pala as synthetic elapsed clock time',()=>{
  // 630 pala × 24 seconds = 4h12m. This checks units, not historical civil timing.
  const r=f({...input,instantISO:'2027-01-19T10:12+05:30'});
  assert.equal(r.ishtaGhati,10);assert.equal(r.ishtaPal,30);assert.equal(r.ishtaPala,630);
  assert.deepEqual(r.sourceResult,direct({...source,ishtaGhati:10,ishtaPal:30}).sourceResult);
});

test('fractional pala and whole-millisecond precision propagate without rounding',()=>{
  const r=f({...input,instantISO:'2027-01-19T11:29:42+05:30'});
  assert.equal(r.ishtaPala,824.25);assert.equal(r.ishtaPal,44.25);
  assert.deepEqual(r.sourceResult,direct({...source,ishtaGhati:13,ishtaPal:44.25}).sourceResult);
  const ms=f({...input,instantISO:'2027-01-19T06:00:00.001+05:30'});
  assert.equal(ms.civilClock.elapsedMilliseconds,1);assert.equal(ms.ishtaPal,1/24000);
});

test('sunrise label remains local even if UTC date differs or target crosses midnight',()=>{
  const r=f({...input,sunriseISO:'2027-01-19T05:00:00+05:30',instantISO:'2027-01-19T05:00:00+05:30'});
  // UTC instant is Jan 18. Date label remains Jan 19.
  assert.equal(r.dateISO,'2027-01-19');assert.equal(r.ishtaPala,0);assert.equal(r.calendar.ahargana,373);
  const afterMidnight=f({...input,instantISO:'2027-01-20T05:36:00+05:30',nextSunriseISO:'2027-01-20T05:59:30+05:30'});
  // p61 uses a 59-ghati sunrise-relative late-night ishta.
  assert.equal(afterMidnight.ishtaPala,3540);assert.equal(afterMidnight.ishtaGhati,59);
  assert.equal(afterMidnight.dateISO,source.dateISO);assert.equal(afterMidnight.civilClock.nextSunriseChecked,true);
  assert.deepEqual(afterMidnight.sourceResult,direct({...source,ishtaGhati:59,ishtaPal:0}).sourceResult);
  // Z and +00:00 express the same fixed offset.
  const utc=f({...input,sunriseISO:'2027-01-19T06:00Z',instantISO:'2027-01-19T07:00+00:00'});
  assert.equal(utc.ishtaPala,150);assert.equal(utc.civilClock.offsetMinutes,0);
  const west=f({...input,sunriseISO:'2027-01-19T06:00-04:30',instantISO:'2027-01-19T06:24-04:30'});
  assert.equal(west.ishtaPala,60);assert.equal(west.civilClock.offsetMinutes,-270);
});

test('source day interval accepts last millisecond but rejects crossing explicit next sunrise or 3600 pala',()=>{
  const last=f({...input,instantISO:'2027-01-20T05:59:59.999+05:30'});
  assert.ok(last.ishtaPala<3600);assert.equal(last.civilClock.elapsedMilliseconds,86399999);
  assert.throws(()=>f({...input,instantISO:'2027-01-19T05:59:59.999+05:30'}),/precedes/);
  assert.throws(()=>f({...input,instantISO:'2027-01-20T06:00:00+05:30'}),/3600/);
  assert.throws(()=>f({...input,instantISO:'2027-01-20T05:59:30+05:30',nextSunriseISO:'2027-01-20T05:59:30+05:30'}),/next sunrise/);
  assert.throws(()=>f({...input,sunriseISO:'2027-01-19T00:00:00+05:30',instantISO:'2027-01-20T00:00:01+05:30'}),/3600/);
});

test('reject malformed or inconsistent civil clock input, unknown offsets, and extra inference options',()=>{
  const invalid=['2027-02-29T06:00+05:30','2027-02-30T06:00+05:30','2027-13-01T06:00+05:30',
    '2027-01-19T24:00+05:30','2027-01-19T06:60+05:30','2027-01-19T06:00:60+05:30',
    '2027-01-19T06:00:00.1234+05:30','2027-01-19T06:00','2027-01-19T06:00+0530',
    '2027-01-19T06:00-00:00','2027-01-19T06:00+14:01','2027-01-19T06:00+05:60',
    '2027-01-19T06:00+05:30\n',42,null];
  for(const bad of invalid)assert.throws(()=>f({...input,instantISO:bad}));
  for(const extra of [
    {dateISO:'2027-01-18'},{dateISO:'2027-01-20'},
    {instantISO:'2027-01-19T11:29:36Z'},{nextSunriseISO:'2027-01-20T06:00:00Z'},
    {nextSunriseISO:'2027-01-19T12:00:00+05:30'},{nextSunriseISO:'2027-01-21T06:00:00+05:30'},
    {nextSunriseISO:null},{sunriseISO:undefined},{nextSunriseISO:'2027-02-30T06:00:00+05:30'},
    {shaka:1937},{measuredPalabha:undefined},{signedYojana:undefined},
    {experimentalCalendar:false},{experimentalCalendar:1},{latitude:23.2},{timezone:'Asia/Kolkata'},
    {ishtaPal:44},{localCharaShift:92}
  ]) assert.throws(()=>f({...input,...extra}));
  // Leap-year Gregorian label, explicit same-offset clock, and no forced date shift.
  const leap=f({...source,dateISO:'2028-02-29',shaka:1949,sunriseISO:'2028-02-29T06:00+05:30',instantISO:'2028-02-29T06:24+05:30'});
  assert.equal(leap.ishtaPala,60);
});


test('explicit next sunrise optionality: omitted and undefined accepted; null and empty string rejected',()=>{
  assert.deepEqual(f({...input,nextSunriseISO:undefined}),f(input));
  assert.throws(()=>f({...input,nextSunriseISO:null}),/nextSunriseISO must be omitted or undefined when unavailable, not null/);
  assert.throws(()=>f({...input,nextSunriseISO:''}),/nextSunriseISO must be YYYY-MM-DD/);
});

test('malformed sunrise and next sunrise are rejected by their own timestamp validation',()=>{
  assert.throws(()=>f({...input,shaka:undefined}),/shaka परिमित संख्या होनी चाहिए/);
  for(const [sunriseISO,error] of [
    ['2027-02-30T06:00+05:30',/sunriseISO invalid Gregorian date/],
    ['2027-01-19T06:00-00:00',/sunriseISO invalid or unknown civil UTC offset/],
    ['2027-01-19T06:00+14:01',/sunriseISO invalid or unknown civil UTC offset/],
    ['2027-01-19T06:00:00.1234+05:30',/sunriseISO must be YYYY-MM-DD/],
    [42,/sunriseISO must be an explicit ISO offset timestamp/],
  ])assert.throws(()=>f({...input,sunriseISO}),error);
  for(const [nextSunriseISO,error] of [
    ['2027-02-30T06:00+05:30',/nextSunriseISO invalid Gregorian date/],
    ['2027-01-20T06:00-00:00',/nextSunriseISO invalid or unknown civil UTC offset/],
    ['2027-01-20T06:00+14:01',/nextSunriseISO invalid or unknown civil UTC offset/],
    ['2027-01-20T06:00:00.1234+05:30',/nextSunriseISO must be YYYY-MM-DD/],
    [42,/nextSunriseISO must be an explicit ISO offset timestamp/],
  ])assert.throws(()=>f({...input,nextSunriseISO}),error);
});
