import {test} from 'node:test';
import assert from 'node:assert/strict';
import {taraGatiKhemraj,lastShighraPositionKhemraj} from '../src/panchatara/gati-khemraj.mjs';
import {taraEventCentersKhemraj,taraVakraKhemraj,taraEventDayOffsetKhemraj} from '../src/panchatara/events-khemraj.mjs';
import {dmsToDegrees as d} from '../src/core/units.mjs';

// पृ.40–46 में मुद्रित केन्द्र, पृ.46–49 में मुद्रित गति के उदाहरण।
const cases=[
  ['mangala',31*60+26,d(5,13,15,20),d(3,1,4,57),37*60+2,45*60+2],
  ['budha',59*60+8,d(5,19,40,29),d(1,16,25,17),63*60+56,103*60+32],
  ['guru',5*60,d(1,27,4,19),d(8,21,20,58),4*60+42,5*60+22],
  ['shukra',59*60+8,d(1,7,9,39),d(3,4,29,52),58*60+20,70*60+20],
  ['shani',2*60,d(8,26,54,55),d(2,12,50,0),2*60+3,4*60+27],
];
test('पृ.46–49: सभी पाँच मन्द और स्पष्ट गति के उदाहरण',()=>{
  for(const [planet,meanVikala,mandaKendraDeg,shighraKendraDeg,manda,final] of cases){
    const r=taraGatiKhemraj(planet,{meanVikala,mandaKendraDeg,shighraKendraDeg});
    assert.equal(r.mandaSpeedVikala,manda,planet);
    assert.equal(r.speedVikala,final,planet);
  }
});
test('पृ.49–50: अंतिम खण्ड में मंगल/शुक्र का विशेष स्थिति-संस्कार और तीनों का गतिफल',()=>{
  assert.equal(lastShighraPositionKhemraj('mangala',170),1);
  assert.equal(lastShighraPositionKhemraj('shukra',190),-5/3);
  assert.equal(lastShighraPositionKhemraj('shukra',165),0);
  assert.equal(lastShighraPositionKhemraj('shukra',180),0);
  const r=taraGatiKhemraj('mangala',{meanVikala:1886,mandaKendraDeg:90,shighraKendraDeg:172});
  assert.equal(r.special,true);assert.equal(r.shighraCorrectionVikala,-45*60);
  assert.equal(r.retrograde,true);
});
test('पृ.50–52: वक्र, मार्गी और उदयास्त सीमा; घटना से दिन का गुणक',()=>{
  assert.deepEqual(taraEventCentersKhemraj('mangala'),{vakra:163,margi:197,eastRise:28,westSet:332});
  assert.deepEqual(taraEventCentersKhemraj('budha'),{vakra:145,margi:215,westRise:50,westSet:155,eastRise:205,eastSet:310});
  assert.deepEqual(taraEventCentersKhemraj('guru'),{vakra:125,margi:235,eastRise:14,westSet:346});
  assert.deepEqual(taraEventCentersKhemraj('shukra'),{vakra:167,margi:193,westRise:24,westSet:177,eastRise:183,eastSet:336});
  assert.deepEqual(taraEventCentersKhemraj('shani'),{vakra:113,margi:247,eastRise:17,westSet:343});
  assert.equal(taraVakraKhemraj('mangala',163),true);assert.equal(taraVakraKhemraj('mangala',197),false);
  assert.equal(taraEventDayOffsetKhemraj('mangala',{kendraDeg:161,event:'vakra'}),-4);
  assert.equal(taraEventDayOffsetKhemraj('guru',{kendraDeg:134,event:'vakra'}),10);
  assert.throws(()=>taraEventDayOffsetKhemraj('guru',{kendraDeg:360,event:'vakra'}),/0–360/);
});

import {dwitiyaShighraPhala} from '../src/panchatara/shighra.mjs';
test('पृ.42–43: गुरु का अंतिम छपा 4|2|9|49, कोई 10 कला का अंतर नहीं',()=>{
  const r=dwitiyaShighraPhala('guru',{madhyamaRavi:d(1,4,13,42),madhyamaGraha:d(4,8,15,17)});
  assert.ok(Math.abs(r.sphuta-d(4,2,9,49))*3600<2);
});
test('पृ.44–46: शनि प्रथम केन्द्र, मन्द और स्पष्ट स्थिति (लगभग एक विकला)',()=>{
  const r=dwitiyaShighraPhala('shani',{madhyamaRavi:d(1,4,13,42),madhyamaGraha:d(11,0,36,45)});
  for(const [key,value] of [['kendra1',d(2,3,36,57)],['mandaSanskrta',d(10,21,23,42)],['kendra2',d(2,12,50,0)],['sphuta',d(10,26,42,30)]])
    assert.ok(Math.abs(r[key]-value)*3600<2,key);
});
