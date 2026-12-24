import test from 'node:test';
import assert from 'node:assert/strict';
import {experimentalDateIshtaDayKhemraj as f} from '../src/api/experimental-date-ishta-day-khemraj.mjs';
import {experimentalDatePanchataraKhemraj} from '../src/api/experimental-date-panchatara-khemraj.mjs';
import {ishtaCountDayKhemraj} from '../src/api/ishta-day-khemraj.mjs';
const d=(rashi,amsha,kala,vikala)=>({rashi,amsha,kala,vikala});
const input={dateISO:'2027-01-19',shaka:1948,ishtaGhati:13,ishtaPal:44,measuredPalabha:5.75,signedYojana:-64,experimentalCalendar:true};
test('opt-in date adapter composes nine grahas, lagna and panchanga from explicit source count and one local elapsed ishta',()=>{
  const r=f(input);
  assert.equal(r.provisional,true);assert.equal(r.calendar.ahargana,373);assert.equal(r.calendar.chakra,46);
  assert.equal(r.ishtaPala,824);assert.equal(r.weekdayArithmeticMatched,true);
  assert.equal(r.sourceResult.day.vara,'मंगलवार');
  const direct=ishtaCountDayKhemraj({shaka:1948,ahargana:373,chakra:46,measuredPalabha:5.75,signedYojana:-64,ishtaPala:824});
  assert.deepEqual(r.sourceResult,direct);
  assert.equal(Object.keys(r.sourceResult.grahas).length,9);
  assert.deepEqual(r.sourceResult.grahas.shukra.dms,d(7,18,28,41));
  assert.equal(r.sourceResult.grahas.shukra.speedVikala,3983);
  const tara=experimentalDatePanchataraKhemraj({dateISO:input.dateISO,ishtaGhati:13,ishtaPal:44,experimentalCalendar:true});
  for(const k of Object.keys(tara.sourceResult.planets))assert.equal(r.sourceResult.grahas[k].deg,tara.sourceResult.planets[k].deg);
  assert.equal(r.sourceResult.day.weekdayMatched,null); // no independent weekday asserted
  assert.equal(r.sourceResult.panchanga.vara,'मंगलवार');
  assert.ok(r.sourceResult.lagna.continuous.nirayanaDms);
});
test('invalid or inconsistent date, Shaka, elapsed ishta, and civil location / double correction fields are rejected',()=>{
  for(const field of ['ishtaPal','measuredPalabha','signedYojana','ishtaGhati','shaka']){
    for(const value of [NaN,Infinity,-Infinity,'1'])assert.throws(()=>f({...input,[field]:value}));
  }
  for(const z of [{experimentalCalendar:false},{experimentalCalendar:1},{dateISO:20270119},{dateISO:'2027-01-19T00:00:00+05:30'},{dateISO:'2027-02-29'},{shaka:undefined},{shaka:1937},{shaka:1948.5},{ishtaGhati:13.5},{ishtaGhati:60},{ishtaPal:60},{ishtaPal:-1},{measuredPalabha:undefined},{signedYojana:undefined},{localCharaShift:92},{latitude:23.2},{time:'11:00'}])assert.throws(()=>f({...input,...z}));
});
test('caller-provided fractional pala is preserved and not altered by location',()=>{
  const a=f({...input,ishtaPal:44.25}),b=f({...input,ishtaPal:44.25,signedYojana:0,measuredPalabha:5.5});
  assert.equal(a.ishtaPala,824.25);assert.equal(b.ishtaPala,a.ishtaPala);
  assert.deepEqual(a.sourceResult.grahas.shukra,b.sourceResult.grahas.shukra);
  // Fraction crosses a whole-vikala boundary for the Moon, but never
  // implies sub-vikala precision; compare against the direct source API.
  const whole=f(input);
  const move=r=>r.sourceResult.stages.luminaries.moon.mean.moveVikala;
  assert.equal(move(whole),10857);assert.equal(move(a),10860);
  assert.deepEqual(a.sourceResult,ishtaCountDayKhemraj({...a.sourceInput,ishtaPala:824.25}));
});
