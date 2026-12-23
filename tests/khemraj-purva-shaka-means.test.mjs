import {test} from 'node:test';
import assert from 'node:assert/strict';
import {purvaShakaMeansKhemraj} from '../src/api/purva-shaka-means-khemraj.mjs';
import {purvaShakaSuryaKhemraj} from '../src/core/purva-shaka-khemraj.mjs';
const d=(rashi,amsha,kala,vikala)=>({rashi,amsha,kala,vikala});
const input={shaka:1441,gataMasa:3,gataTithi:14};
test('p209 actual example starts from lunar date, Sun exact; other source means/centres are derived',()=>{
  const r=purvaShakaMeansKhemraj(input);
  assert.equal(r.day.ahargana,282);
  assert.equal(r.day.vara,'बुधवार');
  assert.deepEqual(r.means.surya.born.dms,d(9,7,56,26));
  assert.deepEqual(r.means.surya.dms,d(2,11,44,34));
  assert.equal(r.means.surya.vikala,purvaShakaSuryaKhemraj(input).grahaVikala);
  const expected={chandra:d(7,23,22,7),chandraUchcha:d(4,16,8,59),rahu:d(1,12,34,47),
    mangala:d(5,9,21,22),budhaKendra:d(3,23,27,34),guru:d(6,8,50,1),shukraKendra:d(1,26,16,34),shani:d(9,5,55,12)};
  for(const [k,position] of Object.entries(expected)){
    assert.deepEqual(r.means[k].dms,position,k);
    assert.match(r.means[k].evidence,/derived/);
  }
  assert.equal(r.means.budhaKendra.kind,'mean-centre');
  assert.equal(r.means.shukraKendra.kind,'mean-centre');
  assert.equal(r.means.chandraUchcha.kind,'lunar-apogee');
  assert.deepEqual(r.ketu.dms,d(7,12,34,47));
});
test('nonzero backward cycle adds dhruva before subtracting each normalized born; no hidden rollover',()=>{
  const r=purvaShakaMeansKhemraj({shaka:1420,gataMasa:0,gataTithi:0});
  assert.equal(r.day.chakra,2);
  const m=n=>((n%1296000)+1296000)%1296000;
  for(const p of Object.values(r.means)){
    assert.equal(p.dhruvaChakraVikala,p.dhruva.vikala*2);
    assert.equal(p.vikala,m(p.dhruva.vikala*2+p.kshepaka.vikala-p.born.vikala));
  }
  assert.throws(()=>purvaShakaMeansKhemraj({...input,shaka:1431}),/rollover/);
  assert.throws(()=>purvaShakaMeansKhemraj({...input,date:'1520-01-01'}),/Unsupported input/);
});
