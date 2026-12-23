import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ishtaPanchataraKhemraj} from '../src/api/ishta-panchatara-khemraj.mjs';
import {dmsToDegrees,degreesToDms} from '../src/core/units.mjs';
import {DAILY_GATI_VIKALA} from '../src/madhyamadhikara/daily-gati.mjs';

const d=(rashi,amsha,kala,vikala)=>({rashi,amsha,kala,vikala});
const input={ahargana:1521,chakra:8,ishtaPala:57*60};
test('p80–81 printed 57 ghati Kashi Mars example: moved means exact, final within three vikala',()=>{
  const r=ishtaPanchataraKhemraj(input);
  const mars=r.planets.mangala;
  // p80 initial printed Sun ends 45 but moved Sun reproduces the original p10–11 mean 42.
  // The printed Mars speed here appears 31|36; p17–18 source mean 31|26 reproduces the actual moved value.
  assert.deepEqual(r.sourceDay.sunMean.dms,d(1,4,13,42));
  assert.deepEqual(r.sunMean.dms,d(1,5,9,52));
  assert.deepEqual(r.sourceDay.planets.mangala.mean.dms,d(9,29,55,13));
  assert.deepEqual(mars.mean.dms,d(10,0,25,4));
  assert.deepEqual(degreesToDms(mars.chain.kendra1),d(3,4,44,48));
  assert.ok(Math.abs(mars.chain.shighra1/2-dmsToDegrees(0,16,52,58))*3600<2);
  assert.ok(Math.abs(mars.deg-dmsToDegrees(11,6,37,29))*3600<3);
});
test('other four mean/centre movements use printed daily rates; zero agrees with source-day chain',()=>{
  const r=ishtaPanchataraKhemraj(input);
  const zero=ishtaPanchataraKhemraj({...input,ishtaPala:0});
  for(const [name,p] of Object.entries(r.planets)){
    assert.equal(p.mean.moveVikala,Math.trunc(DAILY_GATI_VIKALA[name]*57/60));
    assert.notEqual(p.mean.deg,zero.planets[name].mean.deg);
    assert.deepEqual(zero.planets[name].dms,zero.sourceDay.planets[name].dms);
    assert.equal(zero.planets[name].speed.speedVikala,zero.sourceDay.planets[name].speed.speedVikala);
    assert.ok(Number.isFinite(p.deg)&&Number.isFinite(p.speed.speedVikala));
  }
  assert.equal(r.planets.budha.meanKind,'shighra-centre');
  assert.equal(r.planets.shukra.meanKind,'shighra-centre');
  assert.throws(()=>ishtaPanchataraKhemraj({...input,ishtaPala:3600}),/ishtaPala/);
  assert.throws(()=>ishtaPanchataraKhemraj({...input,date:'2026-12-23'}),/Unsupported input/);
});
