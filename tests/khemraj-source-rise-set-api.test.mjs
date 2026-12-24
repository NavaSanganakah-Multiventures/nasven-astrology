import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceRiseSetKhemraj,sourceCountRiseSetKhemraj,sourceAgastyaAstodayaKhemraj} from '../src/api/khemraj.mjs';
const base={shaka:1534,gataMasa:1,gataTithi:14,adhikaAdjustment:0,expectedVaraIndex:0,measuredPalabha:5.75,signedYojana:-64};
const count={shaka:1534,ahargana:1521,chakra:8,expectedVaraIndex:0,measuredPalabha:5.75,signedYojana:-64};
test('p24 Kashi source day and explicit noon; out-of-night Moon has no clock',()=>{
 const r=sourceRiseSetKhemraj({sourceInput:base,localNoonPala:1800});
 assert.equal(r.solar.sunrisePala,807);assert.equal(r.solar.sunsetPala,2793);
 assert.equal(r.moonset.offsetPala,1624);assert.equal(r.moonset.clock,null);
 assert.equal(r.moonset.withinNight,false);assert.equal(r.moonrise.clock,null);
 const c=sourceCountRiseSetKhemraj({sourceInput:count,localNoonPala:1800});
 assert.deepEqual(c.solar,r.solar);assert.deepEqual(c.moonset,r.moonset);
});
test('rule-derived next day rise; changing noon changes only clock label',()=>{
 const args={sourceInput:{...base,gataTithi:15,expectedVaraIndex:1},localNoonPala:1800};
 const r=sourceRiseSetKhemraj(args), shifted=sourceRiseSetKhemraj({...args,localNoonPala:1801});
 assert.equal(r.solar.sunsetPala,2795);assert.equal(r.moonrise.offsetPala,104);
 assert.deepEqual(r.moonrise.clock,{dayOffset:0,secondsFromMidnight:69576});
 assert.equal(r.moonset.clock,null);
 assert.equal(shifted.moonrise.clock.secondsFromMidnight-r.moonrise.clock.secondsFromMidnight,24);
 assert.equal(shifted.moonrise.offsetPala,r.moonrise.offsetPala);
});
test('p175 coordinates derived night set; following civil day carries offset',()=>{
 const r=sourceCountRiseSetKhemraj({sourceInput:{...count,shaka:1532,ahargana:803,expectedVaraIndex:3},localNoonPala:1800});
 assert.equal(r.solar.sunsetPala,2806);assert.equal(r.moonset.offsetPala,672);
 assert.deepEqual(r.moonset.clock,{dayOffset:0,secondsFromMidnight:83472});
 const next=sourceCountRiseSetKhemraj({sourceInput:{...count,ahargana:1529,expectedVaraIndex:1},localNoonPala:1800});
 assert.equal(next.solar.sunsetPala,2803);assert.equal(next.moonrise.offsetPala,881);
 assert.deepEqual(next.moonrise.clock,{dayOffset:1,secondsFromMidnight:2016});
});
test('no missing clock or civil date inference',()=>{
 assert.throws(()=>sourceRiseSetKhemraj({sourceInput:base}),/परिमित/);
 assert.throws(()=>sourceRiseSetKhemraj({sourceInput:base,localNoonPala:1800,date:'2026-12-25'}),/Unsupported input/);
 assert.throws(()=>sourceRiseSetKhemraj({sourceInput:base,localNoonPala:100}),/civil day/);
});
test('p156 Kashi Agastya printed thresholds and whole-pratiangula conversion',()=>{
 const r=sourceAgastyaAstodayaKhemraj({measuredPalabha:5.75});
 assert.equal(r.palabhaPratiAngula,345);assert.equal(r.correctionVikala,46*3600);
 assert.equal(r.sunAtSet.deg,32);assert.equal(r.sunAtRise.deg,144);
 assert.deepEqual(r.sunAtSet.dms,{rashi:1,amsha:2,kala:0,vikala:0});
 assert.deepEqual(r.sunAtRise.dms,{rashi:4,amsha:24,kala:0,vikala:0});
});
test('Agastya derived decimal input and nonnegative branch boundary; no date claims',()=>{
 const r=sourceAgastyaAstodayaKhemraj({measuredPalabha:4.1});
 assert.equal(r.sunAtSet.vikala,45*3600+12*60);assert.equal(r.sunAtRise.vikala,130*3600+48*60);
 assert.equal(sourceAgastyaAstodayaKhemraj({measuredPalabha:9.75}).sunAtSet.vikala,0);
 assert.throws(()=>sourceAgastyaAstodayaKhemraj({measuredPalabha:10}),/branch/);
 assert.throws(()=>sourceAgastyaAstodayaKhemraj({measuredPalabha:4.101}),/whole pratiangula/);
 assert.throws(()=>sourceAgastyaAstodayaKhemraj({measuredPalabha:5.75,date:'2026-12-25'}),/Unsupported input/);
});
