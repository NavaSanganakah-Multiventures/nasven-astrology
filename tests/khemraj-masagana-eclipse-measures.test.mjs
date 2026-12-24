import {test} from 'node:test';import assert from 'node:assert/strict';
import {masaganaLunarGrasaKhemraj,masaganaLunarBimbaKhemraj,masaganaNextMonthKhemraj} from '../src/panchanga/masagana-eclipse-measures-khemraj.mjs';
const p=(i,g,m=0)=>i*3600+g*60+m;
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const obj=(i,g,m)=>({totalPala:p(i,g,m),index:i,ghati:g,pala:m});
test('p205 printed difference3 ghati, bhuja7°2′, plus quarter; lunar grasa8|34',()=>{
 const r=masaganaLunarGrasaKhemraj({pindaDifferencePala:180,bhujaVikala:v(0,7,2),sourceDirection:'add'});
 assert.deepEqual(r,{correctionPratiAngula:45,thresholdUnits:12*60+45,gapUnits:5*60+43,grasaPratiAngula:8*60+34,possible:true});
});
test('p206 printed Moon11|10 and earth shadow28|48',()=>{
 assert.deepEqual(masaganaLunarBimbaKhemraj({pindaDifferencePala:180,sourceDirection:'add'}),{moonCorrectionPratiAngula:30,bhuCorrectionPratiAngula:108,moonPratiAngula:11*60+10,bhuPratiAngula:28*60+48});
});
test('p205–206: disputed interval direction is explicit, no guessed default',()=>{
 assert.throws(()=>masaganaLunarGrasaKhemraj({pindaDifferencePala:180,bhujaVikala:0}),/direction/);
 assert.throws(()=>masaganaLunarBimbaKhemraj({pindaDifferencePala:180}),/direction/);
 assert.equal(masaganaLunarBimbaKhemraj({pindaDifferencePala:180,sourceDirection:'subtract'}).moonPratiAngula,10*60+10);
 assert.equal(masaganaLunarGrasaKhemraj({pindaDifferencePala:0,bhujaVikala:v(0,15),sourceDirection:'add'}).possible,false);
});
test('pp206–207 source monthly recurrence: varadi6|6|56, pinda19|18|42, nakshatra16|50|16, Rahu1|3|28',()=>{
 const r=masaganaNextMonthKhemraj({varadiPala:p(4,35,6),pindaPala:p(17,18,42),nakshatraPala:p(14,39,16),rahuVikala:v(1,5,2)});
 assert.deepEqual(r,{varadi:obj(6,6,56),pinda:obj(19,18,42),nakshatra:obj(16,50,16),rahuVikala:v(1,3,28)});
});
test('monthly recurrence wraps each source period and Rahu across zero',()=>{
 const r=masaganaNextMonthKhemraj({varadiPala:p(6,59,59),pindaPala:p(27,0),nakshatraPala:p(26,0),rahuVikala:0});
 assert.equal(r.varadi.index,1);assert.equal(r.pinda.index,1);assert.equal(r.nakshatra.index,1);assert.equal(r.rahuVikala,v(11,28,26));
 assert.throws(()=>masaganaNextMonthKhemraj({varadiPala:-1,pindaPala:0,nakshatraPala:0,rahuVikala:0}));
});

test('p207 original printed starting pinda17|18|48 gives six-pala difference from printed next month',()=>{
 const input={varadiPala:p(4,35,6),pindaPala:p(17,18,42),nakshatraPala:p(14,39,16),rahuVikala:v(1,5,2)};
 const worked=masaganaNextMonthKhemraj(input);
 const literal=masaganaNextMonthKhemraj({...input,pindaPala:p(17,18,48)});
 const printedNextPinda=p(19,18,42);
 assert.equal(worked.pinda.totalPala,printedNextPinda);
 assert.deepEqual(literal.pinda,obj(19,18,48));
 assert.equal(literal.pinda.totalPala-printedNextPinda,6);
 assert.deepEqual({...literal,pinda:worked.pinda},worked);
});
