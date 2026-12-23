import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sourceLunarEclipseKhemraj,sourceLunarEclipseDiagramKhemraj} from '../src/api/source-lunar-eclipse-khemraj.mjs';
const d=(rashi,amsha,kala,vikala)=>({rashi,amsha,kala,vikala});
// Printed p84 source date, initial panchanga parva ghati and prior printed Kashi measures.
const fixture={shaka:1542,gataMasa:8,gataTithi:14,adhikaAdjustment:0,expectedVaraIndex:2,
  measuredPalabha:5.75,signedYojana:-64,ishtaPala:38*60+11};
test('p84–90 source lunar day to eclipse contacts, no caller-supplied graha positions',()=>{
  const r=sourceLunarEclipseKhemraj(fixture);
  assert.equal(r.day.ahargana,636);
  assert.equal(r.day.chakra,9);
  assert.deepEqual(r.initial.sun.dms,d(8,0,9,26));
  assert.deepEqual(r.initial.moon.dms,d(1,29,36,6));
  assert.deepEqual(r.initial.rahu.dms,d(7,28,23,26));
  assert.equal(r.parva.correctionPala,157);
  assert.equal(r.parva.midpoint.totalPala,40*60+48);
  assert.deepEqual(r.parva.sun.dms,d(8,0,12,6));
  assert.deepEqual(r.parva.moon.dms,d(2,0,12,1)); // printed 2|0|12|6
  assert.deepEqual(r.parva.rahu.dms,d(7,28,23,18));
  assert.equal(r.parva.shara.sharaPratiAngula,170);
  assert.equal(r.parva.contacts.sparsha.totalPala,36*60+9);
  assert.equal(r.parva.contacts.sammilana.totalPala,38*60+51);
  assert.equal(r.parva.contacts.unmilana.totalPala,42*60+39);
  assert.equal(r.parva.contacts.moksha.totalPala,45*60+21);
  assert.equal(r.parva.contactStatus,'source-eclipse');
});
test('source eclipse rejects external civil date and explicit graha overrides',()=>{
  assert.throws(()=>sourceLunarEclipseKhemraj({...fixture,date:'2000-01-01'}),/Unsupported input/);
  assert.throws(()=>sourceLunarEclipseKhemraj({...fixture,sunDeg:0}),/Unsupported input/);
  assert.throws(()=>sourceLunarEclipseKhemraj({...fixture,ishtaPala:2291.5}),/basePala/);
});

test('p91–96 night eclipse diagram and explicit printed aksha interpolation',()=>{
  const {diagram}=sourceLunarEclipseDiagramKhemraj({sourceInput:fixture,interpolatedValanaVikala:3*3600+38*60+31});
  assert.equal(diagram.dayLengthPala,26*60+12);
  assert.equal(diagram.madhyanataPala,2*60+18);
  assert.equal(diagram.ayana.signedPratiAngula,160);
  assert.equal(diagram.palabhaPratiAngula,345);
  assert.equal(diagram.akshaPratiAngula,251);
  assert.equal(diagram.valananghri.sumPratiAngula,411); // printed 6;52, component sum 6;51
  assert.equal(diagram.valananghri.signedPratiAngula,68);
  assert.deepEqual(diagram.magnitudes,{grasaAnghriPratiAngula:429,khagrasaAnghriPratiAngula:431});
  assert.deepEqual(diagram.directions,{sparsha:'east',moksha:'west',sammilana:'west',unmilana:'east'});
  assert.throws(()=>sourceLunarEclipseDiagramKhemraj({sourceInput:fixture}),/interpolatedValanaVikala/);
});
