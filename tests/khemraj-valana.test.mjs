import test from 'node:test';
import assert from 'node:assert/strict';
import {ayanaValanaKhemraj,eclipseMadhyanataKhemraj,akshaValanaFromInterpolationKhemraj,valananghriKhemraj,eclipseGrasanghriKhemraj,eclipseDiagramDirectionsKhemraj} from '../src/chandragrahana/valana-khemraj.mjs';
test('Khemraj p92 ayana-valana: 8r 0d 12m 6s, ayanamsha 18d18m -> north 2;40',()=>{
  const v=ayanaValanaKhemraj({sunDeg:240+12/60+6/3600,ayanamshaDeg:18+18/60});
  assert.equal(v.signedPratiAngula,160);
  assert.equal(ayanaValanaKhemraj({sunDeg:240+12/60+6/3600,ayanamshaDeg:18+18/60,kind:'solar'}).signedPratiAngula,-160);
});
test('p92 eclipse madhyanata: mid 40;48 minus sunset 26;12, night half 16;54',()=>{
  assert.equal(eclipseMadhyanataKhemraj({midPala:40*60+48,dayLengthPala:26*60+12}),138);
  assert.equal(eclipseMadhyanataKhemraj({midPala:45*60,dayLengthPala:26*60+12}),-114);
});
test('p94 explicit interpolated angle: 3d38m31s and palabha 5;45 -> 4;11 north',()=>{
  const v=akshaValanaFromInterpolationKhemraj({interpolatedValanaVikala:3*3600+38*60+31,palabhaPratiAngula:345,madhyanataPala:138});
  // truncated exact quotient is 4;11 or source intermediate 20;55 / 5.
  assert.equal(v,251);
  assert.equal(valananghriKhemraj({ayanaPratiAngula:160,akshaPratiAngula:v}).signedPratiAngula,68);
  assert.equal(valananghriKhemraj({ayanaPratiAngula:160,akshaPratiAngula:-251}).signedPratiAngula,-15);
});
test('p94 grasa 16;48, khanda 19;38, khagrasa 5;41 -> 7;09 and 7;11',()=>{
  assert.deepEqual(eclipseGrasanghriKhemraj({grasaPratiAngula:1008,khandaPratiAngula:1178,khagrasaPratiAngula:341}),{grasaAnghriPratiAngula:429,khagrasaAnghriPratiAngula:431});
});
test('pp95–96 eclipse diagram contact directions are reversed for solar',()=>{
  assert.deepEqual(eclipseDiagramDirectionsKhemraj(),{sparsha:'east',moksha:'west',sammilana:'west',unmilana:'east'});
  assert.deepEqual(eclipseDiagramDirectionsKhemraj('solar'),{sparsha:'west',moksha:'east',sammilana:'east',unmilana:'west'});
});
test('valana input bounds and signed explicit aksha interpolation',()=>{
 assert.throws(()=>eclipseMadhyanataKhemraj({midPala:10,dayLengthPala:3600,kind:'solar'}),/dayLengthPala/);
 assert.throws(()=>eclipseGrasanghriKhemraj({grasaPratiAngula:100,khandaPratiAngula:90}),/invalid/);
 assert.equal(akshaValanaFromInterpolationKhemraj({interpolatedValanaVikala:13111,palabhaPratiAngula:345,madhyanataPala:-138}),-251);
 assert.equal(akshaValanaFromInterpolationKhemraj({interpolatedValanaVikala:0,palabhaPratiAngula:345,madhyanataPala:0}),0);
});

test('explicit source model limits: polar day, night, sign and omitted totality',()=>{
 for(const kind of ['solar','lunar']){
  assert.throws(()=>eclipseMadhyanataKhemraj({midPala:10,dayLengthPala:0,kind}),/dayLengthPala/);
  assert.throws(()=>eclipseMadhyanataKhemraj({midPala:10,dayLengthPala:3600,kind}),/dayLengthPala/);
 }
 const args={interpolatedValanaVikala:13111,palabhaPratiAngula:345};
 assert.equal(akshaValanaFromInterpolationKhemraj({...args,madhyanataPala:1}),251);
 assert.equal(akshaValanaFromInterpolationKhemraj({...args,madhyanataPala:138}),251);
 assert.equal(akshaValanaFromInterpolationKhemraj({...args,madhyanataPala:0}),0);
 const pos=valananghriKhemraj({ayanaPratiAngula:0,akshaPratiAngula:91});
 const neg=valananghriKhemraj({ayanaPratiAngula:0,akshaPratiAngula:-91});
 assert.equal(neg.signedPratiAngula,-pos.signedPratiAngula);
 const partial={grasaPratiAngula:100,khandaPratiAngula:200};
 assert.equal(eclipseGrasanghriKhemraj(partial).khagrasaAnghriPratiAngula,null);
 assert.equal(eclipseGrasanghriKhemraj({...partial,khagrasaPratiAngula:0}).khagrasaAnghriPratiAngula,null);
});
