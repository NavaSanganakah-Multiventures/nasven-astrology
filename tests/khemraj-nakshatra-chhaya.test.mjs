import test from 'node:test';
import assert from 'node:assert/strict';
import {NAKSHATRA_DHRUVA_KHEMRAJ,ADDITIONAL_STARS_KHEMRAJ,localStarDhruvaKhemraj,commentaryStarConjunctionKhemraj,rohiniShakataGeometryKhemraj,starMeridianHalfDayKhemraj,starNightTimeKhemraj,starRiseSetLagnaKhemraj} from '../src/nakshatra/chhaya-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
test('pp165–170 28 source stars including Abhijit + 6 additional, exact Kashi Ashvini',()=>{
 assert.equal(Object.keys(NAKSHATRA_DHRUVA_KHEMRAJ).length,28);
 assert.equal(Object.keys(ADDITIONAL_STARS_KHEMRAJ).length,6);
 assert.deepEqual(localStarDhruvaKhemraj({name:'ashvini',signedPalabhaPratiAngula:345}),{baseVikala:v(0,8),correctionVikala:v(0,4,47,30),riseDhruvaVikala:v(0,3,12,30),setDhruvaVikala:v(0,12,47,30)});
});
test('p168 classically coherent rows resolve Bharani, Ardra, Punarvasu table inconsistencies',()=>{
 const vals=[['bharani',v(0,15,15),v(0,26,45)],['ardra',v(2,11,16,15),v(2,0,43,45)],['punarvasu',v(3,1,7,30),v(3,6,52,30)],['chitra',v(6,3,57,30),v(6,2,2,30)],['abhijit',v(7,18,17,30),v(9,17,42,30)]];
 for(const [name,rise,set] of vals){
  const a=localStarDhruvaKhemraj({name,signedPalabhaPratiAngula:345});
  assert.equal(a.riseDhruvaVikala,rise,name);assert.equal(a.setDhruvaVikala,set,name);
 }
});
test('p170 additional star Agastya south76 and local set/rise inversion',()=>{
 const a=localStarDhruvaKhemraj({name:'agastya',signedPalabhaPratiAngula:345});
 assert.equal(a.riseDhruvaVikala,v(3,26,25));assert.equal(a.setDhruvaVikala,v(1,13,35));
});
test('p170 commentary conjunction sign reverses for vakri; p171 geometric criterion only',()=>{
 assert.equal(commentaryStarConjunctionKhemraj({starDhruvaVikala:36000,grahaVikala:32400,signedDailySpeedVikala:1800}).signedPala,7200);
 assert.equal(commentaryStarConjunctionKhemraj({starDhruvaVikala:36000,grahaVikala:32400,signedDailySpeedVikala:-1800}).signedPala,-7200);
 assert.equal(rohiniShakataGeometryKhemraj({grahaVikala:v(1,17),signedSharaPratiAngula:-3001}),true);
 assert.equal(rohiniShakataGeometryKhemraj({grahaVikala:v(1,17),signedSharaPratiAngula:-3000}),false);
});
test('pp172–174 Ashvini half day15;49, night13;22 and rise/set lagna',()=>{
 assert.equal(starMeridianHalfDayKhemraj(49),949);
 assert.equal(starNightTimeKhemraj({bhogyaPala:134,bhuktaPala:22,intermediateUdayaPala:[304,342]}),802);
 assert.deepEqual(starRiseSetLagnaKhemraj({name:'ashvini',signedPalabhaPratiAngula:345}),
  {riseLagnaVikala:v(0,3,12,30),setLagnaVikala:v(6,12,47,30)});
});
import {lunarShakataSourceRuleKhemraj} from '../src/nakshatra/chhaya-khemraj.mjs';
test('p171 Rahu eight-star range from Punarvasu through Chitra, 1-based',()=>{
 assert.equal(lunarShakataSourceRuleKhemraj(6),false);assert.equal(lunarShakataSourceRuleKhemraj(7),true);
 assert.equal(lunarShakataSourceRuleKhemraj(14),true);assert.equal(lunarShakataSourceRuleKhemraj(15),false);
});

test('rise and set lagna rejects missing or invalid arguments clearly',()=>{
 assert.throws(()=>starRiseSetLagnaKhemraj(),/unknown source star/);
 assert.throws(()=>starRiseSetLagnaKhemraj(null),/arguments must be an object/);
 assert.throws(()=>starRiseSetLagnaKhemraj([]),/arguments must be an object/);
});
