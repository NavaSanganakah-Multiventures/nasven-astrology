import test from 'node:test';
import assert from 'node:assert/strict';
import * as api from '../src/api/khemraj.mjs';
const lunar={shaka:1534,gataMasa:1,gataTithi:14,adhikaAdjustment:0,expectedVaraIndex:0,measuredPalabha:5.75,signedYojana:-64};
const count={shaka:1534,ahargana:1521,chakra:8,expectedVaraIndex:0,measuredPalabha:5.75,signedYojana:-64};
const routes=[
 [api.sourceNightlyTaraKhemraj,api.sourceCountNightlyTaraKhemraj,'planet',['mangala','guru','shani']],
 [api.sourceNightlyInnerTaraKhemraj,api.sourceCountNightlyInnerTaraKhemraj,'planet',['budha','shukra']],
 [api.sourceNightlyStarKhemraj,api.sourceCountNightlyStarKhemraj,'name',['ashvini','jyeshtha','rohini']],
];
test('explicit printed Kashi counts preserve all inner/outer Tara and star geometry and candidate semantics',()=>{
 for(const [fromLunar,fromCount,key,values] of routes) for(const value of values){
  const {day:ld,...l}=fromLunar({sourceInput:lunar,[key]:value});
  const {day:cd,...c}=fromCount({sourceInput:count,[key]:value});
  assert.equal(ld.day.ahargana,1521);assert.equal(cd.day.inputKind,'explicit-source-count');
  assert.deepEqual([cd.day.ahargana,cd.day.chakra,cd.day.varaIndex,cd.day.weekdayCorrection],[1521,8,0,0]);
  assert.deepEqual(cd.grahas,ld.grahas);assert.deepEqual(cd.dayNight,ld.dayNight);
  assert.deepEqual(c,l);
 }
 const g=api.sourceCountNightlyTaraKhemraj({sourceInput:count,planet:'guru'});
 assert.equal(g.karna.karnaVikala,11*3600+12*60+42);assert.equal(g.refined.interval.basePala,887); // p158 print 886
 const b=api.sourceCountNightlyInnerTaraKhemraj({sourceInput:count,planet:'budha'});
 assert.equal(b.refined.interval.basePala,141); // rule-derived only
 const s=api.sourceCountNightlyStarKhemraj({sourceInput:count,name:'jyeshtha'});
 assert.equal(s.events.rise.nightElapsedPala,173);assert.equal(s.events.set.nightElapsedPala,null);
});
test('explicit count variants refuse inconsistent cycle/weekday and calendar substitutions',()=>{
 for(const [,fromCount,key,values] of routes){
  const run=(sourceInput,extras={})=>fromCount({sourceInput,[key]:values[0],...extras});
  assert.throws(()=>run({...count,chakra:7}),/chakra does not match/);
  assert.throws(()=>run({...count,expectedVaraIndex:1}),/weekday disagrees/);
  assert.throws(()=>run({...count,gataTithi:14}),/Unsupported input/);
  assert.throws(()=>run(count,{date:'2026-12-24'}),/Unsupported input/);
  const {expectedVaraIndex,...unchecked}=count;
  const result=run(unchecked);assert.equal(result.day.weekdayChecked,false);
  assert.equal(result.day.day.ahargana,1521);
 }
 assert.throws(()=>api.sourceCountNightlyStarKhemraj({sourceInput:{...count,measuredPalabha:5.751},name:'ashvini'}),/pratyangula/);
 assert.throws(()=>api.sourceCountNightlyStarKhemraj({sourceInput:count,name:'unknown'}),/unknown source star/);
});
