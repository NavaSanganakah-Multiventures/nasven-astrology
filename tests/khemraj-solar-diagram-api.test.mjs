import test from 'node:test';
import assert from 'node:assert/strict';
import {solarIshtaGrasaKhemraj,solarDiagramKhemraj,sourceSolarEclipseDiagramKhemraj} from '../src/api/solar-diagram-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const fixture={shaka:1532,gataMasa:8,gataTithi:29,adhikaAdjustment:0,expectedVaraIndex:2,
  measuredPalabha:5.75,signedYojana:-64,ishtaPala:756,sharaRounding:'nearest'};
const printed={sunVikala:v(8,5,26,14),ayanamshaVikala:v(0,18,8),midPala:773,dayLengthPala:1566,
  palabhaPratiAngula:345,interpolatedValanaVikala:14*60,grasaPratiAngula:486,khandaPratiAngula:628};
test('p105 solar ishta grasa: 1 ghati, 8;06 grasa and 7;41 duration yields 2;36',()=>{
 assert.equal(solarIshtaGrasaKhemraj({grasaPratiAngula:486,elapsedOrRemainingPala:60,durationPala:461}),156);
 assert.throws(()=>solarIshtaGrasaKhemraj({grasaPratiAngula:486,elapsedOrRemainingPala:231,durationPala:461}),/elapsedOrRemainingPala/);
 assert.throws(()=>solarIshtaGrasaKhemraj({grasaPratiAngula:59,elapsedOrRemainingPala:1,durationPala:3}),/grasaPratiAngula/);
 assert.throws(()=>solarIshtaGrasaKhemraj({grasaPratiAngula:Number.MAX_SAFE_INTEGER+1,elapsedOrRemainingPala:1,durationPala:3}),/grasaPratiAngula/);
});
test('p106 printed solar diagram quantities with explicit 14 kala interpolation',()=>{
 const d=solarDiagramKhemraj(printed);
 assert.equal(d.madhyanataPala,10);assert.equal(d.ayana.signedPratiAngula,-90);
 assert.equal(d.akshaPratiAngula,16);assert.equal(d.valananghri.signedPratiAngula,-12);
 assert.equal(d.magnitudes.grasaAnghriPratiAngula,408);
 assert.deepEqual(d.directions,{sparsha:'west',moksha:'east'});
 assert.throws(()=>solarDiagramKhemraj({...printed,interpolatedValanaVikala:undefined}),/interpolatedValanaVikala/);
 assert.throws(()=>solarDiagramKhemraj({...printed,midPala:2000}),/out-of-day/);
});
test('p98 source day to partial diagram preserves differing madhyanata rather than substituting printed times',()=>{
 const r=sourceSolarEclipseDiagramKhemraj({sourceInput:fixture,interpolatedValanaVikala:14*60,elapsedOrRemainingPala:60});
 const d=r.diagram;
 assert.equal(d.sunVikala,v(8,5,26,13)); // printed 14
 assert.equal(d.midPala,771);assert.equal(d.dayLengthPala,1564);assert.equal(d.madhyanataPala,11); // printed 10
 assert.equal(d.ayana.signedPratiAngula,-90);assert.equal(d.akshaPratiAngula,16);
 assert.equal(d.valananghri.signedPratiAngula,-12);assert.equal(d.magnitudes.grasaAnghriPratiAngula,408);
 assert.equal(r.ishtaGrasaPratiAngula,156);
 assert.throws(()=>sourceSolarEclipseDiagramKhemraj({sourceInput:fixture,interpolatedValanaVikala:840,date:'2000-01-01'}),/Unsupported input/);
});

test('source diagram rejects total/annular and out-of-daytime contact branches',()=>{
 // Synthetic source measurements exercise control flow only; not historical fixtures.
 const args={sourceInput:fixture,interpolatedValanaVikala:840};
 assert.throws(()=>sourceSolarEclipseDiagramKhemraj({...args,sourceInput:{...fixture,measuredPalabha:2,signedYojana:-240}}),/Total or annular/);
 assert.throws(()=>sourceSolarEclipseDiagramKhemraj({...args,sourceInput:{...fixture,measuredPalabha:20,signedYojana:200}}),/Source contact outside daytime/);
 assert.equal(sourceSolarEclipseDiagramKhemraj(args).ishtaGrasaPratiAngula,null);
});
test('strict daytime midpoint; zero measured palabha has zero aksha',()=>{
 assert.throws(()=>solarDiagramKhemraj({...printed,midPala:printed.dayLengthPala}),/strictly inside daytime/);
 assert.throws(()=>solarDiagramKhemraj({...printed,midPala:0}),/strictly inside daytime/);
 assert.equal(solarDiagramKhemraj({...printed,palabhaPratiAngula:0}).akshaPratiAngula,0);
});
