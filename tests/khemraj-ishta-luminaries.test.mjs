import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ishtaLuminariesKhemraj} from '../src/api/ishta-luminaries-khemraj.mjs';
import {dmsToDegrees} from '../src/core/units.mjs';
import {normalizeDegrees} from '../src/core/validate.mjs';

const d=(rashi,amsha,kala,vikala)=>({rashi,amsha,kala,vikala});
// p84: Shaka1542 Margashirsha shukla15 Wednesday; p21 Kashi shadow and p26 signed yojana.
// No extra adhika adjustment is needed to reproduce the printed day count.
const fixture={shaka:1542,gataMasa:8,gataTithi:14,adhikaAdjustment:0,expectedVaraIndex:2,
  measuredPalabha:5.75,signedYojana:-64,ishtaPala:38*60+11};

test('p84 printed lunar date and mean chalana exactly reproduce all four moved values',()=>{
  const r=ishtaLuminariesKhemraj(fixture);
  assert.equal(r.sourceDay.day.aharganaRaw,635);
  assert.equal(r.sourceDay.day.weekdayCorrection,1);
  assert.equal(r.sourceDay.day.ahargana,636);
  assert.equal(r.sourceDay.day.chakra,9);
  assert.equal(r.sourceDay.day.vara,'बुधवार');
  const {luminaries,node}=r.sourceDay.stages;
  assert.deepEqual(luminaries.sun.mean.dms,d(8,0,8,59));
  assert.deepEqual(luminaries.moon.mean.dms,d(1,25,19,57));
  assert.deepEqual(luminaries.moon.apogee.dms,d(10,3,37,5));
  assert.deepEqual(node.rahu.dms,d(7,28,25,27));
  assert.equal(r.sun.mean.moveVikala,2257);
  assert.equal(r.moon.mean.moveVikala,30187);
  assert.equal(r.moon.apogee.moveVikala,255);
  assert.equal(r.rahu.moved.moveVikala,-121);
  assert.deepEqual(r.sun.mean.dms,d(8,0,46,36));
  assert.deepEqual(r.moon.mean.dms,d(2,3,43,4));
  assert.deepEqual(r.moon.apogee.dms,d(10,3,41,20));
  assert.deepEqual(r.rahu.dms,d(7,28,23,26));
  assert.deepEqual(r.ketu.dms,d(1,28,23,26));
});
test('p84 after mean movement: source manda, whole chara, triphala, final positions and speeds',()=>{
  const r=ishtaLuminariesKhemraj(fixture);
  assert.equal(r.sourceDay.ayanamsha.kala,1098);
  assert.equal(r.sun.manda.signedVikala,-2344);
  assert.deepEqual(r.sun.manda.dms,d(8,0,7,32));
  assert.equal(r.sun.chara.signedPala,114);
  assert.deepEqual(r.sun.dms,d(8,0,9,26));
  assert.equal(r.sun.speed.speedVikala,61*60+11);
  assert.equal(r.moon.triphala.deshVikala,-640);
  assert.equal(r.moon.triphala.charVikala,1520);
  assert.equal(r.moon.triphala.mandaVikala,-86);
  assert.deepEqual(r.moon.triphala.dms,d(2,3,56,18));
  assert.equal(r.moon.manda.kendraVikala,7*108000+29*3600+45*60+2);
  assert.equal(r.moon.manda.signedVikala,-15612);
  assert.deepEqual(r.moon.dms,d(1,29,36,6));
  assert.equal(r.moon.speed.speedVikala,823*60+50);
  assert.ok(Math.abs(normalizeDegrees(r.ketu.deg-r.rahu.deg)-180)<1e-9);
});
test('ishta time is real input; node and luminaries move, unsupported civil time fails',()=>{
  const zero=ishtaLuminariesKhemraj({...fixture,ishtaPala:0});
  const moved=ishtaLuminariesKhemraj(fixture);
  assert.equal(zero.sun.mean.moveVikala,0);
  assert.equal(zero.rahu.moved.moveVikala,0);
  assert.ok(Math.abs(zero.rahu.deg-dmsToDegrees(7,28,25,27))<1e-9);
  assert.notEqual(zero.sun.deg,moved.sun.deg);
  assert.notEqual(zero.moon.deg,moved.moon.deg);
  assert.equal(moved.panchanga.vara,'बुधवार');
  assert.throws(()=>ishtaLuminariesKhemraj({...fixture,ishtaPala:3600}),/ishtaPala/);
  assert.throws(()=>ishtaLuminariesKhemraj({...fixture,date:'2026-12-23'}),/Unsupported input/);
});
