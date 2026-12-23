import test from 'node:test';
import assert from 'node:assert/strict';
import {eclipseMasaganaKhemraj,eclipseMonthMeanKhemraj,eclipseMonthChalanaKhemraj,eclipseMonthPhalaKhemraj,eclipseMonthTimeKhemraj} from '../src/masagana/eclipse-khemraj.mjs';
import {eclipseMonthTrueKhemraj,eclipseMonthBimbaKhemraj,eclipseMonthPossibilityKhemraj,eclipseMonthLunarGrasaKhemraj,eclipseMonthSolarGrasaKhemraj,eclipseMonthSwamiKhemraj,eclipseMonthMoonKhemraj} from '../src/masagana/eclipse-finish-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const p=(d,g,m)=>3600*d+60*g+m;
test('pp109–124: continuous printed lunar month-count chain from Shaka 1534 Kartika to true Sun and dyug',()=>{
  const {cycle,masagana}=eclipseMasaganaKhemraj({shaka:1534,elapsedMonths:7});
  const {mean}=eclipseMonthMeanKhemraj({cycle,masagana,sunKshepakaExample:true});
  const ph=eclipseMonthPhalaKhemraj({vrittaVikala:mean.vritta,sunMeanVikala:mean.sun});
  const time=eclipseMonthTimeKhemraj({mean,combinedVikala:ph.signedCombinedVikala,haarVikala:ph.haarVikala,signedCharaVikala:84,signedYojana:64});
  assert.equal(time.vara,p(5,32,44));
  const r=eclipseMonthTrueKhemraj({sunVikala:time.sun,vyangyaVikala:time.vyangya,sunMandaPhalaVikala:ph.sunMandaPhalaVikala});
  assert.deepEqual(r,{correctionVikala:-5763,sun:v(6,28,34,52),vyangya:v(5,23,44,48)});
  assert.deepEqual(eclipseMonthBimbaKhemraj({haarVikala:ph.haarVikala,sunCenterVikala:ph.sunCenterVikala}),
    {nextMandaPart:12,sunPratiAngula:668,moonPratiAngula:610,bhuPratiAngula:1511});
  const g=eclipseMonthLunarGrasaKhemraj({haarVikala:ph.haarVikala,vyangyaVikala:r.vyangya});
  assert.equal(g.grasaPratiAngula,478);
  assert.deepEqual(eclipseMonthSwamiKhemraj({masagana,cycle}),{revolutions:10,remainder:0,swami:'ब्रह्मा'});
  assert.deepEqual(eclipseMonthMoonKhemraj({sunVikala:r.sun,tithi:15,haarVikala:ph.haarVikala}),
    {moonVikala:v(0,28,34,52),moonSpeedVikala:754*60,sunSpeedVikala:59*60});
});
test('pp124–126: Shaka 1534 Vaishakha amanta month-count chain gives 4 vara 26;40',()=>{
 const {cycle,masagana}=eclipseMasaganaKhemraj({shaka:1534,elapsedMonths:1});
 assert.equal(masagana,51);
 const {mean}=eclipseMonthMeanKhemraj({cycle,masagana,sunKshepakaExample:true});
 const a=eclipseMonthChalanaKhemraj({mean,fortnightSteps:1});
 assert.deepEqual(a,{sun:v(1,19,53,43),vyangya:v(0,6,26,45),vritta:v(3,3,4,43),vara:p(3,55,2)});
 const ph=eclipseMonthPhalaKhemraj({vrittaVikala:a.vritta,sunMeanVikala:a.sun});
 const time=eclipseMonthTimeKhemraj({mean:a,combinedVikala:ph.signedCombinedVikala,haarVikala:ph.haarVikala,signedCharaVikala:-108,signedYojana:64});
 assert.equal(time.vara,p(4,26,40));
 const r=eclipseMonthTrueKhemraj({sunVikala:time.sun,vyangyaVikala:time.vyangya,sunMandaPhalaVikala:ph.sunMandaPhalaVikala});
 assert.ok(Math.abs(r.sun-v(1,21,26,34))<=1);
 assert.ok(Math.abs(r.vyangya-v(0,7,59,36))<=1);
 assert.equal(eclipseMonthMoonKhemraj({sunVikala:r.sun,tithi:30,haarVikala:ph.haarVikala}).moonSpeedVikala,798*60);
 assert.equal(eclipseMonthSolarGrasaKhemraj({nataVikala:-v(0,11,34,21),vyangyaVikala:v(0,7,59,36)}).grasaPratiAngula,84);
});
test('p120 south bhuj 10 degrees is lunar possible but solar excluded',()=>{
 assert.deepEqual(eclipseMonthPossibilityKhemraj(v(6,10)),{bhujaVikala:v(0,10),south:true,lunarPossible:true,solarPossible:false});
 assert.equal(eclipseMonthLunarGrasaKhemraj({haarVikala:v(0,28,50),vyangyaVikala:v(0,14)}).possible,false);
});
test('p126 solar bimba from source haar 30;40 and Sun center 28;06;17',()=>{
  const r=eclipseMonthBimbaKhemraj({haarVikala:v(1,0,40),sunCenterVikala:v(0,28,6,17)});
  assert.equal(r.sunPratiAngula,10*60+29);
  assert.equal(r.moonPratiAngula,10*60+46);
});

test('positive sub-unit grasa keeps source geometric possibility distinct from integer magnitude',()=>{
 const lunar=eclipseMonthLunarGrasaKhemraj({haarVikala:v(0,3,20)+3,vyangyaVikala:0});
 assert.deepEqual(lunar,{grasaPratiAngula:0,possible:true});
 const solar=eclipseMonthSolarGrasaKhemraj({nataVikala:0,vyangyaVikala:v(0,7)-1});
 assert.equal(solar.grasaPratiAngula,0);assert.equal(solar.possible,true);
});
test('p110 fractional third-month term preserves the swami revolution boundary',()=>{
 assert.deepEqual(eclipseMonthSwamiKhemraj({masagana:26,cycle:4}),{revolutions:5,remainder:0,swami:'ब्रह्मा'});
 // floor(m/3) would produce remainder 1 here; use the fractional source term consistently.
});
