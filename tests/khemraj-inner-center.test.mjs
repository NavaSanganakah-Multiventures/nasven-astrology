import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sphutaTaraFromMeanCenter} from '../src/panchatara/shighra.mjs';
import {taraMandaSphuta} from '../src/madhyamadhikara/tara-manda.mjs';
import {saptaGraha} from '../src/sapta-graha.mjs';
import {dmsToDegrees as d} from '../src/core/units.mjs';
const sun=d(1,4,13,42);
test('पृ.40–42: बुध केन्द्र 1|17|14|50, रवि आधार, स्पष्ट 1|17|4|0',()=>{
  const r=sphutaTaraFromMeanCenter('budha',{madhyamaRavi:sun,madhyamaKendra:d(1,17,14,50)});
  assert.ok(Math.abs(r.kendra1-d(1,17,14,50))*3600<1);
  assert.ok(Math.abs(r.mean-sun)*3600<1);
  assert.ok(Math.abs(r.mandaPhala-d(0,0,49,33))*3600<2);
  assert.ok(Math.abs(r.sphuta-d(1,17,4,0))*3600<2);
});
test('पृ.43–44: शुक्र केन्द्र 3|5|41|35, रवि आधार, स्पष्ट 2|12|15|46',()=>{
  const r=sphutaTaraFromMeanCenter('shukra',{madhyamaRavi:sun,madhyamaKendra:d(3,5,41,35)});
  assert.ok(Math.abs(r.mean-sun)*3600<1);
  assert.ok(Math.abs(r.sphuta-d(2,12,15,46))*3600<2);
  assert.throws(()=>sphutaTaraFromMeanCenter('mangala',{madhyamaRavi:sun,madhyamaKendra:10}),/केवल बुध\/शुक्र/);
});
test('सप्तग्रह उदय पथ: बुध/शुक्र के वास्तविक साधित केन्द्र से ही स्पष्ट, ग्रह की base रवि',()=>{
  const r=saptaGraha({ahargana:345,chakra:46});
  for(const p of ['budha','shukra']){
    const a=taraMandaSphuta(p,{ahargana:345,chakra:46});
    assert.equal(a.madhyamaBaseDeg,a.madhyamaRaviDeg);
    assert.equal(a.shighraKendra,a.madhyamaKendraDeg);
    assert.ok(Math.abs(r.graha[p].udayaDeg-a.sphutaDeg)<1e-9,p);
  }
});
