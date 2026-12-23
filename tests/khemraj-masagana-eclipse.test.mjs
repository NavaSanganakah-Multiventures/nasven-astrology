import test from 'node:test';
import assert from 'node:assert/strict';
import {MASAGANA_CONSTANTS,eclipseMasaganaKhemraj,eclipseMonthOffsetsKhemraj,eclipseMonthMeanKhemraj,eclipseMonthChalanaKhemraj} from '../src/masagana/eclipse-khemraj.mjs';
const v=(r,d,k=0,w=0)=>108000*r+3600*d+60*k+w;
const p=(day,ghati,pala)=>3600*day+60*ghati+pala;
test('p109 Shaka 1534 Kartika: cycle 8, mean months 55, intercalary 2, masagana 57',()=>{
  assert.deepEqual(eclipseMasaganaKhemraj({shaka:1534,elapsedMonths:7}),{cycle:8,remainingYears:4,meanMonths:55,intercalaryMonths:2,masagana:57});
});
test('pp107–109 source offsets, table sunlight kshepaka vs zero-vikala worked example',()=>{
  const ex=eclipseMonthOffsetsKhemraj({cycle:8,sunKshepakaExample:true});
  assert.deepEqual(ex,{sun:v(11,21,1),vyangya:v(7,16,54),vritta:v(0,23,39),vara:p(2,5,33)});
  assert.equal(eclipseMonthOffsetsKhemraj({cycle:8}).sun,ex.sun+7);
});
test('pp110–112 exact monthly quantities from masagana 57',()=>{
  const {born,mean}=eclipseMonthMeanKhemraj({cycle:8,masagana:57,sunKshepakaExample:true});
  assert.deepEqual(born,{sun:v(7,8,57,19),vyangya:v(10,8,14,15),vritta:v(1,1,24,52),vara:p(3,14,35)});
  assert.deepEqual(mean,{sun:v(6,29,58,19),vyangya:v(5,25,8,15),vritta:v(1,25,3,52),vara:p(5,20,8)});
});
test('pp112–113 isolated tabulated chalana and signed reversible motions',()=>{
  const zero={sun:0,vyangya:0,vritta:0,vara:0};
  assert.deepEqual(eclipseMonthChalanaKhemraj({mean:zero,fortnightSteps:1}),MASAGANA_CONSTANTS.fortnight);
  assert.deepEqual(eclipseMonthChalanaKhemraj({mean:zero,sixMonthSteps:1}),MASAGANA_CONSTANTS.sixMonths);
  const m=eclipseMonthMeanKhemraj({cycle:8,masagana:57}).mean;
  const a=eclipseMonthChalanaKhemraj({mean:m,fortnightSteps:1,sixMonthSteps:1});
  assert.deepEqual(eclipseMonthChalanaKhemraj({mean:a,fortnightSteps:-1,sixMonthSteps:-1}),m);
});
import {eclipseTithiChalanaKhemraj,eclipseMonthPhalaKhemraj,eclipseMonthTimeKhemraj} from '../src/masagana/eclipse-khemraj.mjs';
test('p114 one tithi correction with source denominators 64/34/93 is signed and reversible',()=>{
  const m=eclipseMonthMeanKhemraj({cycle:8,masagana:57}).mean;
  const shifted=eclipseTithiChalanaKhemraj({mean:m,signedTithis:1});
  assert.equal(shifted.vara-m.vara,3544);
  assert.equal(shifted.sun-m.sun,3495);
  assert.equal(shifted.vritta-m.vritta,46297);
  assert.deepEqual(eclipseTithiChalanaKhemraj({mean:shifted,signedTithis:-1}),m);
});
test('pp115–116 phala and haar source worked values',()=>{
  const x=eclipseMonthPhalaKhemraj({vrittaVikala:v(1,25,3,52),sunMeanVikala:v(6,29,58,19)});
  assert.equal(x.vrittaPhalaVikala,v(2,1,7,17));
  assert.equal(x.sunCenterVikala,v(7,18,1,41));
  assert.equal(x.sunMandaPhalaVikala,-v(0,23,3,20));
  assert.equal(x.signedCombinedVikala,v(1,8,3,57));
  assert.equal(x.haarVikala,v(0,28,50));
});
test('p117 three corrections and vara: 13;12 −1;24 +0;48 =12;36',()=>{
  const m=eclipseMonthMeanKhemraj({cycle:8,masagana:57,sunKshepakaExample:true}).mean;
  // v(r,d,k,w) uses rashi, amsha, kala, vikala: haar = 28°50′, NOT 28′50″.
 const phala=v(1,8,3,57),haar=v(0,28,50);
 assert.equal(phala,137037);assert.equal(haar,103800);
 assert.equal(Math.floor(phala*10*60/haar),792);
 const r=eclipseMonthTimeKhemraj({mean:m,combinedVikala:phala,haarVikala:haar,signedCharaVikala:84,signedYojana:64});
  assert.deepEqual(r,{firstPala:792,charaPala:-84,deshPala:48,correctionPala:756,vara:p(5,32,44),sun:v(7,0,10,55),vyangya:v(5,25,20,51)});
});
test('p110: masagana 58 preserves fractional third-month degree before final vikala',()=>{
 const r=eclipseMonthMeanKhemraj({masagana:58,cycle:8});
 assert.equal(r.born.vyangya,(58*108000+58*2400+58*15)%1296000);
 assert.equal(r.born.vyangya,11*108000+8*3600+54*60+30);
 assert.equal(r.mean.vyangya,(r.born.vyangya+r.offsets.vyangya)%1296000);
 const s=eclipseMonthMeanKhemraj({masagana:59,cycle:8});
 assert.equal(s.born.vyangya,(59*108000+59*2400+59*15)%1296000);
 assert.equal(s.mean.vyangya,(s.born.vyangya+s.offsets.vyangya)%1296000);
});

test('signed whole time corrections retain magnitude symmetry',()=>{
 const mean={sun:0,vyangya:0,vritta:0,vara:0};
 const a=eclipseMonthTimeKhemraj({mean,combinedVikala:1,haarVikala:7,signedCharaVikala:0,signedYojana:1});
 const b=eclipseMonthTimeKhemraj({mean,combinedVikala:-1,haarVikala:7,signedCharaVikala:0,signedYojana:-1});
 assert.equal(a.firstPala,85);assert.equal(b.firstPala,-85);
 assert.equal(a.deshPala,0);assert.equal(b.deshPala,0);
 assert.throws(()=>eclipseMonthOffsetsKhemraj({cycle:8,sunKshepakaExample:'true'}),/sunKshepakaExample/);
});
