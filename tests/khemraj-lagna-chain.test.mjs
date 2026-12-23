import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dmsToDegrees as d} from '../src/core/units.mjs';
import {lagnaSadhanaKhemraj,ishtaFromLagnaKhemraj} from '../src/triprashna/lagna-khemraj.mjs';
const base={shaka:1534,measuredPalabha:5.75};
const close=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,`${a} versus ${b}`);
test('p55–58: Kashi source inputs, 630 pala; printed longitude discrepancy recorded',()=>{
 const r=lagnaSadhanaKhemraj({...base,sunNirayana:d(1,5,52,40),ishtaPala:630});
 assert.deepEqual(r.charaKhandas,[57,46,19]);
 assert.deepEqual(r.rawCharaKhandas,[57.5,46,19+10/60]);
 assert.deepEqual(r.udaya,[221,253,304,342,345,335,335,345,342,304,253,221]);
 assert.equal(r.udaya.reduce((a,b)=>a+b,0),3600);
 close(r.ayanamsha,d(0,18,10));close(r.sunSayana,d(1,24,2,40));
 close(r.bhogyaPala,((30-(24+2/60+40/3600))*253/30));
 assert.deepEqual(r.nirayanaDms,{rashi:3,amsha:6,kala:1,vikala:27});
 // p58 printed 3|6|1|21: actual difference 5.78 vikala, not zero.
 close((r.lagnaNirayana-d(3,6,1,21))*3600,5.783625731169195,1e-6);
});
test('p58–59: 40 pala, smaller than bhogya, printed 1|10|27|50',()=>{
 const r=lagnaSadhanaKhemraj({...base,sunNirayana:d(1,5,43,15),ishtaPala:40});
 assert.deepEqual(r.nirayanaDms,{rashi:1,amsha:10,kala:27,vikala:50});
});
test('p59 inverse printed lagna with actual p57 Sun yields approximately 630 pala',()=>{
 const r=ishtaFromLagnaKhemraj({...base,sunNirayana:d(1,5,52,40),lagnaNirayana:d(3,6,2,37)});
 close(r.ishtaPala,630,0.25);
});
test('round trip: local sunrise, same-sign, boundary, multiple signs, wrap and near full day',()=>{
 for(const sunNirayana of [0,28,290,358]) for(const ishtaPala of [0,1,40,40.5,300,630,1799,3599]){
  const args={...base,sunNirayana};
  const r=lagnaSadhanaKhemraj({...args,ishtaPala});
  const back=ishtaFromLagnaKhemraj({...args,lagnaNirayana:r.lagnaNirayana});
  close(back.ishtaPala,ishtaPala,1e-7);
 }
});
test('invalid input, no external data or fallback; day limit explicit',()=>{
 assert.throws(()=>lagnaSadhanaKhemraj({...base,sunNirayana:0,ishtaPala:3600}),/3600/);
 assert.throws(()=>lagnaSadhanaKhemraj({...base,sunNirayana:0,ishtaPala:-1}),/अऋणात्मक/);
 assert.throws(()=>lagnaSadhanaKhemraj({...base,sunNirayana:NaN,ishtaPala:1}),/परिमित/);
 assert.throws(()=>lagnaSadhanaKhemraj({shaka:1534,sunNirayana:0,ishtaPala:1}),/परिमित/);
 assert.throws(()=>lagnaSadhanaKhemraj({...base,shaka:1534.5,sunNirayana:0,ishtaPala:1}),/पूर्णांक/);
});
test('exact bhogya boundary advances to the next sayana sign',()=>{
 const args={...base,sunNirayana:d(1,5,52,40)};
 const start=lagnaSadhanaKhemraj({...args,ishtaPala:0});
 const r=lagnaSadhanaKhemraj({...args,ishtaPala:start.bhogyaPala});
 close(r.lagnaSayana,60);close(ishtaFromLagnaKhemraj({...args,lagnaNirayana:r.lagnaNirayana}).ishtaPala,start.bhogyaPala);
});
test('p60: same sign lower longitude, 59 ghati 1 pala in whole-pala source',()=>{
 const ayan=d(0,18,10);
 const args={...base,sunNirayana:d(1,24,49,7)-ayan,lagnaNirayana:d(1,17,47,11)-ayan};
 const r=ishtaFromLagnaKhemraj(args);
 close(r.ishtaPala,3541,1);
 const calc=lagnaSadhanaKhemraj({...args,ishtaPala:r.ishtaPala});
 close(calc.lagnaNirayana,args.lagnaNirayana);
});
