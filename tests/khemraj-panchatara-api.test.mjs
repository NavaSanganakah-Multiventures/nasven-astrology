import {test} from 'node:test';
import assert from 'node:assert/strict';
import {panchataraKhemraj} from '../src/api/panchatara-khemraj.mjs';
import {dmsToDegrees} from '../src/core/units.mjs';
import {normalizeDegrees} from '../src/core/validate.mjs';

const d=(rashi,amsha,kala,vikala)=>({rashi,amsha,kala,vikala});
const fixture={
  // Original pp14–17, 39–46, 47–49: born, mean/centre, printed true position, daily speed.
  mangala:[d(2,17,3,13),d(9,29,55,13),[11,5,56,4],2702],
  budha:[d(1,15,17,50),d(1,17,14,50),[1,17,4,0],6212],
  guru:[d(4,6,23,17),d(4,8,15,17),[4,2,9,49],322],
  shukra:[d(7,7,48,35),d(3,5,41,35),[2,12,15,46],4220],
  shani:[d(1,20,51,45),d(11,0,36,45),[10,26,42,30],267]
};
test('complete five planetary positions and speeds computed from printed day/cycle, not hardcoded means',()=>{
  const r=panchataraKhemraj({ahargana:1521,chakra:8});
  assert.deepEqual(r.sunMean.dms,d(1,4,13,42));
  for(const [planet,[born,mean,printed,speed]] of Object.entries(fixture)){
    const p=r.planets[planet];
    assert.deepEqual(p.born.dms,born,planet);
    assert.deepEqual(p.mean.dms,mean,planet);
    assert.ok(Math.abs(p.deg-dmsToDegrees(...printed))*3600<2,`${planet}: printed longitude within two vikala`);
    assert.equal(p.speed.speedVikala,speed,planet);
    assert.equal(p.lastCorrectionDeg,0,planet);
    assert.equal(p.mean.dhruvaSource,'printed p8 (PDF24), shlokas 6–7');
    assert.equal(p.mean.kshepakaSource,'printed p9 (PDF25), shloka 8');
  }
  assert.equal(r.planets.budha.meanKind,'shighra-centre');
  assert.equal(r.planets.shukra.meanKind,'shighra-centre');
  assert.equal(r.planets.guru.meanKind,'mean-longitude');
});
test('source last-segment correction and speed branch actually enter the combined result',()=>{
  // Synthetic source-count samples only, not new printed examples.
  for(const [name,ahargana,divisor] of [['mangala',112,5],['shukra',466,3]]){
    const p=panchataraKhemraj({ahargana,chakra:8}).planets[name];
    const k=p.chain.kendra2,folded=Math.min(k,360-k),rem=folded-165;
    assert.ok(rem>0 && rem<15);
    const expected=(k<=180?1:-1)*Math.min(rem,15-rem)/divisor;
    assert.equal(p.lastCorrectionDeg,expected);
    assert.equal(p.deg,normalizeDegrees(p.chain.sphuta+expected));
    assert.equal(p.speed.special,true);
    assert.notEqual(p.deg,p.chain.sphuta);
  }
});
test('source input validation and actual caller day/cycle affect results',()=>{
  const a=panchataraKhemraj({ahargana:1521,chakra:8});
  const b=panchataraKhemraj({ahargana:1522,chakra:8});
  const c=panchataraKhemraj({ahargana:1521,chakra:9});
  assert.notEqual(a.planets.budha.deg,b.planets.budha.deg);
  assert.notEqual(a.planets.shukra.deg,c.planets.shukra.deg);
  assert.throws(()=>panchataraKhemraj({ahargana:1.5,chakra:8}),/ahargana/);
  assert.throws(()=>panchataraKhemraj({ahargana:1521,chakra:-1}),/chakra/);
  assert.throws(()=>panchataraKhemraj({ahargana:Number.MAX_SAFE_INTEGER,chakra:8}),/ahargana/);
  assert.throws(()=>panchataraKhemraj({ahargana:1521,chakra:8,source:'modern'}),/Unsupported input/);
});
