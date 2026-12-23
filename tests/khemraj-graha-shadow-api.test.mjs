import test from 'node:test';
import assert from 'node:assert/strict';
import {grahaShadowFromElapsedKhemraj,grahaNightFromShadowKhemraj} from '../src/api/graha-shadow-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const geometry={signedSharaPratiAngula:65*60+44,palabhaPratiAngula:345,signedCharaPala:59};
const shared={eastCorrectedGrahaVikala:v(4,10,29,50),moon:true,geometry};
const forward={...shared,lagnaVikala:v(8,16,24,22),elapsedParts:{bhogyaPala:15,bhuktaPala:46,intermediateUdayaPala:[1357]}};
const inverse={...shared,sunVikala:v(0,23,25,48),nataDirection:'west',riseParts:{bhogyaPala:15,bhuktaPala:133,intermediateUdayaPala:[335,335]},shadowPratiAngula:634,estimatedNightPala:600};
test('pp159–162 Moon, exact elapsed, corrected chara, mean haar and forward shadow',()=>{
 const r=grahaShadowFromElapsedKhemraj(forward);
 assert.equal(r.sourceGeometryVisible,true);
 assert.equal(r.elapsedPala,1409);assert.equal(r.geometry.day.totalVipala,4484);assert.equal(r.geometry.day.dayLengthPala,1948);
 assert.equal(r.signedNataPala,435);assert.equal(Math.round(r.haar.madhyamaHaar*60),128*60+56);
 assert.equal(Math.round(r.haar.haar*60),7*60+25);assert.equal(Math.round(r.geometry.dividend.dividend*60),117*60+55);
 assert.equal(Math.round(r.shadow.karna*60),15*60+53);
 assert.equal(Math.round(r.shadow.shadow*3600),10*3600+24*60+18); // printed 10;34
});
test('pp162–164 measured printed shadow inverse, report 5 pala difference in final night',()=>{
 const r=grahaNightFromShadowKhemraj(inverse);
 assert.equal(r.signedNataPala,440); // 7;20, print 7;15
 assert.equal(r.grahaElapsedPala,1423); // 23;43, print 23;38
 assert.equal(r.rise.signedRisePala,-818);
 assert.equal(r.night.nightElapsedPala,605); // 10;05, print 10;00
 const {shadowPratiAngula,...reflect}=inverse;
 assert.deepEqual(grahaNightFromShadowKhemraj({...reflect,reflection:{distancePratiAngula:634,eyeHeightPratiAngula:720}}),r);
});
test('explicit geometry, source horizon boundary, and incompatible measurements',()=>{
 assert.equal(grahaShadowFromElapsedKhemraj({...forward,lagnaVikala:forward.eastCorrectedGrahaVikala}).shadow,null);
 assert.throws(()=>grahaShadowFromElapsedKhemraj({...forward,geometry:{...geometry,palabhaPratiAngula:0}}),/palabhaPratiAngula/);
 assert.throws(()=>grahaNightFromShadowKhemraj({...inverse,reflection:{distancePratiAngula:634,eyeHeightPratiAngula:720}}),/exactly one/);
 assert.throws(()=>grahaNightFromShadowKhemraj({...inverse,nataDirection:'unknown'}),/east or west/);
 assert.throws(()=>grahaNightFromShadowKhemraj({...inverse,moon:false}),/applies only/);
});
