import test from 'node:test';import assert from 'node:assert/strict';
import {pataYogaThresholdsKhemraj,pataMeanTimeKhemraj,pataPossibilityKhemraj,pataSandhiKhemraj,pataSharaKhemraj,pataKrantiIndexKhemraj,pataCorrectedPartsKhemraj,pataMiddleFromPartsKhemraj,pataContactsKhemraj,pataMoonKhemraj} from '../src/pata/khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const p=(g,m)=>g*60+m;
test('pp184–185 ayanamsha18;11, yoga thresholds and mean time',()=>{
 assert.deepEqual(pataYogaThresholdsKhemraj(v(0,18,11)),{correctionPala:9819,vyatipataYogaPala:10*3600+p(46,21),vaidhritiYogaPala:24*3600+p(16,21)});
 assert.deepEqual(pataMeanTimeKhemraj({yogaFractionPala:p(16,21),nakshatraDurationPala:p(62,55),previousYogaEndPala:p(30,1)}),{yogaCorrectionPala:p(15,49),signedMeanPala:-p(14,10)});
});
test('p187 hypothetical sandhi67;12 and excess4;48',()=>{
 const r=pataPossibilityKhemraj({sunVikala:v(1,27),rahuVikala:v(6,15)});
 assert.equal(r.sourceState,'requiresSandhi');
 assert.deepEqual(pataSandhiKhemraj({sunVikala:v(1,27),sagarbhaVikala:r.sagarbhaVikala,samePada:true}),{sandhiVikala:v(0,67,12),deltaVikala:v(0,4,48),sourcePossible:false});
});
test('pp189–191 shara45, haar37;50;33 and corrected43;49',()=>{
 let r=pataSharaKhemraj({sunVikala:v(1,20,32,31),sagarbhaVikala:v(3,3,54,8)});
 assert.equal(r.sharaVikala,v(0,45));assert.equal(r.haarVikala,v(0,37,50,33));assert.equal(r.correctedSharaVikala,v(0,43,49));
 assert.deepEqual(pataKrantiIndexKhemraj(v(1,20,32,31)),{index:10,remainderVikala:v(0,0,32,31),gataPart:14});
});
test('pp193–195 selected source kranti/shara parts and midpoint interval',()=>{
 const parts=pataCorrectedPartsKhemraj({krantiParts:[13,14,16,16,18,18],signedSharaParts:[0,0,0,1,1,2]});
 assert.deepEqual(parts,[14,15,17,18,20,21].map(x=>x*3600));
 const r=pataMiddleFromPartsKhemraj({partsVikala:parts,correctedSharaVikala:v(0,43,49),sunRemainderVikala:v(0,0,32,31),nakshatraDurationPala:p(62,55)});
 assert.equal(r.laghuVikala,390);assert.equal(r.usedParts,2);assert.equal(r.halfDurationPala,p(7,10));
 assert.ok(Math.abs(r.signedMiddleOffsetPala-p(67,17))<=2);
 assert.deepEqual(pataContactsKhemraj({middlePala:p(53,7),halfDurationPala:p(7,10)}),{start:{dayOffset:0,pala:p(45,57)},middle:{dayOffset:0,pala:p(53,7)},end:{dayOffset:1,pala:17}});
});
test('p196 Vaidhriti approximate Moon10|9|27|29 from Sun1|20|32|31',()=>{
 let r=pataMoonKhemraj({sunVikala:v(1,20,32,31),nakshatraDurationPala:p(62,55),kind:'vaidhriti'});
 assert.equal(r.moonVikala,v(10,9,27,29));assert.ok(Math.abs(r.moonSpeedVikala-v(0,12,42,55))<=2);
});
import {pataDirectionKhemraj} from '../src/pata/khemraj.mjs';
test('p188 same hemisphere and first quadrant -> future Vaidhriti',()=>{
 assert.deepEqual(pataDirectionKhemraj({sunVikala:v(1,20,32,31),sagarbhaVikala:v(3,3,54,8),sharaVikala:v(0,45)}),{reversed:false,state:'future'});
});
