import test from 'node:test';
import assert from 'node:assert/strict';
import {panchangaEclipseKhemraj} from '../src/api/panchanga-eclipse-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const p=(g,m)=>g*60+m;
const lunar={phase:'purnima',sunVikala:v(1,6,34,37),nodeVikala:v(1,14,18,11),
 tithi:{elapsedPala:p(2,33),remainingPala:p(54,10)},nakshatra:{elapsedPala:p(20,4),remainingPala:p(38,33)}};
test('p127 component durations preserved, both p128–131 lunar methods compared',()=>{
 const r=panchangaEclipseKhemraj(lunar);
 assert.equal(r.vyangyaVikala,v(11,22,16,26));assert.equal(r.methods.tithi.duration.totalPala,p(56,43));
 assert.equal(r.methods.nakshatra.duration.totalPala,p(58,37));assert.equal(r.methods.tithi.grasa.grasaPratiAngula,458);
 assert.equal(r.methods.tithi.bimba.bhuPratiAngula,1713);assert.equal(r.methods.nakshatra.grasa.grasaPratiAngula,454);
 assert.equal(r.methods.nakshatra.bimba.bhuPratiAngula,1703);assert.equal(r.methods.nakshatra.grasa.thresholdVikala,45169);
 // p130 actually prints 58;36, distinct from the p127 component sum 58;37.
 const printed=panchangaEclipseKhemraj({...lunar,nakshatra:p(58,36)});
 assert.equal(printed.methods.nakshatra.duration.source,'stated duration');assert.equal(printed.methods.nakshatra.grasa.grasaPratiAngula,454);
 assert.equal(printed.methods.nakshatra.bimba.bhuPratiAngula,1704);
});
test('pp132–133 solar method comparison without forced printed magnitude',()=>{
 const r=panchangaEclipseKhemraj({phase:'amavasya',sunVikala:v(8,5,26,20),correctedNataVikala:v(0,1,56,45),tithi:p(64,49),nakshatra:p(65,56)});
 assert.equal(r.methods.tithi.grasa.grasaPratiAngula,440);assert.equal(r.methods.nakshatra.grasa.grasaPratiAngula,432); // print434
 assert.equal(r.solarBimba.sunPratiAngula,675);
});
test('reject ambiguous durations, inappropriate ingredients and external civil inputs',()=>{
 assert.throws(()=>panchangaEclipseKhemraj({...lunar,tithi:{elapsedPala:100,remainingPala:200,totalPala:300}}),/Unsupported input/);
 assert.throws(()=>panchangaEclipseKhemraj({...lunar,date:'2020-01-01'}),/Unsupported input/);
 assert.throws(()=>panchangaEclipseKhemraj({...lunar,correctedNataVikala:0}),/correctedNataVikala/);
 assert.throws(()=>panchangaEclipseKhemraj({...lunar,phase:'amavasya'}),/nodeVikala/);
 assert.throws(()=>panchangaEclipseKhemraj({...lunar,tithi:0}),/tithi/);
});

test('identify missing required common, duration and phase-specific inputs',()=>{
 const {sunVikala,...noSun}=lunar;
 assert.throws(()=>panchangaEclipseKhemraj(noSun),/Missing required input: sunVikala/);
 assert.throws(()=>panchangaEclipseKhemraj({...lunar,tithi:{elapsedPala:100}}),/Missing required input: remainingPala/);
 const {nodeVikala,...noNode}=lunar;
 assert.throws(()=>panchangaEclipseKhemraj(noNode),/Missing required input: nodeVikala/);
 assert.throws(()=>panchangaEclipseKhemraj({...noNode,phase:'amavasya'}),/Missing required input: correctedNataVikala/);
});
