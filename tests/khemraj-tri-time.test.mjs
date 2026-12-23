import {test} from 'node:test';
import assert from 'node:assert/strict';
import {taraEventIntervalsKhemraj} from '../src/panchatara/event-intervals-khemraj.mjs';
import {udayaManam,udayaFromCharaKhandas,dinamana} from '../src/triprashna/udaya.mjs';
import {ishtaKalaFromLagna,ishtaKalaWholePalaSameSign,lagnaFromIshtaKala,sunBhogyaKala} from '../src/triprashna/lagna.mjs';
import {nataUnnataKhemraj,akshaKarnaKhemraj} from '../src/triprashna/time-shadow-khemraj.mjs';
import {dmsToDegrees as d} from '../src/core/units.mjs';

test('पृ.53–54: घटना चक्र ज्ञात घटना से अगली घटना तक छपे दिन',()=>{
  for(const [p,start,days] of [
    ['budha','eastSet',[32,32,3,16,3,32]],['shukra','eastSet',[60,240,22,8,22,240]],
    ['mangala','westSet',[120,300,60,300]],['guru','westSet',[30,128,120,128]],['shani','westSet',[38,105,135,105]]
  ]){
    const r=taraEventIntervalsKhemraj(p,start);
    assert.deepEqual(r.map(x=>x.daysAfterPrevious),days);
    assert.equal(r.at(-1).event,start);assert.equal(r.at(-1).daysAfterStart,days.reduce((a,b)=>a+b,0));
  }
  assert.throws(()=>taraEventIntervalsKhemraj('guru','westRise'),/अज्ञात घटना/);
});
const udaya=udayaFromCharaKhandas([57.5,46,19+10/60]);
test('पृ.55–56: काशी के 12 उदयमान, चरखण्ड के पूर्ण पल',()=>{
  assert.deepEqual(udaya,[221,253,304,342,345,335,335,345,342,304,253,221]);
  assert.equal(udaya.reduce((a,b)=>a+b,0),3600);
  assert.throws(()=>udayaManam([278,46,19,19,46,57]),/शून्य/);
  assert.throws(()=>dinamana(900),/900/);
});
test('पृ.60 दूसरा उदाहरण: सूर्य से कम लग्न एक ही राशि में 59 घटी 1 पल',()=>{
  const sunSayana=d(1,24,49,7),lagnaSayana=d(1,17,47,11);
  assert.deepEqual(ishtaKalaWholePalaSameSign({sunSayana,lagnaSayana,udaya}),{totalPala:3541,ghati:59,pala:1});
  const bhogyaPala=sunBhogyaKala({sunNirayana:sunSayana,ayanamsha:0,udaya});
  const continuous=ishtaKalaFromLagna({sunSayana,lagnaSayana,bhogyaPala,udaya});
  assert.ok(Math.abs(continuous-3541)<1);
  assert.ok(Math.abs(lagnaFromIshtaKala({sunSayana,ishtaPala:continuous,bhogyaPala,udaya})-lagnaSayana)<1e-9);
});
test('पृ.62–63: नत, उन्नत और अक्ष-कर्ण काशी के उदाहरण',()=>{
  const noon=16*60+33,elapsed=10*60+30;
  assert.deepEqual(nataUnnataKhemraj({elapsedPala:elapsed,dinardhaPala:noon}),{beforeNoon:true,unnataPala:630,nataPala:363});
  assert.deepEqual(nataUnnataKhemraj({elapsedPala:2*noon-elapsed,dinardhaPala:noon}),{beforeNoon:false,unnataPala:630,nataPala:363});
  const a=akshaKarnaKhemraj(5.75);
  assert.equal(a.wholeAngula,13);assert.equal(a.pratiAngula,19);
});
