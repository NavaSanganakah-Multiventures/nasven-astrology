import test from 'node:test';
import assert from 'node:assert/strict';
import {chandraNakshatraPaya} from '../src/nakshatra/paya.mjs';

test('all 27 lunar nakshatras follow the four owner-specified paya ranges',()=>{
  const groups=[
    [[1,2,3,4,5,27],'gold','स्वर्ण (सोना)','मध्यम'],
    [[6,7,8,9,10,11,12,13,14,15],'silver','रजत (चाँदी)','शुभ'],
    [[16,17,18,19],'iron','लौह (लोहा)','अशुभ (नेष्ट)'],
    [[20,21,22,23,24,25,26],'copper','ताम्र (ताँबा)','श्रेष्ठ']
  ];
  const seen=[];
  for(const [indices,metal,paya,quality] of groups){
    for(const n of indices){
      const r=chandraNakshatraPaya(n);
      assert.equal(r.nakshatraIndex,n);
      assert.equal(r.metal,metal);
      assert.equal(r.paya,paya);
      assert.equal(r.quality,quality);
      seen.push(n);
    }
  }
  assert.deepEqual(seen.sort((a,b)=>a-b),Array.from({length:27},(_,i)=>i+1));
});
test('named nakshatra boundary examples including the wrap from Revati to Ashvini',()=>{
  const expected={1:'अश्विनी',5:'मृगशिरा',6:'आर्द्रा',15:'स्वाती',16:'विशाखा',19:'मूल',20:'पूर्वाषाढ़ा',26:'उत्तराभाद्रपद',27:'रेवती'};
  for(const [index,name] of Object.entries(expected)){
    assert.equal(chandraNakshatraPaya(Number(index)).nakshatra,name);
  }
});
test('rejects invalid ordinal instead of silently assuming a paya',()=>{
  for(const value of [0,28,-1,6.5,NaN,Infinity,'6',null,undefined]){
    assert.throws(()=>chandraNakshatraPaya(value),/nakshatraIndex/);
  }
});
