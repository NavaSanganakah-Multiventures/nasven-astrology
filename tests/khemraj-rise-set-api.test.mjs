import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dmsToDegrees as d} from '../src/core/units.mjs';
import {solarRiseSetKhemraj,nightlyGrahaIntervalKhemraj,lunarNightEventKhemraj,riseSetKhemraj} from '../src/api/rise-set-khemraj.mjs';
const base={shaka:1534,measuredPalabha:5.75};
test('p24 Kashi day length33;6: symmetric source half day; supplied noon clock',()=>{
 const r=solarRiseSetKhemraj({localNoonPala:1800,dayLengthPala:33*60+6});
 assert.equal(r.dayHalfPala,993);assert.equal(r.nightLengthPala,26*60+54);
 assert.equal(r.sunrisePala,807);assert.equal(r.sunsetPala,2793);
 assert.deepEqual(r.sunrise,{dayOffset:0,secondsFromMidnight:19368});
 assert.deepEqual(r.sunset,{dayOffset:0,secondsFromMidnight:67032});
});
test('pp157–158 Guru set: actual p158 inputs: first 14;49 exact, refined one pala above print',()=>{
 for(const [sun,graha,expected] of [[d(1,6,14,33),d(4,3,0,4),889],[d(1,6,28,36),d(4,3,9,24),887]]){
  const r=nightlyGrahaIntervalKhemraj({...base,sunNirayanaDeg:sun,drikkarmaGrahaNirayanaDeg:graha,event:'set'});
  assert.deepEqual(r.intermediateUdayaPala,[342,304]);assert.equal(r.basePala,expected);
 }
});
test('p158–159 lunar correction using source-derived interval; no silent daytime claim',()=>{
 const args={...base,sunNirayanaDeg:d(1,6,14,33),drikkarmaGrahaNirayanaDeg:d(4,3,0,4),event:'set',nightLengthPala:1614};
 const r=lunarNightEventKhemraj(args);
 // This is a derived test of the formula, not an independent printed Moon example.
 assert.equal(r.offsetPala,880+Math.floor(880*2/60));assert.equal(r.withinNight,true);
 assert.equal(lunarNightEventKhemraj({...args,nightLengthPala:800}).withinNight,false);
});
test('source interval wrap, equal endpoints, same-sign before/after',()=>{
 const args={shaka:444,measuredPalabha:0,sunNirayanaDeg:179,event:'rise'};
 for(const position of [359,359.2,0.2,358.8]){
  const r=nightlyGrahaIntervalKhemraj({...args,drikkarmaGrahaNirayanaDeg:position});
  assert.ok(r.basePala>=0&&r.basePala<=3600);
 }
 assert.equal(nightlyGrahaIntervalKhemraj({...args,drikkarmaGrahaNirayanaDeg:359}).basePala,0);
 const wrap=nightlyGrahaIntervalKhemraj({...args,drikkarmaGrahaNirayanaDeg:358.8});
 assert.ok(wrap.rawPala>3500);assert.equal(wrap.method,'same-sign');
 assert.equal(wrap.bhogyaPala,null);assert.equal(wrap.bhuktaPala,null);
 assert.equal(wrap.rawPala,wrap.dayComplementPala+wrap.sameSignDifferencePala);
 const forward=nightlyGrahaIntervalKhemraj({...args,drikkarmaGrahaNirayanaDeg:359.2});
 assert.equal(forward.rawPala,forward.sameSignDifferencePala);
});
test('combined rise/set candidates retain source scope and handle midnight rollover',()=>{
 const r=riseSetKhemraj({...base,localNoonPala:1800,dayLengthPala:1986,sunsetSunNirayanaDeg:d(1,6,14,33),eastCorrectedMoonNirayanaDeg:d(4,3,0,4),westCorrectedMoonNirayanaDeg:d(4,3,0,4)});
 assert.equal(r.moonrise.withinNight,false);assert.equal(r.moonrise.clock,null);
 assert.equal(r.moonset.withinNight,true);assert.equal(r.moonset.clock.dayOffset,1);
 assert.ok(r.moonset.clock.secondsFromMidnight>=0&&r.moonset.clock.secondsFromMidnight<86400);
});
test('reject unavailable input instead of default sunrise/location or invalid horizon',()=>{
 assert.throws(()=>solarRiseSetKhemraj({dayLengthPala:1800}),/परिमित/);
 assert.throws(()=>solarRiseSetKhemraj({localNoonPala:1800,dayLengthPala:3600}),/ordinary/);
 assert.throws(()=>solarRiseSetKhemraj({localNoonPala:100,dayLengthPala:1800}),/civil day/);
 assert.throws(()=>solarRiseSetKhemraj({localNoonPala:2700,dayLengthPala:1800}),/civil day/);
 assert.throws(()=>nightlyGrahaIntervalKhemraj({...base,sunNirayanaDeg:0,event:'rise'}),/परिमित/);
 assert.throws(()=>nightlyGrahaIntervalKhemraj({...base,sunNirayanaDeg:0,drikkarmaGrahaNirayanaDeg:0,event:'unknown'}),/event/);
});
