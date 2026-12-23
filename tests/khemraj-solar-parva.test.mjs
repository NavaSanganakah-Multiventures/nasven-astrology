import test from 'node:test';
import assert from 'node:assert/strict';
import {tribhonaKhemraj,solarHaarKhemraj,solarLambanaKhemraj,solarLambanaCorrectionsKhemraj,solarNatiKhemraj,solarEclipseMagnitudeKhemraj,solarContactPalaKhemraj} from '../src/suryagrahana/parva-khemraj.mjs';
const v=(r,d,m,s)=>r*108000+d*3600+m*60+s;
test('p97: low natanasha does not subtract half of a negative square excess',()=>{
  assert.equal(solarHaarKhemraj(0).haarVikala,43200);
  assert.equal(solarHaarKhemraj(v(0,22,0,0)).haarVikala,46800);
});
test('pp98–99: mid tribhona 8|2|46|17, sun 8|5|26|25: lambana -11 pala',()=>{
  const tribhona=tribhonaKhemraj(v(11,2,46,17));assert.equal(tribhona,v(8,2,46,17));
  const r=solarLambanaKhemraj({nataVikala:-v(1,19,4,52),tribhonaVikala:tribhona,sunVikala:v(8,5,26,25)});
  assert.equal(r.signedLambanaPala,-11);
  assert.equal(r.haarVikala,v(0,18,27,52));
  assert.equal(solarLambanaKhemraj({nataVikala:-v(1,19,4,52),tribhonaVikala:v(8,5,26,25),sunVikala:tribhona}).signedLambanaPala,11);
});
test('pp99–100: -11 pala changes vyangya by -2;23, tribhona by -1;06',()=>{
  assert.deepEqual(solarLambanaCorrectionsKhemraj({lambanaPala:-11,vyangyaVikala:v(5,23,45,7),tribhonaVikala:v(8,2,46,17),amantaPala:784}),
    {midPala:773,correctedVyangyaVikala:v(5,23,42,44),correctedTribhonaVikala:v(8,1,40,17)});
});
test('pp100–101: corrected nata south 49|1|17 -> nati south 12;16 without supplied divisor',()=>{
  const nata=v(1,19,1,17);
  assert.equal(solarNatiKhemraj(-nata).signedNatiPratiAngula,-736);
  assert.equal(solarNatiKhemraj(nata).signedNatiPratiAngula,736);
});
test('pp101–102: actual Moon speed 726;30, shara 9;53 north, nati 12;16 south',()=>{
  const r=solarEclipseMagnitudeKhemraj({sunSpeedVikala:3675,moonSpeedVikala:43590,sharaPratiAngula:593,natiPratiAngula:-736});
  assert.deepEqual(r,{sunPratiAngula:668,moonPratiAngula:589,correctedSharaPratiAngula:-143,khandaPratiAngula:628,grasaPratiAngula:485,remainingSunPratiAngula:183,sthitiPala:164,reportable:true});
});
test('pp103–104: source contact example using printed -1;19 and +0;56',()=>{
  assert.deepEqual(solarContactPalaKhemraj({amantaPala:784,sthitiPala:164,sparshaLambanaPala:-79,mokshaLambanaPala:56}),{sparshaPala:541,mokshaPala:1004,durationPala:463});
});
import {lambana} from '../src/grahana/surya.mjs';
test('legacy lambana low nata shares corrected conditional haar',()=>{
  assert.equal(lambana({nataAmsa:0,vishlesha:10,paksa:'moksha'}).hara,12);
});
