import test from 'node:test';
import assert from 'node:assert/strict';
import {taraShighraKarnaKhemraj,taraSharaKhemraj,taraTrueKrantiKhemraj,astodayaDrikkarmaKhemraj,astodayaEventKalamshaKhemraj,astodayaEventIntervalKhemraj,correctedAstodayaThresholdKhemraj,agastyaAstodayaKhemraj,nightlyPlanetEventKhemraj} from '../src/astodaya/planet-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
test('pp145–146 Mars second kendra 3|1|4|57 -> karna 11;51;21',()=>{
 assert.equal(taraShighraKarnaKhemraj({planet:'mangala',secondCenterVikala:v(3,1,4,57)}).karnaVikala,v(0,11,51,21));
});
test('pp147–149 all shara examples from printed input karna and kranti',()=>{
 const fixtures=[['mangala',-v(0,23,43,33),v(0,11,51,22),-(34*60+31)],['budha',v(0,21,0,51),v(0,13,57,10),34*60+38],['guru',v(0,18,49,11),v(0,11,12,42),19*60+18],['shukra',v(0,22,32,2),v(0,12,24,2),41*60+47],['shani',-v(0,15,31,6),v(0,11,23,18),-(31*60+20)]];
 for(const [planet,nodeReducedKrantiVikala,karnaVikala,expected] of fixtures){
  const result=taraSharaKhemraj({planet,nodeReducedKrantiVikala,karnaVikala});
  assert.ok(Math.abs(result-expected)<=1,planet+': '+result+' expected '+expected);
 }
 assert.equal(taraTrueKrantiKhemraj({sayanaKrantiVikala:-v(0,2,21,34),signedSharaPratiAngula:-(34*60+31)}),-v(0,4,5,7));
});
test('pp151–152 Venus drikkarma +103;51 kala, corrected 11|14|58|20',()=>{
 const r=astodayaDrikkarmaKhemraj({planetVikala:v(11,13,14,29),nataVikala:-v(0,49,23,24),sharaPratiAngula:-(30*60+12)});
 assert.deepEqual(r,{tableVikala:v(0,41,16,4),signedDrikkarmaVikala:v(0,1,43,51),correctedPlanetVikala:v(11,14,58,20)});
});
test('pp153–155 Venus corrected threshold 6;46 and desired6;18 -> set past',()=>{
 const t=correctedAstodayaThresholdKhemraj({planet:'shukra',baseKalamshaVikala:v(0,9),udayaPala:221,signedDrikkarmaVikala:v(0,1,43,51)});
 assert.equal(t.wholeKalaVikala,v(0,6,46));
 assert.deepEqual(astodayaEventKalamshaKhemraj({ishtaPala:63,thresholdVikala:t.wholeKalaVikala,event:'set'}),{desiredVikala:v(0,6,18),deltaVikala:-v(0,0,28),state:'past'});
 const r=astodayaEventIntervalKhemraj({differenceVikala:v(0,0,28),udayaPala:221,planetSpeedVikala:74*60+54,sunSpeedVikala:59*60});
 assert.equal(r.intervalPala,8603); // printed 8614 pala; whole-vikala arithmetic differs by 11 pala
});
test('p156 Agastya Kashi palabha5;45 -> Sun1|2 at set,4|24 at rise',()=>{
 assert.deepEqual(agastyaAstodayaKhemraj(345),{sunAtSetVikala:v(1,2),sunAtRiseVikala:v(4,24)});
 assert.deepEqual(nightlyPlanetEventKhemraj({sunVikala:v(11,29),planetVikala:v(0,1)}),{event:'set',direction:'west'});
});
test('p146 other karna values: source Mercury and Venus agree; Guru and Shani printed differences explicit',()=>{
 const r=(planet,secondCenterVikala)=>taraShighraKarnaKhemraj({planet,secondCenterVikala}).karnaVikala;
 assert.equal(r('budha',v(1,16,25,27)),v(0,13,57,10));
 assert.equal(r('guru',v(8,21,10,58)),v(0,11,12,22)); // book 11;12;42
 assert.equal(r('shukra',v(3,4,29,52)),v(0,12,24,2));
 assert.equal(r('shani',v(2,22,55,0)),v(0,11,14,39)); // book 11;23;18
});
import {astodayaMandaFromEventKhemraj} from '../src/astodaya/planet-khemraj.mjs';
test('p150 reverse shighra sign with earlier and later event-day chalana',()=>{
 const a={eventTrueVikala:100000,eventSecondCenterVikala:200000,signedGrahaSpeedVikala:1000,signedCenterSpeedVikala:2000,signedDays:-2,signedSecondShighraPhalaVikala:-500};
 assert.deepEqual(astodayaMandaFromEventKhemraj(a),{trueVikala:98000,secondCenterVikala:196000,mandaVikala:98500});
 assert.deepEqual(astodayaMandaFromEventKhemraj({...a,signedDays:2,signedSecondShighraPhalaVikala:500}),{trueVikala:102000,secondCenterVikala:204000,mandaVikala:101500});
});
