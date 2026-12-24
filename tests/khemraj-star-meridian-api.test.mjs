import test from 'node:test';
import assert from 'node:assert/strict';
import {starMeridianLagnaKhemraj,starNightFromDhruvaKhemraj} from '../src/api/star-meridian-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const ashvini={name:'ashvini',palabhaPratiAngula:345,ayanamshaVikala:v(0,18,10)};
const use={...ashvini,sunVikala:v(6,25,50,30)};
test('pp172–173 Ashvini uncorrected dhruva plus ayan, chara49, half day15;49, exact printed lagna',()=>{
 const r=starMeridianLagnaKhemraj(ashvini);
 assert.deepEqual(r.charaKhandas,[57,46,19]);assert.equal(r.baseSayanaVikala,v(0,26,10));
 assert.equal(r.signedCharaPala,49);assert.equal(r.halfDayPala,949);assert.equal(r.bhogyaPala,28);
 assert.equal(r.lagnaNirayanaVikala,v(3,13,44,46));assert.equal(r.lagnaSayanaVikala,v(4,1,54,46));
 const x=starNightFromDhruvaKhemraj({...use,event:'meridian'});
 assert.equal(x.anchorSayanaVikala,v(1,14,0,30));
 assert.deepEqual(x.elapsedCandidate,{bhogyaPala:134,bhuktaPala:22,intermediateUdayaPala:[304,342],elapsedPala:802});
 assert.equal(x.roundedLagnaNight.elapsedPala,801); // independently truncated printed lagna, not forced
 assert.equal(x.withinSuppliedNight,null);
});
test('p174 Ashvini rise/set lagna separate; elapsed candidates are not visibility',()=>{
 const rise=starNightFromDhruvaKhemraj({...use,event:'rise',nightLengthPala:1900});
 const set=starNightFromDhruvaKhemraj({...use,event:'set',nightLengthPala:1900});
 assert.equal(rise.lagnaNirayanaVikala,v(0,3,12,30));assert.equal(set.lagnaNirayanaVikala,v(6,12,47,30));
 assert.equal(rise.elapsedCandidate.elapsedPala,3417);assert.equal(set.elapsedCandidate.elapsedPala,1806);
 assert.equal(rise.withinSuppliedNight,false);assert.equal(set.withinSuppliedNight,true);
});
test('explicit source inputs, northern table only and named event',()=>{
 assert.throws(()=>starMeridianLagnaKhemraj({...ashvini,palabhaPratiAngula:-1}),/palabhaPratiAngula/);
 assert.throws(()=>starNightFromDhruvaKhemraj({...use,event:'next'}),/event must/);
 assert.throws(()=>starNightFromDhruvaKhemraj({...use,event:'rise',nightLengthPala:3600}),/nightLengthPala/);
 assert.throws(()=>starNightFromDhruvaKhemraj({...use,event:'rise',date:'2020-01-01'}),/Unsupported input/);
});
test('same-sign elapsed rounds the forward full-cycle interval down, not the backward segment',()=>{
 const r=starNightFromDhruvaKhemraj({...use,event:'rise'});
 const anchorSun=(r.lagnaNirayanaVikala+648000)%1296000;
 const at=(offset)=>starNightFromDhruvaKhemraj({...use,event:'rise',sunVikala:(anchorSun+offset+1296000)%1296000});
 assert.deepEqual(at(0).elapsedCandidate,{sameSign:true,elapsedPala:0});
 assert.deepEqual(at(1).elapsedCandidate,{sameSign:true,elapsedPala:3599});
 assert.deepEqual(at(-1).elapsedCandidate,{sameSign:true,elapsedPala:0});
});
