import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceMoonShadowKhemraj as f} from '../src/api/source-moon-shadow-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const sourceInput={shaka:1532,gataMasa:1,gataTithi:8,adhikaAdjustment:0,expectedVaraIndex:5,measuredPalabha:5.75,signedYojana:-64};
test('pp160–164 dated Kashi observation, independent source day and estimated ten ghati night; printed discrepancies retained',()=>{
 const r=f({sourceInput,estimatedNightPala:600,shadowPratiAngula:634,nataDirection:'west'});
 assert.equal(r.day.day.ahargana,777);assert.equal(r.day.dayNight.dayPala,1946);assert.equal(r.elapsedPala,2546);
 assert.equal(r.sunVikala,v(0,23,25,48)); // p160 47, p163 opposite Sun 48
 assert.equal(r.moonVikala,v(4,10,46,30)); // p160 print 29
 assert.equal(r.rahuVikala,v(2,23,44,48));
 assert.equal(r.shara.signedSharaPratiAngula,65*60+43); // print 44
 assert.equal(r.quarterKrantiVikala,v(0,20,19,37));
 assert.equal(r.nataVikala,-v(0,5,7,1)); // p160 printed nata is internally inconsistent with printed latitude and kranti
 assert.equal(r.drikkarma.correctedPlanetVikala,v(4,10,29,42)); // print50
 assert.equal(r.lagnaVikala,v(8,16,24,14)); // print22
 assert.deepEqual(r.elapsedParts,{bhogyaPala:15,bhuktaPala:45,intermediateUdayaPala:[335,335,345,342]});
 assert.ok(r.forward);assert.equal(r.forward.elapsedPala,1408); // print1409
 assert.equal(r.forward.signedNataPala,434); // print435
 assert.equal(Math.round(r.forward.shadow.shadow*3600),37276);
 assert.deepEqual(r.rise.riseParts,{bhogyaPala:15,bhuktaPala:132,intermediateUdayaPala:[335,335]});
 assert.equal(r.rise.signedRisePala,-817); // print -818
 assert.equal(r.rise.relation,'before-sunset');assert.equal(r.rise.elapsedFromSourceSunrisePala,1129);
 assert.ok(r.inverse);assert.equal(r.inverse.night.nightElapsedPala,606); // print600
});
test('only observation-derived rise estimate, no assumed shadow or geometry outside source horizon',()=>{
 const r=f({sourceInput,estimatedNightPala:600});assert.equal(r.inverse,null);
 const beyond=f({sourceInput,estimatedNightPala:1500});
 assert.equal(beyond.forward,null);assert.equal(beyond.inverse,null);assert.equal(beyond.reason,'Moon outside source shadow geometry');
 assert.ok(beyond.rise);
});
test('reject unverified civil-time fields, out-of-night estimate and incompatible shadow input',()=>{
 for(const estimatedNightPala of [1654,-1,.1])assert.throws(()=>f({sourceInput,estimatedNightPala}));
 assert.throws(()=>f({sourceInput,estimatedNightPala:600,shadowPratiAngula:634}),/supplied together/);
 assert.throws(()=>f({sourceInput,estimatedNightPala:600,nataDirection:'west'}),/supplied together/);
 assert.throws(()=>f({sourceInput,estimatedNightPala:600,shadowPratiAngula:634,nataDirection:'unknown'}),/east or west/);
 assert.throws(()=>f({sourceInput:{...sourceInput,measuredPalabha:0},estimatedNightPala:600}),/Positive whole/);
 assert.throws(()=>f({sourceInput,estimatedNightPala:600,date:'2026-12-24'}),/Unsupported input/);
});
