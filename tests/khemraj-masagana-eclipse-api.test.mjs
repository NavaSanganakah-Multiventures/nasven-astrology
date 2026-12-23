import test from 'node:test';
import assert from 'node:assert/strict';
import {masaganaEclipseKhemraj} from '../src/api/masagana-eclipse-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const p=(d,g,m)=>d*3600+g*60+m;
const lunar={shaka:1534,elapsedMonths:7,phase:'purnima',sunKshepakaExample:true,signedCharaVikala:84,signedYojana:64};
const solar={shaka:1534,elapsedMonths:1,phase:'amavasya',sunKshepakaExample:true,signedCharaVikala:-108,signedYojana:64,solarNataVikala:-v(0,11,34,21)};
test('pp109–124 source Kartika purnima full month-count composition',()=>{
 const r=masaganaEclipseKhemraj(lunar);
 assert.equal(r.month.cycle,8);assert.equal(r.time.vara,p(5,32,44));
 assert.deepEqual(r.truePosition,{correctionVikala:-5763,sun:v(6,28,34,52),vyangya:v(5,23,44,48)});
 assert.deepEqual(r.bimba,{nextMandaPart:12,sunPratiAngula:668,moonPratiAngula:610,bhuPratiAngula:1511});
 assert.equal(r.magnitude.grasaPratiAngula,478);assert.equal(r.moon.moonSpeedVikala,754*60);
 assert.equal(r.swami.swami,'ब्रह्मा');
});
test('pp124–126 source Vaishakha amavasya inferred fortnight, explicit nata',()=>{
 const r=masaganaEclipseKhemraj(solar);
 assert.equal(r.month.masagana,51);assert.equal(r.phaseMean.vara,p(3,55,2));assert.equal(r.time.vara,p(4,26,40));
 assert.ok(Math.abs(r.truePosition.sun-v(1,21,26,34))<=1);assert.ok(Math.abs(r.truePosition.vyangya-v(0,7,59,36))<=1);
 assert.equal(r.magnitude.grasaPratiAngula,84);assert.equal(r.bimba.sunPratiAngula,629);assert.equal(r.bimba.moonPratiAngula,646);
 assert.equal(r.moon.moonSpeedVikala,798*60);assert.equal(r.swami,null);
});
test('rejects unsupported civil date, phase or missing independent source data',()=>{
 assert.throws(()=>masaganaEclipseKhemraj({...lunar,date:'2020-01-01'}),/Unsupported input/);
 assert.throws(()=>masaganaEclipseKhemraj({...lunar,phase:'dashami'}),/phase/);
 assert.throws(()=>masaganaEclipseKhemraj({...solar,solarNataVikala:undefined}),/solarNataVikala/);
 assert.throws(()=>masaganaEclipseKhemraj({...lunar,solarNataVikala:0}),/solarNataVikala/);
 assert.throws(()=>masaganaEclipseKhemraj({...lunar,sunKshepakaExample:undefined}),/sunKshepakaExample/);
 const table=masaganaEclipseKhemraj({...lunar,sunKshepakaExample:false});
 assert.equal(table.mean.offsets.sun-masaganaEclipseKhemraj(lunar).mean.offsets.sun,7);
});
