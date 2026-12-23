import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dmsToDegrees as d} from '../src/core/units.mjs';
import {sphutaRaviKhemraj,sphutaChandraKhemraj} from '../src/sphutadhikara/manda-khemraj.mjs';
const v=(a,k=0,s=0)=>a*3600+k*60+s;
test('पृ.20–21: रवि के सभी मुद्रित कार्य-चरण और मन्दस्पष्ट 1|5|44|10',()=>{
  const r=sphutaRaviKhemraj(d(1,4,13,42));
  assert.equal(r.kendraVikala,v(43,46,18)); assert.equal(r.quotientVikala,v(4,51,48));
  assert.equal(r.complementVikala,v(15,8,12));assert.equal(r.productVikala,v(73,36,52));
  assert.equal(r.divisorPartVikala,v(8,10,45));assert.equal(r.divisorVikala,v(48,49,15));
  assert.equal(r.magnitudeVikala,v(1,30,28));
  assert.deepEqual(r.dms,{rashi:1,amsha:5,kala:44,vikala:10});
});
test('पृ.26: उच्च 10|14|54|43 से सटीक केन्द्र, मुद्रित चन्द्र 6|24|14|54',()=>{
  const r=sphutaChandraKhemraj(d(6,19,42,17),d(10,14,54,43));
  assert.equal(r.kendraVikala,v(115,12,26));assert.equal(r.bhujaVikala,v(64,47,34));
  assert.equal(r.quotientVikala,v(10,47,55));assert.equal(r.complementVikala,v(19,12,5));
  assert.equal(r.productVikala,v(207,20,54));assert.equal(r.divisorPartVikala,v(10,22,3));
  assert.equal(r.divisorVikala,v(45,37,57));assert.equal(r.magnitudeVikala,v(4,32,37));
  assert.deepEqual(r.dms,{rashi:6,amsha:24,kala:14,vikala:54});
});
test('केन्द्र का चिह्न व सामान्यीकृत कोण: प्रथम छह धन, द्वितीय छह ऋण',()=>{
  for(const fn of [sphutaRaviKhemraj,sphutaChandraKhemraj]){
    const a=fn(10,50),b=fn(50,10);
    assert.equal(a.signedVikala,-b.signedVikala);assert.ok(a.signedVikala>0);
    assert.equal(fn(10,10).magnitudeVikala,0);assert.equal(fn(10,190).magnitudeVikala,0);
    assert.equal(fn(370,410).totalVikala,a.totalVikala);
  }
  assert.throws(()=>sphutaChandraKhemraj(10,undefined),/uchchaDeg/);
});

test('lunar inferred half-vikala tie rounds nonnegative divisor part upward',()=>{
 const r=sphutaChandraKhemraj(0,6/3600);
 assert.equal(r.quotientVikala,1);
 assert.equal(r.productVikala,30);
 assert.equal(r.productVikala/20,1.5);
 assert.equal(r.divisorPartVikala,2);
});
