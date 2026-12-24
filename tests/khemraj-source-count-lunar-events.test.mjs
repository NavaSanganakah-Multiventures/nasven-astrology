import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceNightlyMoonKhemraj,sourceCountNightlyMoonKhemraj,sourceMoonShadowKhemraj,sourceCountMoonShadowKhemraj} from '../src/api/khemraj.mjs';
const local={measuredPalabha:5.75,signedYojana:-64};
const calendar={...local,shaka:1534,gataMasa:1,gataTithi:14,adhikaAdjustment:0,expectedVaraIndex:0};
const counts={...local,shaka:1534,ahargana:1521,chakra:8,expectedVaraIndex:0};
test('pp156–159 rule-derived lunar event accepts independently printed p157 day/cycle, same stages as lunar date',()=>{
 const a=sourceNightlyMoonKhemraj({sourceInput:calendar});
 const b=sourceCountNightlyMoonKhemraj({sourceInput:counts});
 assert.equal(b.day.day.inputKind,'explicit-source-count');
 for(const k of ['sunset','classification','shara','drikkarma','candidate','withinNight','reason'])assert.deepEqual(b[k],a[k],k);
 assert.equal(b.candidate.basePala,1581);assert.equal(b.candidate.offsetPala,1624);
 assert.equal(b.withinNight,false);
 const r=sourceCountNightlyMoonKhemraj({sourceInput:{...counts,ahargana:1522,expectedVaraIndex:1}});
 assert.equal(r.candidate.offsetPala,104);assert.equal(r.withinNight,true);
 const p175=sourceCountNightlyMoonKhemraj({sourceInput:{...local,shaka:1532,ahargana:803,chakra:8,expectedVaraIndex:3}});
 const p175date=sourceNightlyMoonKhemraj({sourceInput:{...local,shaka:1532,gataMasa:2,gataTithi:4,adhikaAdjustment:0,expectedVaraIndex:3}});
 assert.deepEqual(p175.sunset,p175date.sunset);
 assert.equal(p175.candidate.offsetPala,672);assert.equal(p175.withinNight,true);
});
test('p160–164 explicit 777/8 agrees with independent source observation calculation',()=>{
 const opts={estimatedNightPala:600,shadowPratiAngula:634,nataDirection:'west'};
 const a=sourceMoonShadowKhemraj({...opts,sourceInput:{...local,shaka:1532,gataMasa:1,gataTithi:8,adhikaAdjustment:0,expectedVaraIndex:5}});
 const b=sourceCountMoonShadowKhemraj({...opts,sourceInput:{...local,shaka:1532,ahargana:777,chakra:8,expectedVaraIndex:5}});
 assert.equal(b.day.day.inputKind,'explicit-source-count');
 for(const k of ['sunVikala','moonVikala','rahuVikala','shara','drikkarma','rise','forward','inverse','reason'])assert.deepEqual(b[k],a[k],k);
 assert.equal(b.rise.signedRisePala,-817); // p164 prints -818; no forced fit
 assert.equal(b.inverse.night.nightElapsedPala,606); // p164 prints 600
});
test('count entry strictly retains supplied source count, no implicit date or weekday correction',()=>{
 const known={...local,shaka:1532,ahargana:747,chakra:8,expectedVaraIndex:3}; // p151 source count
 const r=sourceCountNightlyMoonKhemraj({sourceInput:known});
 assert.equal(r.day.day.ahargana,747);assert.equal(r.day.day.weekdayCorrection,0);
 assert.throws(()=>sourceCountNightlyMoonKhemraj({sourceInput:{...known,expectedVaraIndex:2}}),/weekday disagrees/);
 assert.throws(()=>sourceCountNightlyMoonKhemraj({sourceInput:{...known,chakra:9}}),/chakra does not match/);
 assert.throws(()=>sourceCountNightlyMoonKhemraj({sourceInput:{...known,dateISO:'2027-01-19'}}),/Unsupported input/);
 assert.throws(()=>sourceCountMoonShadowKhemraj({sourceInput:known,estimatedNightPala:3600}),/estimatedNightPala/);
 assert.throws(()=>sourceCountMoonShadowKhemraj({sourceInput:known,estimatedNightPala:600,daytime:true}),/Unsupported input/);
});
