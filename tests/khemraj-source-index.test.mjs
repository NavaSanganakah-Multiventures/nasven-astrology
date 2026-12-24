import test from 'node:test';
import assert from 'node:assert/strict';
import * as api from '../src/api/khemraj.mjs';
import {sourceDayKhemraj as direct} from '../src/api/source-day-khemraj.mjs';
const kashi={shaka:1534,gataMasa:1,gataTithi:14,adhikaAdjustment:0,expectedVaraIndex:0,measuredPalabha:5.75,signedYojana:-64};
test('facade deliberately exports only the integrated 1925 source JS functions',()=>{
 const approved=['akshamshaFromPalabhaKhemraj', 'astodayaEventRefinementKhemraj', 'calculateAyanamshaKhemraj', 'convertLongitudeKhemraj', 'crescentOrientationKhemraj', 'dayNightKhemraj', 'grahaNightFromShadowKhemraj', 'grahaShadowFromElapsedKhemraj', 'ishtaDayKhemraj', 'ishtaLagnaKhemraj', 'ishtaLuminariesKhemraj', 'ishtaPanchataraKhemraj', 'lunarNightEventKhemraj', 'lunarParvaKhemraj', 'lunarTrueKrantiKhemraj', 'masaganaEclipseKhemraj', 'masaganaSolarNataKhemraj', 'nightlyGrahaIntervalKhemraj', 'panchangaEclipseKhemraj', 'panchataraKhemraj', 'pataMiddleGeometryKhemraj', 'pataSelectedPartsKhemraj', 'purvaShakaMeansKhemraj', 'rahuKhemraj', 'raviChandraPanchangaKhemraj', 'riseSetKhemraj', 'solarDiagramKhemraj', 'solarIshtaGrasaKhemraj', 'solarParvaKhemraj', 'solarRiseSetKhemraj', 'sourceCountGrahaYutiKhemraj', 'sourceCrescentKhemraj', 'sourceDayKhemraj', 'sourceGrahaYutiKhemraj', 'sourceLunarDateGrahaYutiKhemraj', 'sourceLunarEclipseDiagramKhemraj', 'sourceLunarEclipseKhemraj', 'sourceNightlyTaraKhemraj', 'sourcePanchangaLunarEclipseKhemraj', 'sourcePataKhemraj', 'sourceSolarEclipseDiagramKhemraj', 'sourceSolarEclipseKhemraj', 'starMeridianLagnaKhemraj', 'starNightFromDhruvaKhemraj', 'taraKrantiKhemraj'];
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
