import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dmsToDegrees} from '../src/core/units.mjs';
import {ishtaLagnaKhemraj} from '../src/api/ishta-lagna-khemraj.mjs';
import {raviChandraPanchangaKhemraj} from '../src/api/ravi-chandra-panchanga-khemraj.mjs';

const d=(rashi,amsha,kala,vikala)=>({rashi,amsha,kala,vikala});
const inputs={sunMeanDeg:dmsToDegrees(1,4,13,42),shaka:1534,measuredPalabha:5.75};
test('p57–58 Kashi 10 ghati 30 pala: mean movement, manda, chara, true Sun, lagna',()=>{
  const r=ishtaLagnaKhemraj({...inputs,ishtaPala:630});
  assert.equal(r.sun.moved.moveVikala,620);
  assert.deepEqual(r.sun.meanDms,d(1,4,24,2));
  assert.equal(r.sun.manda.signedVikala,5411);
  assert.deepEqual(r.sun.manda.dms,d(1,5,54,13));
  assert.equal(r.sun.chara.wholePala,93);
  assert.deepEqual(r.sun.dms,d(1,5,52,40));
  assert.equal(r.night,false);
  assert.ok(Math.abs(r.lagna.lagnaNirayana-dmsToDegrees(3,6,1,21))*3600<6);
  assert.equal(r.bookNight,null);
});
test('p58–59 forty pala and p60–61 fifty-nine ghati night branch',()=>{
  const early=ishtaLagnaKhemraj({...inputs,ishtaPala:40});
  assert.deepEqual(early.sun.dms,d(1,5,43,15));
  assert.deepEqual(early.lagna.nirayanaDms,d(1,10,27,50));
  const night=ishtaLagnaKhemraj({...inputs,ishtaPala:3540});
  assert.equal(night.night,true);
  assert.equal(night.sun.moved.moveVikala,3488);
  assert.deepEqual(night.sun.meanDms,d(1,5,11,50));
  assert.deepEqual(night.sun.dms,d(1,6,39,7));
  assert.equal(night.dayNight.dayPala,1990);
  assert.equal(night.elapsedPala,1550);
  assert.equal(night.bookNight.wholeBhogyaPala,59);
  assert.deepEqual(night.bookNight.nirayanaDms,d(0,29,37,11));
  assert.deepEqual(night.lagna.nirayanaDms,d(0,29,33,1));
});
test('actual source sunrise mean integrates without independent hardcoded Sun; unsupported birth inputs fail',()=>{
  const day=raviChandraPanchangaKhemraj({shaka:1534,chakra:8,ahargana:1521,measuredPalabha:5.75,signedYojana:-64});
  const r=ishtaLagnaKhemraj({...inputs,sunMeanDeg:day.sun.mean.reducedDeg,ishtaPala:0});
  assert.deepEqual(r.sun.dms,day.sun.dms);
  assert.deepEqual(r.lagna.nirayanaDms,day.sun.dms);
  assert.throws(()=>ishtaLagnaKhemraj({...inputs,ishtaPala:3600}),/ishtaPala/);
  assert.throws(()=>ishtaLagnaKhemraj({...inputs,ishtaPala:0,date:'2026-12-23'}),/Unsupported input/);
});
