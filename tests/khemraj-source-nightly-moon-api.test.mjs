import test from 'node:test';import assert from 'node:assert/strict';
import {sourceNightlyMoonKhemraj} from '../src/api/source-nightly-moon-khemraj.mjs';
const base={shaka:1534,gataMasa:1,gataTithi:14,adhikaAdjustment:0,expectedVaraIndex:0,measuredPalabha:5.75,signedYojana:-64};
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
test('derived Kashi source Purnima lunar night candidate beyond night, not daytime assertion',()=>{
 const r=sourceNightlyMoonKhemraj({sourceInput:base});
 assert.equal(r.day.day.ahargana,1521);assert.equal(r.nightLengthPala,1614);
 assert.deepEqual(r.classification,{event:'set',direction:'west'});
 assert.equal(r.shara.signedSharaPratiAngula,1188);assert.equal(r.candidate.basePala,1581);
 assert.equal(r.candidate.offsetPala,1624);assert.equal(r.withinNight,false);
 assert.equal(r.reason,'interval outside source nighttime');
});
test('derived next source day Moon rise applies p158 +9p then 2p per ghati',()=>{
 const r=sourceNightlyMoonKhemraj({sourceInput:{...base,gataTithi:15,expectedVaraIndex:1}});
 assert.equal(r.day.day.ahargana,1522);
 assert.deepEqual(r.classification,{event:'rise',direction:'east'});
 assert.equal(r.shara.signedSharaPratiAngula,-89);assert.equal(r.candidate.basePala,92);
 assert.equal(r.candidate.offsetPala,104);assert.equal(r.withinNight,true);
});
test('p175 source Jyeshtha Shukla5 sunset chain gives derived night set; no printed full Moon example',()=>{
 const r=sourceNightlyMoonKhemraj({sourceInput:{shaka:1532,gataMasa:2,gataTithi:4,adhikaAdjustment:0,expectedVaraIndex:3,measuredPalabha:5.75,signedYojana:-64}});
 assert.equal(r.day.day.ahargana,803);assert.equal(r.sunset.sunVikala,v(1,18,12,32));
 assert.equal(r.sunset.moonVikala,v(3,20,18,27));assert.equal(r.sunset.rahuVikala,v(2,22,22,37));
 assert.equal(r.shara.signedSharaPratiAngula,2526);assert.equal(r.candidate.basePala,660);
 assert.equal(r.candidate.offsetPala,672);assert.equal(r.withinNight,true);assert.match(r.scope,/derived/);
 assert.throws(()=>sourceNightlyMoonKhemraj({sourceInput:base,date:'2026-12-24'}),/Unsupported input/);
});
