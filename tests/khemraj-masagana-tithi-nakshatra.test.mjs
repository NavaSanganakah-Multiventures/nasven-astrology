import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PINDA_PHALA_GHATI,masaganaPindaPhalaKhemraj,masaganaSphutaTithiKhemraj,masaganaSphutaNakshatraKhemraj} from '../src/panchanga/masagana-tithi-nakshatra-khemraj.mjs';
const v=(i,g,p)=>i*3600+g*60+p;
const obj=(i,g,p)=>({totalPala:v(i,g,p),index:i,ghati:g,pala:p});
test('p199 derived pinda dhruva17|18|42 +15 ->p201 4|18|42, correction +19|56',()=>{
 const r=masaganaPindaPhalaKhemraj({pindaDhruvaPala:v(17,18,42),tithi:15});
 assert.deepEqual(r.pinda,obj(4,18,42));assert.equal(r.basePala,19*60);assert.equal(r.interpolationPala,56);assert.equal(r.correctionPala,v(0,19,56));
});
test('pp201–202 source true tithi5|31|46; retain exact intermediate arithmetic',()=>{
 const r=masaganaSphutaTithiKhemraj({varadiPala:v(4,35,6),tithi:15,solarCorrectionPala:-v(0,8,16),pindaCorrectionPala:v(0,19,56)});
 assert.deepEqual(r.mean,obj(5,20,6));assert.deepEqual(r.solarCorrected,obj(5,11,50));assert.deepEqual(r.corrected,obj(5,31,46));
});
test('p202 Bharani ordinal2 with remaining 25|46',()=>{
 const r=masaganaSphutaNakshatraKhemraj({nakshatraDhruvaPala:v(14,39,16),tithi:15,tithiVaradiPala:v(5,31,46),solarCorrectionPala:-v(0,8,16)});
 assert.equal(r.ordinal,2);assert.equal(r.ghati,25);assert.equal(r.pala,46);
});
test('p201 symmetric table, signed interpolation at half-cycle and endpoint',()=>{
 assert.deepEqual(PINDA_PHALA_GHATI,[0,5,10,15,19,22,24,25,24,22,19,15,10,5,0]);
 for(const [i,expected] of [[0,0],[7,1500],[14,0],[21,-1500],[27,-300]])assert.equal(masaganaPindaPhalaKhemraj({pindaDhruvaPala:v(i,0,0),tithi:0}).correctionPala,expected);
 const pos=masaganaPindaPhalaKhemraj({pindaDhruvaPala:v(4,18,42),tithi:0});
 const neg=masaganaPindaPhalaKhemraj({pindaDhruvaPala:v(18,18,42),tithi:0});assert.equal(neg.correctionPala,-pos.correctionPala);
});
test('p202 remaining-time carry is reversed for nakshatra ordinal; normalized wrap',()=>{
 const under=masaganaSphutaNakshatraKhemraj({nakshatraDhruvaPala:v(26,30,0),tithi:1,tithiVaradiPala:0,solarCorrectionPala:0});
 assert.equal(under.dayCarry,-1);assert.equal(under.ordinal,1);
 const over=masaganaSphutaNakshatraKhemraj({nakshatraDhruvaPala:v(1,0,0),tithi:1,tithiVaradiPala:3599,solarCorrectionPala:-1});
 assert.equal(over.dayCarry,1);assert.equal(over.ordinal,1);assert.ok(over.remainingPala<3600);
 assert.throws(()=>masaganaPindaPhalaKhemraj({pindaDhruvaPala:28*3600,tithi:1}));
 assert.throws(()=>masaganaSphutaTithiKhemraj({varadiPala:0,tithi:31,solarCorrectionPala:0,pindaCorrectionPala:0}));
});

test('p201 original literal 7|18|42 is not the p199 dhruva under the source 28-cycle',()=>{
 const worked=masaganaPindaPhalaKhemraj({pindaDhruvaPala:v(17,18,42),tithi:15});
 const literal=masaganaPindaPhalaKhemraj({pindaDhruvaPala:v(7,18,42),tithi:15});
 assert.deepEqual(worked.pinda,obj(4,18,42));
 assert.equal(worked.correctionPala,v(0,19,56));
 assert.deepEqual(literal.pinda,obj(22,18,42));
 assert.equal(literal.correctionPala,-v(0,23,23));
 assert.equal(v(7,18,42)+v(15,0,0)-v(18,0,0),v(4,18,42)); // printed example's 18, not source cycle
});
