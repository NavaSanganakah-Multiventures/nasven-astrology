import {test} from 'node:test';
import assert from 'node:assert/strict';
import {aharganaKhemraj} from '../src/core/ahargana-khemraj.mjs';

test('printed pp4–5: Shaka1534 Vaishakha Shukla15 Monday, ahargana1521',()=>{
  assert.deepEqual(aharganaKhemraj({shaka:1534,gataMasa:1,gataTithi:14,adhikaAdjustment:0,expectedVaraIndex:0}),{
    years:92,chakra:8,shesha:4,madhyamaMasagana:49,adhimasaRaw:2,adhikaAdjustment:0,adhimasa:2,masagana:51,
    chakraShadamsa:1,madhyamaAhargana:1545,kshayaDina:24,aharganaRaw:1521,varaIndexRaw:0,weekdayCorrection:0,
    ahargana:1521,varaIndex:0,vara:'सोमवार',weekdayMatched:true
  });
});

test('printed pp5–6: Shaka1555 Chaitra Shukla1 Friday; future adhika Vaishakha excluded, +1 day',()=>{
  const r=aharganaKhemraj({shaka:1555,gataMasa:0,gataTithi:0,adhikaAdjustment:-1,expectedVaraIndex:4});
  assert.equal(r.chakra,10);assert.equal(r.madhyamaMasagana,36);assert.equal(r.adhimasaRaw,2);assert.equal(r.adhimasa,1);
  assert.equal(r.masagana,37);assert.equal(r.madhyamaAhargana,1111);assert.equal(r.kshayaDina,17);
  assert.equal(r.aharganaRaw,1094);assert.equal(r.varaIndexRaw,3);assert.equal(r.weekdayCorrection,1);
  assert.equal(r.ahargana,1095);assert.equal(r.vara,'शुक्रवार');
});

test('printed p6: Shaka1530 Kartika Shukla1 Saturday; elapsed adhika Bhadrapada added, −1 day',()=>{
  const r=aharganaKhemraj({shaka:1530,gataMasa:7,gataTithi:0,adhikaAdjustment:1,expectedVaraIndex:5});
  assert.equal(r.chakra,8);assert.equal(r.shesha,0);assert.equal(r.madhyamaMasagana,7);
  assert.equal(r.adhimasaRaw,1);assert.equal(r.adhimasa,2);assert.equal(r.masagana,9);
  assert.equal(r.madhyamaAhargana,271);assert.equal(r.kshayaDina,4);assert.equal(r.aharganaRaw,267);
  assert.equal(r.varaIndexRaw,6);assert.equal(r.weekdayCorrection,-1);assert.equal(r.ahargana,266);assert.equal(r.vara,'शनिवार');
});

test('expected weekday is optional, uncorrected result is explicit; only printed ±1 rule allowed',()=>{
  const input={shaka:1555,gataMasa:0,gataTithi:0,adhikaAdjustment:-1};
  const raw=aharganaKhemraj(input);assert.equal(raw.ahargana,1094);assert.equal(raw.weekdayMatched,null);
  assert.throws(()=>aharganaKhemraj({...input,expectedVaraIndex:0}),/±1/);
  assert.throws(()=>aharganaKhemraj({...input,adhikaAdjustment:undefined}),/adhikaAdjustment/);
  assert.throws(()=>aharganaKhemraj({...input,adhikaAdjustment:2}),/adhikaAdjustment/);
  assert.throws(()=>aharganaKhemraj({shaka:1442,gataMasa:0,gataTithi:0,adhikaAdjustment:-1}),/negative/);
  assert.throws(()=>aharganaKhemraj({shaka:1442,gataMasa:0,gataTithi:0,adhikaAdjustment:0,expectedVaraIndex:6}),/negative/);
  assert.throws(()=>aharganaKhemraj({...input,shaka:1441}),/shaka/);
});
