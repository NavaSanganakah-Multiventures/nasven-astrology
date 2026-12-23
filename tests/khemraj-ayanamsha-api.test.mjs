import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dmsToDegrees as d} from '../src/core/units.mjs';
import {calculateAyanamshaKhemraj,convertLongitudeKhemraj} from '../src/api/ayanamsha-khemraj.mjs';
import {akshamshaFromPalabhaKhemraj,dayNightKhemraj} from '../src/api/local-time-khemraj.mjs';

test('p23 Shaka1534: 1090 kala, 18°10′, current and historical year examples',()=>{
 for(const [shaka,kala,amsha,remainingKala] of [[1534,1090,18,10],[1927,1483,24,43],[1948,1504,25,4],[444,0,0,0]]){
  const r=calculateAyanamshaKhemraj({shaka});
  assert.deepEqual([r.kala,r.amsha,r.remainingKala,r.vikala],[kala,amsha,remainingKala,0]);
 }
});
test('p23 ayanamsha with instantaneous nirayana Sun -> sayana and inverse',()=>{
 const r=convertLongitudeKhemraj({shaka:1534,longitudeDeg:d(1,5,44,10),from:'nirayana'});
 assert.deepEqual(r.dms,{rashi:1,amsha:23,kala:54,vikala:10});
 const back=convertLongitudeKhemraj({shaka:1534,longitudeDeg:r.targetDeg,from:'sayana'});
 assert.deepEqual(back.dms,{rashi:1,amsha:5,kala:44,vikala:10});
});
test('conversion wraps through 360 and validates year, angle and frame',()=>{
 const r=convertLongitudeKhemraj({shaka:1948,longitudeDeg:350,from:'nirayana'});
 assert.deepEqual(r.dms,{rashi:0,amsha:15,kala:4,vikala:0});
 assert.ok(Math.abs(convertLongitudeKhemraj({shaka:1948,longitudeDeg:r.targetDeg,from:'sayana'}).targetDeg-350)<1e-9);
 for(const shaka of [443,1534.5,NaN,Number.MAX_SAFE_INTEGER+1])assert.throws(()=>calculateAyanamshaKhemraj({shaka}));
 assert.throws(()=>convertLongitudeKhemraj({shaka:1948,longitudeDeg:0,from:'unknown'}),/from/);
 assert.throws(()=>convertLongitudeKhemraj({shaka:1948,longitudeDeg:NaN,from:'sayana'}),/परिमित/);
});
test('p24 Kashi: measured palabha 5;45 -> printed latitude 25°26′42″, continuous formula -4.5 vikala',()=>{
 const r=akshamshaFromPalabhaKhemraj(5.75);
 assert.equal(r.fivefoldDeg,28.75);assert.equal(r.tenthSquareDeg,3.30625);
 assert.ok(Math.abs((r.degrees-d(0,25,26,42))*3600+4.5)<1e-7);
 assert.equal(akshamshaFromPalabhaKhemraj(0).degrees,0);
 assert.throws(()=>akshamshaFromPalabhaKhemraj(-1),/अऋणात्मक/);
 assert.throws(()=>akshamshaFromPalabhaKhemraj(26),/25/);
});
test('p23–24 Kashi: chara 93, day half 16;33, day 33;6, night 26;54',()=>{
 const r=dayNightKhemraj({sunSayanaDeg:d(1,23,54,10),measuredPalabha:5.75});
 assert.deepEqual([r.charaPala,r.dayHalfPala,r.nightHalfPala,r.dayPala,r.nightPala,r.totalPala],[93,993,807,1986,1614,3600]);
 assert.equal(r.sunHemisphere,'uttara'); assert.equal(r.ayana,'uttarayana');
 const opposite=dayNightKhemraj({sunSayanaDeg:d(7,23,54,10),measuredPalabha:5.75});
 assert.equal(opposite.dayPala,r.nightPala);assert.equal(opposite.nightPala,r.dayPala);
});
test('equinox/ayana boundaries and source input validation',()=>{
 for(const sunSayanaDeg of [0,180,360])assert.equal(dayNightKhemraj({sunSayanaDeg,measuredPalabha:5.75}).dayPala,1800);
 assert.equal(dayNightKhemraj({sunSayanaDeg:90,measuredPalabha:5.75}).ayana,'dakshinayana');
 assert.equal(dayNightKhemraj({sunSayanaDeg:270,measuredPalabha:5.75}).ayana,'uttarayana');
 assert.throws(()=>dayNightKhemraj({sunSayanaDeg:NaN,measuredPalabha:5.75}),/परिमित/);
});
