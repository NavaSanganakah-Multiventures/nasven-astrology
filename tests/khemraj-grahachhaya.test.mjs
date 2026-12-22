import test from 'node:test';
import assert from 'node:assert/strict';
import {nightlyEventTimeKhemraj,moonNightEventTimeKhemraj,grahaShadowVisibilityKhemraj,grahaElapsedFromRisingKhemraj,grahaDayLengthKhemraj,grahaNataKhemraj,grahaElapsedFromNataKhemraj,reflectedGrahaShadowKhemraj,grahaRiseRelativeSunsetKhemraj,grahaNightElapsedKhemraj} from '../src/astodaya/night-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const p=(g,m)=>g*60+m;
test('p158 Jupiter first night set14;49, second after chalana14;46',()=>{
 assert.equal(nightlyEventTimeKhemraj({bhuktaPala:179,bhogyaPala:64,intermediateUdayaPala:[342,304]}),889);
 assert.equal(nightlyEventTimeKhemraj({bhuktaPala:240,bhogyaPala:0,intermediateUdayaPala:[646]}),886);
 assert.equal(moonNightEventTimeKhemraj({basePala:600,event:'rise'}),629);
 assert.equal(moonNightEventTimeKhemraj({basePala:600,event:'set'}),610);
});
test('pp159–160 source Moon visible, elapsed23;29 from bhogya15 + bhukta46 +1357 minus9',()=>{
 assert.equal(grahaShadowVisibilityKhemraj({eastCorrectedGrahaVikala:v(4,10,29,50),lagnaVikala:v(8,16,24,22)}),true);
 assert.equal(grahaElapsedFromRisingKhemraj({grahaBhogyaPala:15,lagnaBhuktaPala:46,intermediateUdayaPala:[1357],moon:true}),p(23,29));
});
test('pp161–163 source shara65;44, palabha5;45, chara59 -> day32;28 and nata7;15',()=>{
 const r=grahaDayLengthKhemraj({signedSharaPratiAngula:65*60+44,palabhaPratiAngula:345,signedCharaPala:59});
 assert.deepEqual(r,{correctionVipala:944,totalVipala:4484,wholeCharaPala:74,halfDayPala:p(16,14),dayLengthPala:p(32,28)});
 assert.equal(grahaNataKhemraj({elapsedPala:p(23,29),dayLengthPala:r.dayLengthPala}),p(7,15));
 assert.equal(grahaElapsedFromNataKhemraj({signedNataPala:p(7,15),halfDayPala:r.halfDayPala,moon:true}),p(23,38));
});
test('pp163–164 exact night time: rise13;38 before sunset, elapsed23;38, difference10 ghati',()=>{
 const interval=nightlyEventTimeKhemraj({bhuktaPala:133,bhogyaPala:15,intermediateUdayaPala:[335,335]});
 assert.equal(interval,p(13,38));
 const rise=grahaRiseRelativeSunsetKhemraj({eastCorrectedGrahaVikala:v(4,10,29,50),sunVikala:v(0,23,25,48),intervalPala:interval});
 assert.equal(rise.signedRisePala,-p(13,38));
 assert.deepEqual(grahaNightElapsedKhemraj({grahaElapsedPala:p(23,38),signedRisePala:rise.signedRisePala,moon:true,estimatedNightPala:600}),{rawPala:600,correctionPala:0,nightElapsedPala:600});
});
test('p162 proportional reflection shadow, with no hardcoded example geometry',()=>{
 assert.equal(reflectedGrahaShadowKhemraj({distancePratiAngula:600,eyeHeightPratiAngula:1200}),360);
});
test('p164 lunar estimated time correction subtracts when computed is greater, adds when smaller',()=>{
 assert.equal(grahaNightElapsedKhemraj({grahaElapsedPala:660,signedRisePala:0,moon:true,estimatedNightPala:600}).correctionPala,-2);
 assert.equal(grahaNightElapsedKhemraj({grahaElapsedPala:540,signedRisePala:0,moon:true,estimatedNightPala:600}).correctionPala,2);
});
