import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rahuKhemraj} from '../src/api/rahu-khemraj.mjs';

const d=(rashi,amsha,kala,vikala)=>({rashi,amsha,kala,vikala});
const v=(r,a,k=0,w=0)=>r*108000+a*3600+k*60+w;
test('printed p13 source example 1521/chakra8, all intermediate whole-vikala values',()=>{
  const r=rahuKhemraj({ahargana:1521,chakra:8});
  assert.equal(r.amshaPartVikala,v(0,80,3,9));
  assert.equal(r.kalaPartVikala,v(0,0,33,48));
  assert.equal(r.sumVikala,v(0,80,36,57));
  assert.deepEqual(r.born.dms,d(9,9,23,3));
  assert.deepEqual(r.dhruva.dms,d(7,2,50,0),'original printed p8/PDF24 dhruva table');
  assert.deepEqual(r.dhruvaCycle.dms,d(8,22,40,0));
  assert.deepEqual(r.afterDhruva.dms,d(0,16,43,3));
  assert.deepEqual(r.kshepaka.dms,d(0,27,38,0),'original printed p9/PDF25 kshepaka table');
  assert.deepEqual(r.rahu.dms,d(1,14,21,3));
  assert.equal(r.rahu.speedVikala,-191,'p17–18 printed daily motion 3 kala 11 vikala retrograde');
  assert.deepEqual(r.ketu.dms,d(7,14,21,3));
  assert.equal(r.ketu.vikala-r.rahu.vikala,648000);
  assert.equal(r.ketu.speedVikala,r.rahu.speedVikala);
});
test('zero/cycle wrap, signed retrograde, explicit source-only inputs',()=>{
  const a=rahuKhemraj({ahargana:0,chakra:0});
  const b=rahuKhemraj({ahargana:1,chakra:0});
  assert.equal(a.born.vikala,0);
  assert.deepEqual(a.rahu.dms,d(0,27,38,0));
  assert.ok(b.rahu.vikala<a.rahu.vikala);
  assert.equal((b.ketu.vikala-b.rahu.vikala+1296000)%1296000,648000);
  assert.throws(()=>rahuKhemraj({ahargana:1.5,chakra:0}),/ahargana/);
  assert.throws(()=>rahuKhemraj({ahargana:0,chakra:-1}),/chakra/);
  assert.throws(()=>rahuKhemraj({ahargana:0,chakra:0,source:'modern'}),/Unsupported input/);
});
