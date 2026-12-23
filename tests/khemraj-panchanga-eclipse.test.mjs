import test from 'node:test';
import assert from 'node:assert/strict';
import {panchangaEclipseInputsKhemraj,panchangaLunarGrasaKhemraj,panchangaLunarBimbaKhemraj,panchangaSolarGrasaKhemraj,panchangaSolarBimbaKhemraj} from '../src/panchanga/eclipse-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const p=(g,m)=>g*60+m;
test('pp127–129 panchanga tithi sum 56;43, vyangya 11|22|16|26',()=>{
 const input=panchangaEclipseInputsKhemraj({tithiElapsedPala:p(2,33),tithiRemainingPala:p(54,10),nakshatraElapsedPala:p(20,4),nakshatraRemainingPala:p(38,33),sunVikala:v(1,6,34,37),nodeVikala:v(1,14,18,11)});
 assert.deepEqual(input,{tithiDurationPala:p(56,43),nakshatraDurationPala:p(58,37),vyangyaVikala:v(11,22,16,26)});
 assert.deepEqual(panchangaLunarGrasaKhemraj({durationPala:input.tithiDurationPala,vyangyaVikala:input.vyangyaVikala}),{thresholdVikala:v(0,12,36,41),grasaPratiAngula:458,possible:true});
 assert.deepEqual(panchangaLunarBimbaKhemraj({durationPala:input.tithiDurationPala,sunVikala:v(1,6,34,37)}),
   {moonPratiAngula:664,meanBhuPratiAngula:1697,signedShadowCorrectionPratiAngula:16,bhuPratiAngula:1713});
});
test('pp130–131 nakshatra printed example uses 58;36, lunar grasa7;34 bimba11;04, bhu28;24',()=>{
 const d=p(58,36);
 assert.deepEqual(panchangaLunarGrasaKhemraj({durationPala:d,vyangyaVikala:v(11,22,16,26),method:'nakshatra'}),{thresholdVikala:v(0,12,33,5),grasaPratiAngula:454,possible:true});
 assert.deepEqual(panchangaLunarBimbaKhemraj({durationPala:d,sunVikala:v(1,6,34,37),method:'nakshatra'}),
   {moonPratiAngula:664,meanBhuPratiAngula:1688,signedShadowCorrectionPratiAngula:16,bhuPratiAngula:1704});
});
test('p132 solar tithi 64;49 + supplied nata 1;56;45 exactly gives 7;20',()=>{
 assert.deepEqual(panchangaSolarGrasaKhemraj({durationPala:p(64,49),correctedNataVikala:v(0,1,56,45)}),
   {thresholdVikala:v(0,6,37,22),grasaPratiAngula:440,possible:true});
 // Book prints 7;14 for nakshatra, but its operands give 7;12.
 assert.deepEqual(panchangaSolarGrasaKhemraj({durationPala:p(65,56),correctedNataVikala:v(0,1,56,45),method:'nakshatra'}),
   {thresholdVikala:v(0,6,32,1),grasaPratiAngula:432,possible:true});
});
test('p133 true Sun 8|5|26|20 yields 11;15 bimba and sign correction',()=>{
 assert.deepEqual(panchangaSolarBimbaKhemraj(v(8,5,26,20)),{correctionPratiAngula:25,sunPratiAngula:675});
 assert.deepEqual(panchangaSolarBimbaKhemraj(v(2,5,26,20)),{correctionPratiAngula:-25,sunPratiAngula:625});
});
test('bounds: negative lunar/solar magnitude is no eclipse; invalid duration rejected',()=>{
 assert.equal(panchangaLunarGrasaKhemraj({durationPala:p(56,43),vyangyaVikala:v(0,25)}).possible,false);
 assert.equal(panchangaSolarGrasaKhemraj({durationPala:p(64,49),correctedNataVikala:v(0,8)}).grasaPratiAngula,0);
 assert.throws(()=>panchangaLunarBimbaKhemraj({durationPala:10,sunVikala:0}),/कम से कम/);
});
