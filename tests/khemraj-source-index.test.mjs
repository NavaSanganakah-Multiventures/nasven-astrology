import test from 'node:test';
import assert from 'node:assert/strict';
import * as api from '../src/api/khemraj.mjs';
import {sourceDayKhemraj as direct} from '../src/api/source-day-khemraj.mjs';
const kashi={shaka:1534,gataMasa:1,gataTithi:14,adhikaAdjustment:0,expectedVaraIndex:0,measuredPalabha:5.75,signedYojana:-64};
test('facade deliberately exports only the integrated 1925 source JS functions',()=>{
 const approved=['akshamshaFromPalabhaKhemraj', 'astodayaEventKrantiKhemraj', 'astodayaEventRefinementKhemraj', 'calculateAyanamshaKhemraj', 'convertLongitudeKhemraj', 'crescentOrientationKhemraj', 'dayNightKhemraj', 'grahaNightFromShadowKhemraj', 'grahaShadowFromElapsedKhemraj', 'ishtaCountDayKhemraj', 'ishtaCountLuminariesKhemraj', 'ishtaDayKhemraj', 'ishtaLagnaKhemraj', 'ishtaLuminariesKhemraj', 'ishtaPanchataraKhemraj', 'lunarNightEventKhemraj', 'lunarParvaKhemraj', 'lunarTrueKrantiKhemraj', 'masaganaEclipseKhemraj', 'masaganaSolarNataKhemraj', 'nightlyGrahaIntervalKhemraj', 'panchangaEclipseKhemraj', 'panchataraKhemraj', 'pataMiddleGeometryKhemraj', 'pataSelectedPartsKhemraj', 'purvaShakaMeansKhemraj', 'rahuKhemraj', 'raviChandraPanchangaKhemraj', 'riseSetKhemraj', 'solarDiagramKhemraj', 'solarIshtaGrasaKhemraj', 'solarParvaKhemraj', 'solarRiseSetKhemraj', 'sourceAgastyaAstodayaKhemraj', 'sourceCountCrescentKhemraj', 'sourceCountDayKhemraj', 'sourceCountGrahaYutiKhemraj', 'sourceCountLunarEclipseDiagramKhemraj', 'sourceCountLunarEclipseKhemraj', 'sourceCountMoonShadowKhemraj', 'sourceCountNightlyInnerTaraKhemraj', 'sourceCountNightlyMoonKhemraj', 'sourceCountNightlyStarKhemraj', 'sourceCountNightlyTaraKhemraj', 'sourceCountRiseSetKhemraj', 'sourceCountSolarEclipseDiagramKhemraj', 'sourceCountSolarEclipseKhemraj', 'sourceCountTaraEventKhemraj', 'sourceCrescentKhemraj', 'sourceDayKhemraj', 'sourceGrahaYutiKhemraj', 'sourceLunarDateGrahaYutiKhemraj', 'sourceLunarEclipseDiagramKhemraj', 'sourceLunarEclipseKhemraj', 'sourceMoonShadowKhemraj', 'sourceNightlyInnerTaraKhemraj', 'sourceNightlyMoonKhemraj', 'sourceNightlyStarKhemraj', 'sourceNightlyTaraKhemraj', 'sourcePanchangaLunarEclipseKhemraj', 'sourcePataKhemraj', 'sourceRiseSetKhemraj', 'sourceSolarEclipseDiagramKhemraj', 'sourceSolarEclipseKhemraj', 'starMeridianLagnaKhemraj', 'starNightFromDhruvaKhemraj', 'taraKrantiKhemraj'];
 assert.deepEqual(Object.keys(api).sort(),approved);
 assert.ok(Object.values(api).every(f=>typeof f==='function'));
 assert.equal(api.sourceDayKhemraj,direct);
});
test('single source import reproduces Kashi and preserves rejection of unsupported Gregorian input',()=>{
 const r=api.sourceDayKhemraj(kashi);
 assert.equal(r.day.ahargana,1521);assert.equal(r.day.chakra,8);
 assert.deepEqual(r.grahas.surya.dms,{rashi:1,amsha:5,kala:42,vikala:37});
 assert.deepEqual(r.grahas.chandra.dms,{rashi:6,amsha:24,kala:14,vikala:54});
 assert.equal(r.panchanga.tithi.name,'पूर्णिमा');
 assert.throws(()=>api.sourceDayKhemraj({...kashi,date:'2026-12-24'}),/Unsupported input/);
 const a=api.calculateAyanamshaKhemraj({shaka:1948});assert.equal(a.kala,1504);
});

test('facade additionally exposes p196 geometry and explicit derived lunar kranti',()=>{
 const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
 const g=api.pataMiddleGeometryKhemraj({kind:'vaidhriti',ayanamshaVikala:v(0,18,11),nakshatraDurationPala:62*60+55,meanSunSayanaVikala:v(1,20,32,31),meanRahuSayanaVikala:v(1,13,21,37),signedMiddleOffsetPala:67*60+17});
 assert.equal(g.magnitudeDifferenceVikala,v(0,0,17,45));
 const c=api.lunarTrueKrantiKhemraj({moonVikala:v(3,19,49,2),rahuVikala:v(2,22,22,37),ayanamshaVikala:v(0,18,8)});
 assert.equal(c.moonTrueKrantiVikala,v(0,20,40,56));
 assert.equal(Object.hasOwn(api,'purvaShakaDerivedDayKhemraj'),false);
});

test('source facade exposes five composed observation/night APIs; no experimental civil-date adapter',()=>{
 const moon=api.sourceNightlyMoonKhemraj({sourceInput:kashi});
 assert.equal(moon.withinNight,false);assert.ok(moon.candidate);assert.equal(moon.candidate.offsetPala,1624);
 const inner=api.sourceNightlyInnerTaraKhemraj({sourceInput:kashi,planet:'shukra'});
 assert.ok(inner.refined);assert.equal(inner.refined.interval.basePala,428);
 const star=api.sourceNightlyStarKhemraj({sourceInput:kashi,name:'jyeshtha'});
 assert.equal(star.events.rise.nightElapsedPala,173);assert.equal(star.events.set.nightElapsedPala,null);
 const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
 const event=api.astodayaEventKrantiKhemraj({planet:'shukra',shaka:1534,eventTrueVikala:v(2,12,15,46),eventSecondCenterVikala:v(3,4,29,52),targetMeanShighraCenterVikala:v(3,5,41,35),signedGrahaSpeedVikala:4220,signedCenterSpeedVikala:2200,signedDays:0});
 assert.equal(event.geometry.computed.trueKrantiVikala,v(0,26,4,19));
 const shadow=api.sourceMoonShadowKhemraj({sourceInput:{...kashi,shaka:1532,gataTithi:8,expectedVaraIndex:5},estimatedNightPala:600});
 assert.ok(shadow.rise);assert.equal(shadow.rise.signedRisePala,-817);assert.equal(shadow.inverse,null);
 assert.equal(Object.keys(api).length,67);
 assert.equal(Object.hasOwn(api,'experimentalDatePanchataraKhemraj'),false);
});

test('facade exposes explicit printed source-count day, luminaries and ishta day',()=>{
 const input={shaka:1542,ahargana:636,chakra:9,expectedVaraIndex:2,measuredPalabha:5.75,signedYojana:-64};
 const day=api.sourceCountDayKhemraj(input);assert.equal(day.day.ahargana,636);
 const timed={...input,ishtaPala:2291};
 const lum=api.ishtaCountLuminariesKhemraj(timed), r=api.ishtaCountDayKhemraj(timed);
 assert.deepEqual(lum.sun.dms,{rashi:8,amsha:0,kala:9,vikala:26});
 assert.deepEqual(r.grahas.chandra.dms,{rashi:1,amsha:29,kala:36,vikala:6});
 assert.throws(()=>api.sourceCountDayKhemraj({...input,chakra:8}),/chakra does not match/);
 assert.throws(()=>api.sourceCountDayKhemraj({...input,expectedVaraIndex:1}),/weekday disagrees/);
 for(const f of [api.ishtaCountLuminariesKhemraj,api.ishtaCountDayKhemraj]){
  assert.throws(()=>f({...timed,expectedVaraIndex:1}),/weekday disagrees/);
  assert.throws(()=>f({...timed,ishtaPala:3600}),/ishtaPala/);
 }
 assert.equal(Object.hasOwn(api,'experimentalDateIshtaDayKhemraj'),false);
});
