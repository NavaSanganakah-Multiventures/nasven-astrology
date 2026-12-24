import test from 'node:test';
import assert from 'node:assert/strict';
import * as api from '../src/api/khemraj.mjs';
import {wholePalabhaPratiAngula,wholePalabhaPratiAngulaOrNull} from '../src/api/local-time-khemraj.mjs';
const location={measuredPalabha:5.75,signedYojana:-64};
const lunar={shaka:1542,gataMasa:8,gataTithi:14,adhikaAdjustment:0,expectedVaraIndex:2,...location,ishtaPala:2291};
const lunarCount={shaka:1542,ahargana:636,chakra:9,expectedVaraIndex:2,...location,ishtaPala:2291};
const solar={shaka:1532,gataMasa:8,gataTithi:29,adhikaAdjustment:0,expectedVaraIndex:2,...location,ishtaPala:756,sharaRounding:'nearest'};
const solarCount={shaka:1532,ahargana:1005,chakra:8,expectedVaraIndex:2,...location,ishtaPala:756,sharaRounding:'nearest'};
const crescent={shaka:1532,gataMasa:2,gataTithi:4,adhikaAdjustment:0,expectedVaraIndex:3,...location};
const crescentCount={shaka:1532,ahargana:803,chakra:8,expectedVaraIndex:3,...location};
const comparable=r=>{
 const {day,initial,...rest}=r;
 const {sourceDay,...ishta}=initial;
 return {...rest,ishta,sourceGrahas:sourceDay.grahas,sourcePanchanga:sourceDay.panchanga,sourceStages:sourceDay.stages};
};
test('p84 printed count636/9, lunar correction contacts and explicit diagram equal lunar-coordinate path',()=>{
 const r=api.sourceCountLunarEclipseKhemraj(lunarCount), legacy=api.sourceLunarEclipseKhemraj(lunar);
 assert.deepEqual([r.day.inputKind,r.day.ahargana,r.day.chakra,r.day.varaIndex,r.day.weekdayCorrection],['explicit-source-count',636,9,2,0]);
 assert.deepEqual(comparable(r),comparable(legacy));
 assert.equal(r.parva.midpoint.totalPala,2448);assert.equal(r.parva.contacts.sparsha.totalPala,2169);assert.equal(r.parva.contacts.moksha.totalPala,2721);
 const args={interpolatedValanaVikala:3*3600+38*60+31};
 const d=api.sourceCountLunarEclipseDiagramKhemraj({sourceInput:lunarCount,...args});
 assert.deepEqual(d.diagram,api.sourceLunarEclipseDiagramKhemraj({sourceInput:lunar,...args}).diagram);
 assert.equal(d.diagram.akshaPratiAngula,251);assert.equal(d.diagram.valananghri.sumPratiAngula,411);
});
test('p98 printed count1005/8, source solar correction and partial diagram retain printed differences',()=>{
 const r=api.sourceCountSolarEclipseKhemraj(solarCount), legacy=api.sourceSolarEclipseKhemraj(solar);
 assert.deepEqual([r.day.inputKind,r.day.ahargana,r.day.chakra,r.day.varaIndex,r.day.weekdayCorrection],['explicit-source-count',1005,8,2,0]);
 assert.deepEqual(comparable(r),comparable(legacy));assert.equal(r.amanta.totalPala,783);assert.equal(r.parva.corrected.midPala,771);
 const args={interpolatedValanaVikala:840,elapsedOrRemainingPala:60};
 const d=api.sourceCountSolarEclipseDiagramKhemraj({sourceInput:solarCount,...args});
 assert.deepEqual(d.diagram,api.sourceSolarEclipseDiagramKhemraj({sourceInput:solar,...args}).diagram);
 assert.equal(d.ishtaGrasaPratiAngula,156);assert.equal(d.diagram.midPala,771);
});
test('p175 printed count803, crescent leaves calculated and independent printed orientation separate',()=>{
 const extra={paksha:'shukla',comparisonTithiPala:18440,comparisonMoonKrantiVikala:20*3600+41*60+9};
 const {day,...r}=api.sourceCountCrescentKhemraj({sourceInput:crescentCount,...extra});
 const {day:ld,...l}=api.sourceCrescentKhemraj({sourceInput:crescent,...extra});
 assert.equal(ld.day.ahargana,803);assert.deepEqual([day.day.inputKind,day.day.ahargana,day.day.chakra,day.day.varaIndex],['explicit-source-count',803,8,3]);
 assert.deepEqual(r,l);assert.equal(r.computed.tithiPala,18629);assert.equal(r.comparison.tithiPala,18440);
 assert.equal(r.comparison.orientation.sitaPratiAngula,245);assert.equal(r.derivedOrientation.orientation.sitaPratiAngula,248);
});
test('explicit-count eclipse/crescent paths refuse conflicting source count or calendar fields, preserve diagram boundaries',()=>{
 const routes=[
  [lunarCount,input=>api.sourceCountLunarEclipseKhemraj(input)],
  [solarCount,input=>api.sourceCountSolarEclipseKhemraj(input)],
  [lunarCount,input=>api.sourceCountLunarEclipseDiagramKhemraj({sourceInput:input,interpolatedValanaVikala:13111})],
  [solarCount,input=>api.sourceCountSolarEclipseDiagramKhemraj({sourceInput:input,interpolatedValanaVikala:840})],
  [crescentCount,input=>api.sourceCountCrescentKhemraj({sourceInput:input,paksha:'shukla'})]
 ];
 for(const [input,call] of routes){
  assert.throws(()=>call({...input,chakra:input.chakra-1}),/chakra does not match/);
  assert.throws(()=>call({...input,expectedVaraIndex:(input.expectedVaraIndex+1)%7}),/weekday disagrees/);
  assert.throws(()=>call({...input,gataMasa:8}),/Unsupported input/);
  assert.throws(()=>call({...input,date:'2026-12-24'}),/Unsupported input/);
 }
 assert.throws(()=>api.sourceCountLunarEclipseDiagramKhemraj({sourceInput:lunarCount,interpolatedValanaVikala:13111,date:'2026-12-24'}),/Unsupported input/);
 assert.throws(()=>api.sourceLunarEclipseDiagramKhemraj({sourceInput:lunar,interpolatedValanaVikala:13111,date:'2026-12-24'}),/Unsupported input/);
 assert.throws(()=>api.sourceCountSolarEclipseDiagramKhemraj({sourceInput:{...solarCount,measuredPalabha:2,signedYojana:-240},interpolatedValanaVikala:840}),/Total or annular/);
});
test('measured decimal 4.1 is exactly 246 pratiangula; no rounding a genuine fraction',()=>{
 const variants=[
  [api.sourceLunarEclipseDiagramKhemraj,lunar,13111],
  [api.sourceCountLunarEclipseDiagramKhemraj,lunarCount,13111],
  [api.sourceSolarEclipseDiagramKhemraj,solar,840],
  [api.sourceCountSolarEclipseDiagramKhemraj,solarCount,840]
 ];
 assert.notEqual(4.1*60,246); // binary representation noise in JS
 for(const [fn,sourceInput,interpolatedValanaVikala] of variants){
  const run=measuredPalabha=>fn({sourceInput:{...sourceInput,measuredPalabha},interpolatedValanaVikala});
  assert.equal(run(4.1).diagram.palabhaPratiAngula,246);
  assert.throws(()=>run(4.101),/whole pratiangula/);
 }
});

test('shared whole-pratiangula normalization is bounded and preserves optional crescent orientation',()=>{
 assert.equal(wholePalabhaPratiAngulaOrNull(0),0);
 assert.equal(wholePalabhaPratiAngulaOrNull(25),1500);
 assert.equal(wholePalabhaPratiAngula(4.1),246);
 assert.equal(wholePalabhaPratiAngulaOrNull(4.101),null);
 assert.throws(()=>wholePalabhaPratiAngula(4.101),/whole pratiangula/);
 // Prior unbounded relative epsilon rounded this genuinely fractional scaled value.
 const huge=16666666666666.67;
 assert.notEqual(huge*60,Math.round(huge*60));
 for(const n of [25.0001,huge,Infinity,-1])assert.throws(()=>wholePalabhaPratiAngulaOrNull(n));
 for(const [fn,sourceInput] of [[api.sourceCountCrescentKhemraj,crescentCount],[api.sourceCrescentKhemraj,crescent]]){
  const run=(measuredPalabha,extra={})=>fn({sourceInput:{...sourceInput,measuredPalabha},paksha:'shukla',...extra});
  assert.ok(run(4.1).derivedOrientation);
  const fractional=run(4.101);
  assert.equal(fractional.derivedOrientation,null);
  assert.equal(fractional.computed.orientation,null);
  assert.equal(fractional.derivedOrientationUnavailableReason,'measuredPalabha is not whole pratiangula');
  assert.throws(()=>run(4.101,{moonKrantiVikala:20*3600}),/whole pratiangula/);
 }
});
