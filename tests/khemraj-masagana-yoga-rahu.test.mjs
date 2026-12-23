import {test} from 'node:test';
import assert from 'node:assert/strict';
import {masaganaYogaKhemraj,masaganaPurnantaRahuKhemraj,masaganaParvantaSunKhemraj} from '../src/panchanga/masagana-yoga-rahu-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const p=(i,g,m)=>i*3600+g*60+m;
test('p203 source: Sun15|36|0, Moon Bharani2|25|46, yoga18 Variyana 49|46',()=>{
 assert.deepEqual(masaganaYogaKhemraj({solarIndex:15,solarElapsedPala:p(0,36,0),lunarOrdinal:2,lunarRemainingPala:p(0,25,46)}),{yogaOrdinal:18,remainingPala:p(0,49,46),ghati:49,pala:46});
});
test('yoga carry and no-carry wrap, equality convention',()=>{
 assert.equal(masaganaYogaKhemraj({solarIndex:26,solarElapsedPala:10,lunarOrdinal:1,lunarRemainingPala:0}).yogaOrdinal,1);
 assert.equal(masaganaYogaKhemraj({solarIndex:26,solarElapsedPala:10,lunarOrdinal:1,lunarRemainingPala:15}).yogaOrdinal,27);
 assert.equal(masaganaYogaKhemraj({solarIndex:26,solarElapsedPala:10,lunarOrdinal:1,lunarRemainingPala:10}).remainingPala,0);
});
test('p204 source: chakra8 masagana57, Rahu1|5|2',()=>{
 const r=masaganaPurnantaRahuKhemraj({masagana:57,chakra:8});
 assert.equal(r.cycleTermVikala,v(56,22,40));assert.equal(r.monthTermVikala,v(2,29,18));assert.equal(r.sumVikala,v(11,21,58));assert.equal(r.complementVikala,v(0,8,2));assert.equal(r.rahuVikala,v(1,5,2));
});
test('pp204–205 source: Sun6|28|0, delta5|22|58, bhuja 7°2′, eclipse possible',()=>{
 const r=masaganaParvantaSunKhemraj({solarNakshatraPala:p(15,36,0),rahuVikala:v(1,5,2)});
 assert.deepEqual(r,{sunVikala:v(6,28),deltaVikala:v(5,22,58),bhujaVikala:v(0,7,2),eclipsePossible:true});
});
test('strict source limit and validated source input; no actual observational claim',()=>{
 const x=masaganaParvantaSunKhemraj({solarNakshatraPala:0,rahuVikala:v(0,14)});assert.equal(x.eclipsePossible,false);
 assert.equal(masaganaParvantaSunKhemraj({solarNakshatraPala:0,rahuVikala:v(0,13,59,59)}).eclipsePossible,true);
 assert.throws(()=>masaganaParvantaSunKhemraj({solarNakshatraPala:27*3600,rahuVikala:0}));
 assert.throws(()=>masaganaPurnantaRahuKhemraj({masagana:-1,chakra:8}));
});

test('Rahu rejects count overflow at the specific input boundary',()=>{
 assert.throws(()=>masaganaPurnantaRahuKhemraj({masagana:0,chakra:Number.MAX_SAFE_INTEGER}),/chakra/);
 assert.throws(()=>masaganaPurnantaRahuKhemraj({masagana:Number.MAX_SAFE_INTEGER,chakra:0}),/masagana/);
 const chakra=Math.floor(Number.MAX_SAFE_INTEGER/(7*108000+2*3600+50*60));
 assert.ok(Number.isSafeInteger(masaganaPurnantaRahuKhemraj({masagana:0,chakra}).cycleTermVikala));
 assert.throws(()=>masaganaPurnantaRahuKhemraj({masagana:1000,chakra}),/masagana/);
});
