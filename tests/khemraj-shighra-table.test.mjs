import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SHIGHRA_ANKA} from '../src/madhyamadhikara/anka-table.mjs';
import {TARA_MANDA_ANKA,TARA_MANDOCHCHA} from '../src/madhyamadhikara/tara-mandoccha.mjs';
import {shighraPhala,dwitiyaShighraPhala} from '../src/panchatara/shighra.mjs';
import {dmsToDegrees as d} from '../src/core/units.mjs';
test('मुद्रित पृ.33–35: श्लोकों से गुरु, शुक्र, शनि के संशोधित अङ्क',()=>{
  assert.deepEqual(SHIGHRA_ANKA.guru,[0,25,47,68,85,98,106,108,102,89,66,36,0]);
  assert.deepEqual(SHIGHRA_ANKA.shukra,[0,63,126,186,246,302,354,402,440,461,443,326,0]);
  assert.deepEqual(SHIGHRA_ANKA.shani,[0,15,28,39,48,54,57,57,53,45,33,18,0]);
  assert.equal(shighraPhala('shani',105).phala,5.7);
  assert.equal(shighraPhala('shukra',120).phala,44);
  assert.equal(shighraPhala('shukra',150).phala,44.3);
});
test('मुद्रित पृ.37–38: सभी मन्दांक व मन्दोच्च ठीक हैं',()=>{
  assert.deepEqual(TARA_MANDA_ANKA,{mangala:[0,29,57,85,109,124,130],budha:[0,12,21,28,33,35,36],guru:[0,14,27,39,48,55,57],shukra:[0,6,11,13,14,15,15],shani:[0,19,40,60,77,89,93]});
  assert.deepEqual(TARA_MANDOCHCHA,{mangala:120,budha:210,guru:180,shukra:90,shani:240});
});
test('पृ.39–40 का मंगल: क्रम, मन्दफल, द्वितीय शीघ्रफल तथा स्पष्ट',()=>{
  const r=dwitiyaShighraPhala('mangala',{madhyamaRavi:d(1,4,13,42),madhyamaGraha:d(9,29,55,13)});
  assert.ok(Math.abs(r.kendra1-d(3,4,18,29))*3600<1);
  assert.ok(Math.abs(r.mandaPhala-d(0,3,13,32))*3600<2);
  assert.ok(Math.abs(r.sphuta-d(11,5,56,4))*3600<4);
});
