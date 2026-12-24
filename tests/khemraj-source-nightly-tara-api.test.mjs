import test from 'node:test';import assert from 'node:assert/strict';
import {sourceNightlyTaraKhemraj} from '../src/api/source-nightly-tara-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const sourceInput={shaka:1534,gataMasa:1,gataTithi:14,adhikaAdjustment:0,expectedVaraIndex:0,measuredPalabha:5.75,signedYojana:-64};
test('pp157–158 source Kashi Guru nighttime set, independently computed and printed differences',()=>{
 const r=sourceNightlyTaraKhemraj({sourceInput,planet:'guru'});
 assert.equal(r.day.day.ahargana,1521);assert.equal(r.elapsedDayPala,1986);
 assert.deepEqual(r.classification,{event:'set',direction:'west'});
 assert.equal(r.karna.karnaVikala,v(0,11,12,42)); // printed independent karna
 assert.equal(r.sunset.sunVikala,v(1,6,14,23)); // p157 print 33
 assert.equal(r.sunset.planetVikala,v(4,2,12,46)); // exact
 assert.equal(r.sunset.mandaVikala,v(4,12,55,20)); // print19
 assert.equal(r.first.sharaPratiAngula,1158); // p157 19;18
 assert.equal(r.first.quarterKrantiVikala,-v(0,18,11,41)); // exact
 assert.equal(r.first.nataVikala,-v(0,43,38,19)); // print43;38;23
 assert.equal(r.first.drikkarma.signedDrikkarmaVikala,v(0,0,55,16)); // print55;18
 assert.equal(r.first.drikkarma.correctedPlanetVikala,v(4,3,8,2)); // print p157 4|3|8|4
 assert.equal(r.first.interval.basePala,890); // print p158 889 from different input 4|3|0|4
 assert.ok(r.refined,'expected refined Guru event within night');
 assert.equal(r.refined.elapsedFromSunrisePala,1986+890);
 assert.equal(r.refined.sunVikala,v(1,6,28,37)); // print36
 assert.equal(r.refined.drikkarma.correctedPlanetVikala,v(4,3,9,25)); // p158 print9|24
 assert.equal(r.refined.interval.basePala,887); // print886 with 240 whole bhukta+bhogya
 assert.equal(r.withinNight,true);
});
test('other outer tara are rule-derived; inner and unknown fields are not accepted',()=>{
 const a=sourceNightlyTaraKhemraj({sourceInput,planet:'mangala'});
 assert.equal(a.classification.event,'rise');assert.ok(a.refined,'expected refined Mars event within night');assert.equal(a.refined.interval.basePala,1128);
 assert.match(a.evidence,/derived/);
 const s=sourceNightlyTaraKhemraj({sourceInput,planet:'shani'});
 assert.ok(s.refined,'expected refined Saturn event within night');
 assert.equal(s.refined.interval.basePala,1057);
 assert.throws(()=>sourceNightlyTaraKhemraj({sourceInput,planet:'budha'}),/Outer tara only/);
 assert.throws(()=>sourceNightlyTaraKhemraj({sourceInput,planet:'guru',date:'2026-12-24'}),/Unsupported input/);
});

test('nata outside source table is classified unavailable, not clamped',()=>{
 const r=sourceNightlyTaraKhemraj({sourceInput:{...sourceInput,measuredPalabha:16},planet:'guru'});
 assert.equal(r.first.drikkarma,null);assert.equal(r.refined,null);
 assert.equal(r.withinNight,false);assert.equal(r.reason,'nata outside source drikkarma table');
});
