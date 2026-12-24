import test from 'node:test';import assert from 'node:assert/strict';
import {pataSelectedPartsKhemraj,sourcePataKhemraj} from '../src/api/source-pata-khemraj.mjs';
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
 assert.equal(exhausted.contacts,null);assert.equal(exhausted.unavailableReason,'additional three source parts required');
});
