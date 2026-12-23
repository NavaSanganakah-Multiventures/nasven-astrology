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
