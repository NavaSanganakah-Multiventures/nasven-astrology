import {test} from 'node:test';import assert from 'node:assert/strict';
import {purvaShakaAharganaKhemraj,purvaShakaMadhyamaKhemraj,purvaShakaSuryaKhemraj} from '../src/core/purva-shaka-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const args={shaka:1441,gataMasa:3,gataTithi:14};
test('pp208–209 source Shaka1441 Ashadha Shukla15, backward ahargana282 Wednesday',()=>{
 assert.deepEqual(purvaShakaAharganaKhemraj(args),{years:1,chakra:0,shesha:1,madhyamaMasagana:9,adhikaMasa:1,masagana:10,madhyamaAhargana:286,kshayaDina:4,ahargana:282,varaIndex:2,vara:'बुधवार'});
});
test('p209 same source Sun origin11|19|41 − born9|7|56|26 =2|11|44|34',()=>{
 const r=purvaShakaSuryaKhemraj(args);
 assert.equal(r.aharganotpannaVikala,v(9,7,56,26));assert.equal(r.originVikala,v(11,19,41));assert.equal(r.grahaVikala,v(2,11,44,34));
});
test('p209 backward generic calculation carries cycle dhruva and normalizes negative',()=>{
 assert.deepEqual(purvaShakaMadhyamaKhemraj({chakra:2,dhruvaVikala:100,kshepakaVikala:3,aharganotpannaVikala:500}),{dhruvaChakraVikala:200,originVikala:203,grahaVikala:1295703});
});
test('explicit unsupported epoch/cycle cases and source input validation',()=>{
 assert.throws(()=>purvaShakaAharganaKhemraj({...args,shaka:1442}));
 assert.throws(()=>purvaShakaAharganaKhemraj({...args,shaka:1431}),/rollover/);
 assert.throws(()=>purvaShakaAharganaKhemraj({...args,gataTithi:30}));
 assert.throws(()=>purvaShakaMadhyamaKhemraj({chakra:1.5,dhruvaVikala:0,kshepakaVikala:0,aharganotpannaVikala:0}));
});

test('generic born angle must be normalized; Sun wrapper removes complete revolutions',()=>{
 assert.throws(()=>purvaShakaMadhyamaKhemraj({chakra:1,dhruvaVikala:0,kshepakaVikala:0,aharganotpannaVikala:1296000}),/aharganotpannaVikala/);
 const r=purvaShakaSuryaKhemraj({shaka:1440,gataMasa:0,gataTithi:0});
 assert.ok(r.ahargana>366);
 assert.ok(r.aharganotpannaVikala>=0 && r.aharganotpannaVikala<1296000);
 assert.equal(r.grahaVikala,(r.originVikala-r.aharganotpannaVikala+1296000)%1296000);
});

// pp207–208 shlokas1–2 state the quotient as chakra, but do not
// specify negative division or cycle borrowing. This diagnostic is NOT
// a source calculation: the alternatives are arithmetic counterexamples
// to treating the unsupported rollover as an invariant re-expression.
test('p208 hypothetical signed division and cycle borrowing disagree; source rollover remains rejected',()=>{
 const hypothetical=(chakra,shesha,gataMasa,gataTithi,quotient)=>{
  const madhyamaMasagana=12*shesha-gataMasa;
  const adhikaMasa=quotient((madhyamaMasagana+2*chakra+24)/33);
  const madhyamaAhargana=30*(madhyamaMasagana+adhikaMasa)-gataTithi+Math.floor(chakra/6);
  const kshayaDina=quotient(madhyamaAhargana/64)||0;
  const ahargana=madhyamaAhargana-kshayaDina;
  return {madhyamaMasagana,adhikaMasa,madhyamaAhargana,kshayaDina,ahargana,varaIndex:((5*chakra+ahargana)%7+7)%7};
 };
 // Anchor the diagnostic arithmetic independently to the printed p208–209 example.
 assert.deepEqual(hypothetical(0,1,3,14,Math.floor),{madhyamaMasagana:9,adhikaMasa:1,madhyamaAhargana:286,kshayaDina:4,ahargana:282,varaIndex:2});
 const first={shaka:1431,gataMasa:1,gataTithi:19};
 const floor=hypothetical(1,0,1,19,Math.floor);
 const trunc=hypothetical(1,0,1,19,Math.trunc);
 const borrowed=hypothetical(0,11,1,19,Math.floor);
 assert.deepEqual(floor,{madhyamaMasagana:-1,adhikaMasa:0,madhyamaAhargana:-49,kshayaDina:-1,ahargana:-48,varaIndex:6});
 assert.deepEqual(trunc,{madhyamaMasagana:-1,adhikaMasa:0,madhyamaAhargana:-49,kshayaDina:0,ahargana:-49,varaIndex:5});
 assert.deepEqual(borrowed,{madhyamaMasagana:131,adhikaMasa:4,madhyamaAhargana:4031,kshayaDina:62,ahargana:3969,varaIndex:0});
 assert.equal(borrowed.ahargana-floor.ahargana,4017);
 assert.throws(()=>purvaShakaAharganaKhemraj(first),/rollover/);
 const second={shaka:1387,gataMasa:1,gataTithi:0};
 assert.deepEqual(hypothetical(5,0,1,0,Math.floor),{madhyamaMasagana:-1,adhikaMasa:1,madhyamaAhargana:0,kshayaDina:0,ahargana:0,varaIndex:4});
 assert.deepEqual(hypothetical(4,11,1,0,Math.floor),{madhyamaMasagana:131,adhikaMasa:4,madhyamaAhargana:4050,kshayaDina:63,ahargana:3987,varaIndex:3});
 assert.throws(()=>purvaShakaAharganaKhemraj(second),/rollover/);
});
