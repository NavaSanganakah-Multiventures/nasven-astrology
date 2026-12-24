import test from 'node:test';import assert from 'node:assert/strict';
import {pataSelectedPartsKhemraj,sourcePataKhemraj,pataMiddleGeometryKhemraj} from '../src/api/source-pata-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const p=(g,m)=>g*60+m;
const input={kind:'vaidhriti',ayanamshaVikala:v(0,18,11),nakshatraDurationPala:p(62,55),previousYogaEndPala:p(30,1),meanSunSayanaVikala:v(1,20,32,31),meanRahuSayanaVikala:v(1,13,21,37)};
test('pp183–196 full source intermediate-to-contact example with selected six parts',()=>{
 const r=sourcePataKhemraj(input);
 assert.equal(r.yogaPala,24*3600+p(16,21));
 assert.equal(r.mean.signedMeanPala,-p(14,10));
 assert.equal(r.possibility.sagarbhaVikala,v(3,3,54,8));
 assert.equal(r.direction.state,'future');assert.equal(r.shara.correctedSharaVikala,v(0,43,49));
 assert.deepEqual(r.parts.kranti.signedParts,[13,14,16,16,18,18]);
 assert.deepEqual(r.parts.shara.signedParts,[0,0,0,1,1,2]);
 assert.deepEqual(r.parts.shara.entries.map(x=>x.sign),[-1,1,1,1,1,1]);
 assert.deepEqual(r.parts.correctedPartsVikala,[14,15,17,18,20,21].map(x=>x*3600));
 assert.equal(r.offset.signedMiddleOffsetPala,p(67,17));
 assert.equal(r.offset.halfDurationPala,p(7,10));assert.equal(r.middlePala,p(53,7));
 assert.deepEqual(r.contacts,{start:{dayOffset:0,pala:p(45,57)},middle:{dayOffset:0,pala:p(53,7)},end:{dayOffset:1,pala:17}});
 assert.equal(r.approximateMoon.moonVikala,v(10,9,27,29));
 assert.equal(r.comparisonContacts,null);
});
test('p187 uncertain hypothetical rejected by sandhi, not fabricated contacts',()=>{
 const r=sourcePataKhemraj({...input,meanSunSayanaVikala:v(1,27),meanRahuSayanaVikala:v(6,15)});
 assert.equal(r.sourcePossible,false);assert.equal(r.sandhi.deltaVikala,v(0,4,48));assert.equal(r.contacts,null);
});
test('reverse table boundary, explicit comparison, and unsupported source inputs',()=>{
 const r=pataSelectedPartsKhemraj({sunSayanaVikala:v(0,1),sagarbhaVikala:v(0,2),state:'future'});
 assert.deepEqual(r.kranti.entries.map(x=>x.tableIndex),[0,35,34,33,32,31]);
 assert.deepEqual(r.kranti.entries.map(x=>x.sign),[1,-1,-1,-1,-1,-1]);
 assert.throws(()=>pataSelectedPartsKhemraj({sunSayanaVikala:0,sagarbhaVikala:1,state:'future'}),/Exact quadrant/);
 const c=sourcePataKhemraj({...input,comparisonMiddlePala:p(53,10)});
 assert.equal(c.contacts.middle.pala,p(53,7));assert.equal(c.comparisonContacts.middle.pala,p(53,10));
 assert.throws(()=>sourcePataKhemraj({...input,meanRahuSayanaVikala:NaN}),/meanRahu/);
 assert.throws(()=>sourcePataKhemraj({...input,date:'2020-01-01'}),/Unsupported input/);
});
test('mixed signed and exhausted table intervals report explicit unavailability',()=>{
 const mixed=sourcePataKhemraj({...input,meanSunSayanaVikala:3600,meanRahuSayanaVikala:3600});
 assert.equal(mixed.contacts,null);assert.equal(mixed.unavailableReason,'nonpositive signed source parts');
 const exhausted=sourcePataKhemraj({...input,meanSunSayanaVikala:56*3600,meanRahuSayanaVikala:169*3600});
 assert.equal(exhausted.contacts,null);assert.equal(exhausted.unavailableReason,'nonpositive signed source extension parts');
 assert.equal(exhausted.additionalParts.correctedPartsVikala.length,9);
 assert.ok(exhausted.additionalParts.correctedPartsVikala.slice(6).some(n=>n<=0));
});

test('pp194–195 rule-derived continuation exhausts six and uses next three selected parts',()=>{
 // Artificial coordinates (NOT a separate printed example). Compute the
 // first correction from kranti 3 / 13 (830 whole vikala), then apply it to
 // all nine signed entries; no change to the original six.
 const r=sourcePataKhemraj({...input,meanSunSayanaVikala:80.5*3600,meanRahuSayanaVikala:30.5*3600});
 const kranti=[3,5,7,8,10,12,13,14,16],shara=[-2,-1,-1,0,0,0,0,1,1];
 assert.deepEqual(r.additionalParts.kranti.signedParts,kranti);
 assert.deepEqual(r.additionalParts.shara.signedParts,shara);
 const expected=kranti.map((k,i)=>(k+shara[i])*3600+830);
 assert.deepEqual(r.additionalParts.correctedPartsVikala,expected);
 assert.deepEqual(r.parts.correctedPartsVikala,expected.slice(0,6));
 assert.equal(r.shara.correctedSharaVikala,152880);
 // Laghu remainder 1800/5 = 360 vikala; first six sum 152580.
 const raw=152880+Math.floor(expected[0]*360/3600);
 const remainder=raw-expected.slice(0,6).reduce((a,b)=>a+b,0);
 assert.equal(remainder,743);
 const steps=6*3600+Math.floor(remainder*3600/expected[6])-360;
 assert.equal(r.offset.usedParts,6);
 assert.equal(r.offset.stepsVikala,steps);
 assert.equal(r.offset.signedMiddleOffsetPala,Math.floor(steps*3*p(62,55)/(3600*8)));
 assert.equal(r.offset.halfDurationPala,Math.floor(122*60*3600/expected[6]));
 assert.deepEqual(r.contacts,{start:{dayOffset:1,pala:3371},middle:{dayOffset:2,pala:324},end:{dayOffset:2,pala:877}});
 assert.equal(sourcePataKhemraj(input).additionalParts,undefined);
 assert.throws(()=>pataSelectedPartsKhemraj({sunSayanaVikala:1,sagarbhaVikala:2,state:'future',partCount:7}),/partCount/);
});
test('p196 moved Sun Moon Rahu, corrected shara, and final kranti difference exactly match',()=>{
 const r=sourcePataKhemraj(input).middleGeometry;
 assert.equal(r.sunMotionVikala,p(67,17)); // p185 + p194 computed offset, p195 midpoint; p196 printed times give 67;10
 assert.equal(r.sunSayanaVikala,v(1,21,39,48));
 assert.equal(r.moonSayanaVikala,v(10,23,43,0));
 assert.equal(r.rahuNirayanaVikala,v(0,25,7,3));
 assert.equal(r.rahuSayanaVikala,v(1,13,18,3));
 assert.equal(r.viraahuMoonVikala,v(9,10,24,57));
 assert.equal(r.correctedSharaVikala,v(0,43,50,19));
 assert.equal(r.signedLunarSharaVikala,-v(0,4,23,2));
 assert.equal(r.sunKrantiVikala,v(0,18,30,57));
 assert.equal(r.moonBareKrantiVikala,-v(0,13,50,10));
 assert.equal(r.moonTrueKrantiVikala,-v(0,18,13,12));
 assert.equal(r.magnitudeDifferenceVikala,v(0,0,17,45));
});
test('p196 literal printed chalan comparison is distinct; backward motion and invalid inputs',()=>{
 const {previousYogaEndPala,...i}=input;
 const calc=pataMiddleGeometryKhemraj({...i,signedMiddleOffsetPala:p(67,10)});
 assert.equal(calc.sunSayanaVikala,v(1,21,39,41));
 assert.equal(calc.moonSayanaVikala,v(10,23,41,31));
 assert.equal(calc.rahuNirayanaVikala,v(0,25,7,4));
 assert.equal(calc.magnitudeDifferenceVikala,v(0,0,17,10));
 const back=pataMiddleGeometryKhemraj({...i,signedMiddleOffsetPala:-p(1,0)});
 assert.equal(back.sunMotionVikala,-60);assert.ok(back.moonMotionVikala<0);
 assert.ok(back.rahuMotionVikala>0);
 assert.throws(()=>pataMiddleGeometryKhemraj({...i,signedMiddleOffsetPala:NaN}),/signedMiddleOffsetPala/);
 assert.throws(()=>pataMiddleGeometryKhemraj({...i,signedMiddleOffsetPala:0,date:'2026-12-24'}),/Unsupported input/);
});

test('original pp185/194–196 literal printed times and initial Moon digit differ from worked values',()=>{
 // p185 mean time from previous day 45;50. p194 printed 45;55 and final 53;50.
 const printedP194Middle=p(53,50);
 const r=sourcePataKhemraj({...input,comparisonMiddlePala:printedP194Middle});
 assert.equal(3600+r.mean.signedMeanPala,p(45,50));
 assert.equal(r.offset.signedMiddleOffsetPala,p(67,17));
 assert.equal(p(45,55)+r.offset.signedMiddleOffsetPala-3600,p(53,12));
 assert.equal(printedP194Middle-(p(45,55)+r.offset.signedMiddleOffsetPala-3600),38);
 assert.equal(3600+p(53,7)-p(45,57),p(67,10)); // p196 literal time interval
 assert.deepEqual(r.comparisonContacts,{start:{dayOffset:0,pala:p(46,40)},middle:{dayOffset:0,pala:printedP194Middle},end:{dayOffset:1,pala:p(1,0)}});
 assert.equal(r.contacts.middle.pala,p(53,7)); // p195
 assert.equal(r.approximateMoon.moonVikala,12*108000-input.meanSunSayanaVikala);
 assert.equal(v(10,9,27,39)-r.approximateMoon.moonVikala,10);
 assert.equal(r.approximateMoon.moonSpeedVikala,Math.floor(800*3600*60/p(62,55)));
 assert.equal(r.approximateMoon.moonSpeedVikala,v(0,12,42,54));
 assert.equal(v(0,12,42,55)-r.approximateMoon.moonSpeedVikala,1);
});
