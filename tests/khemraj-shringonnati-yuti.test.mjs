import test from 'node:test';import assert from 'node:assert/strict';
import {shringonnatiMoonKhemraj,shringonnatiValanaKhemraj} from '../src/shringonnati/khemraj.mjs';
import {grahaYutiBimbaKhemraj,grahaYutiTimeKhemraj,grahaYutiSeparationKhemraj} from '../src/grahayuti/khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
test('p176 tithi5;7;20 gives elongation61;28 Moon3|19|40|32',()=>assert.deepEqual(shringonnatiMoonKhemraj({sunVikala:v(1,18,12,32),tithiPala:18440,paksha:'shukla'}),{observation:'sunset',elongationVikala:v(2,1,28),moonVikala:v(3,19,40,32)}));
test('p177–178 north horn2;11 and sita4;05',()=>assert.deepEqual(shringonnatiValanaKhemraj({tithiPala:18440,palabhaPratiAngula:345,sunKrantiVikala:v(0,21,44,29),moonKrantiVikala:v(0,20,41,9)}),{preliminaryVikala:v(0,21,21,31),combinedVikala:v(0,22,24,51),signedValanaPratiAngula:131,sitaPratiAngula:245,raisedHorn:'north'}));
test('p180 Mars karna8;52 bimba1;50 Saturn11;13 bimba1;33',()=>{
 assert.deepEqual(grahaYutiBimbaKhemraj({planet:'mangala',shighraKarnaVikala:v(0,8,52)}),{correctionKala:30,bimbaPratiAngula:110});
 assert.deepEqual(grahaYutiBimbaKhemraj({planet:'shani',shighraKarnaVikala:v(0,11,13)}),{correctionKala:-21,bimbaPratiAngula:93});
});
test('p181–183 yuti past5 days26g23p and both10|2|42|9',()=>assert.deepEqual(grahaYutiTimeKhemraj({firstVikala:v(10,6,35,9),secondVikala:v(10,2,58,44),firstSpeedVikala:2570,secondSpeedVikala:183}),{signedIntervalPala:-19583,state:'past',firstAtYutiVikala:v(10,2,42,9),secondAtYutiVikala:v(10,2,42,9)}));
test('p183 separation2;04 vs half-sum1;41.5',()=>assert.deepEqual(grahaYutiSeparationKhemraj({firstSharaPratiAngula:-971,secondSharaPratiAngula:-847,firstBimbaPratiAngula:110,secondBimbaPratiAngula:93}),{separationPratiAngula:124,halfSumPratiAngula:101.5,disksOverlap:false,firstRelativeDirection:'south'}));
test('relative signed motion and equal speed',()=>{
 assert.equal(grahaYutiTimeKhemraj({firstVikala:0,secondVikala:3600,firstSpeedVikala:1200,secondSpeedVikala:-600}).signedIntervalPala,7200);
 assert.equal(grahaYutiTimeKhemraj({firstVikala:0,secondVikala:3600,firstSpeedVikala:600,secondSpeedVikala:600}).state,'undefined');
});

test('last-quarter Krishna uses remaining tithi, not absolute 30-tithi number',()=>{
 const moon=shringonnatiMoonKhemraj({sunVikala:v(1,0),tithiPala:3600,paksha:'krishna'});
 assert.deepEqual(moon,{observation:'sunrise',elongationVikala:v(0,12),moonVikala:v(0,18)});
 assert.doesNotThrow(()=>shringonnatiMoonKhemraj({sunVikala:0,tithiPala:28800,paksha:'krishna'}));
 for(const tithiPala of [0,28801,20*3600,NaN])assert.throws(()=>shringonnatiMoonKhemraj({sunVikala:0,tithiPala,paksha:'krishna'}),/tithiPala/);
});
test('conjunction now, coincident equal motion, and nonzero sub-pala sign',()=>{
 const args={firstVikala:100,secondVikala:100,firstSpeedVikala:7200,secondSpeedVikala:0};
 assert.deepEqual(grahaYutiTimeKhemraj(args),{signedIntervalPala:0,state:'now',firstAtYutiVikala:100,secondAtYutiVikala:100});
 assert.equal(grahaYutiTimeKhemraj({...args,secondSpeedVikala:7200}).state,'coincident');
 const future=grahaYutiTimeKhemraj({...args,secondVikala:101});
 const past=grahaYutiTimeKhemraj({...args,secondVikala:99});
 assert.equal(future.signedIntervalPala,0);assert.equal(future.state,'future');
 assert.equal(past.signedIntervalPala,0);assert.equal(past.state,'past');
 assert.throws(()=>grahaYutiTimeKhemraj({...args,firstSpeedVikala:NaN}),/firstSpeedVikala/);
});

test('invalid planet, paksha and negative bimba explicitly refused',()=>{
 assert.throws(()=>grahaYutiBimbaKhemraj({planet:'unknown',shighraKarnaVikala:32000}),/unknown tara/);
 assert.throws(()=>grahaYutiBimbaKhemraj({planet:'mangala',shighraKarnaVikala:5000000}),/negative bimba/);
 assert.throws(()=>shringonnatiMoonKhemraj({sunVikala:0,tithiPala:3600,paksha:'invalid'}),/paksha/);
});
