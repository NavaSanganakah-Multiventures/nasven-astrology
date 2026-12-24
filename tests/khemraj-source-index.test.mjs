import test from 'node:test';
import assert from 'node:assert/strict';
import * as api from '../src/api/khemraj.mjs';
import {sourceDayKhemraj as direct} from '../src/api/source-day-khemraj.mjs';
const kashi={shaka:1534,gataMasa:1,gataTithi:14,adhikaAdjustment:0,expectedVaraIndex:0,measuredPalabha:5.75,signedYojana:-64};
test('facade deliberately exports only the integrated 1925 source JS functions',()=>{
 const approved=['akshamshaFromPalabhaKhemraj', 'astodayaEventRefinementKhemraj', 'calculateAyanamshaKhemraj', 'convertLongitudeKhemraj', 'crescentOrientationKhemraj', 'dayNightKhemraj', 'grahaNightFromShadowKhemraj', 'grahaShadowFromElapsedKhemraj', 'ishtaDayKhemraj', 'ishtaLagnaKhemraj', 'ishtaLuminariesKhemraj', 'ishtaPanchataraKhemraj', 'lunarNightEventKhemraj', 'lunarParvaKhemraj', 'masaganaEclipseKhemraj', 'masaganaSolarNataKhemraj', 'nightlyGrahaIntervalKhemraj', 'panchangaEclipseKhemraj', 'panchataraKhemraj', 'pataSelectedPartsKhemraj', 'purvaShakaMeansKhemraj', 'rahuKhemraj', 'raviChandraPanchangaKhemraj', 'riseSetKhemraj', 'solarDiagramKhemraj', 'solarIshtaGrasaKhemraj', 'solarParvaKhemraj', 'solarRiseSetKhemraj', 'sourceCountGrahaYutiKhemraj', 'sourceCrescentKhemraj', 'sourceDayKhemraj', 'sourceGrahaYutiKhemraj', 'sourceLunarDateGrahaYutiKhemraj', 'sourceLunarEclipseDiagramKhemraj', 'sourceLunarEclipseKhemraj', 'sourcePanchangaLunarEclipseKhemraj', 'sourcePataKhemraj', 'sourceSolarEclipseDiagramKhemraj', 'sourceSolarEclipseKhemraj', 'starMeridianLagnaKhemraj', 'starNightFromDhruvaKhemraj', 'taraKrantiKhemraj'];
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
