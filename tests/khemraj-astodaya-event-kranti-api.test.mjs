import test from 'node:test';
import assert from 'node:assert/strict';
import {astodayaEventKrantiKhemraj as f} from '../src/api/astodaya-event-kranti-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const mercury={planet:'budha',shaka:1534,eventTrueVikala:v(1,17,4),eventSecondCenterVikala:v(1,16,25,27),
 targetMeanShighraCenterVikala:v(1,17,14,50),signedGrahaSpeedVikala:6212,signedCenterSpeedVikala:2000,signedDays:0};
const venus={planet:'shukra',shaka:1534,eventTrueVikala:v(2,12,15,46),eventSecondCenterVikala:v(3,4,29,52),
 targetMeanShighraCenterVikala:v(3,5,41,35),signedGrahaSpeedVikala:4220,signedCenterSpeedVikala:2200,signedDays:0};
test('pp147–149 printed position operands at zero movement: reverse new second shighra and derive shara',()=>{
 const b=f(mercury);
 assert.equal(b.signedSecondShighraPhalaVikala,43247);
 assert.equal(b.mandaVikala,v(1,5,3,13)); // printed 1|5|3|15, difference -2 vikala
 assert.equal(b.geometry.computed.karnaVikala,v(0,13,57,10));
 assert.equal(b.geometry.computed.signedSharaPratiAngula,34*60+38); // independent print exact
 const s=f(venus);
 assert.equal(s.signedSecondShighraPhalaVikala,132621);
 assert.equal(s.mandaVikala,v(1,5,25,25));
 assert.equal(s.geometry.computed.karnaVikala,v(0,12,24,2));
 assert.equal(s.geometry.computed.signedSharaPratiAngula,41*60+47);
 assert.equal(s.geometry.computed.trueKrantiVikala,v(0,26,4,19));
 const j=f({planet:'guru',shaka:1534,eventTrueVikala:v(4,2,9,49),eventSecondCenterVikala:v(8,21,10,58),signedGrahaSpeedVikala:322,signedCenterSpeedVikala:3000,signedDays:0});
 assert.equal(j.signedSecondShighraPhalaVikala,-38583);
 assert.equal(j.mandaVikala,v(4,12,52,52)); // printed 4|12|52|44, difference +8 vikala
 assert.equal(j.geometry.computed.signedSharaPratiAngula,19*60+18);
});
test('p150 rule-derived earlier/later event-day calculation moves centre before evaluating phala; explicit target mean centre distinct',()=>{
 // Chosen centre daily motion is an illustrative supplied value, not a printed speed.
 const earlier=f({...mercury,signedDays:-2,targetMeanShighraCenterVikala:mercury.targetMeanShighraCenterVikala-2*11184});
 const later=f({...mercury,signedDays:2,targetMeanShighraCenterVikala:mercury.targetMeanShighraCenterVikala+2*11184});
 assert.deepEqual([earlier.trueVikala,earlier.secondCenterVikala,earlier.signedSecondShighraPhalaVikala,earlier.mandaVikala],[157016,163127,42367,114649]);
 assert.deepEqual([later.trueVikala,later.secondCenterVikala,later.signedSecondShighraPhalaVikala,later.mandaVikala],[181864,171127,44127,137737]);
 assert.notEqual(earlier.geometry.pataVikala,later.geometry.pataVikala);
 assert.notEqual(earlier.geometry.computed.karnaVikala,later.geometry.computed.karnaVikala);
});
test('unsupported inputs and ambiguous special reversal do not return guessed shara',()=>{
 assert.throws(()=>f({...mercury,targetMeanShighraCenterVikala:undefined}),/targetMeanShighraCenterVikala/);
 assert.throws(()=>f({...mercury,planet:'guru'}),/applies only/);
 assert.throws(()=>f({...venus,eventSecondCenterVikala:v(5,22)}),/special position correction/);
 assert.throws(()=>f({...mercury,signedDays:.5}),/signedDays/);
 assert.throws(()=>f({...mercury,signedDays:Number.MAX_SAFE_INTEGER}),/safe integer/);
 assert.throws(()=>f({...mercury,date:'2026-12-24'}),/Unsupported input/);
 // Product alone and exact sum overflow, independently for each coordinate.
 const max=Number.MAX_SAFE_INTEGER;
 assert.throws(()=>f({...mercury,signedCenterSpeedVikala:max,signedDays:2}),/safe integer/);
 assert.throws(()=>f({...mercury,signedCenterSpeedVikala:max,signedDays:1}),/safe integer/);
 assert.throws(()=>f({...mercury,signedGrahaSpeedVikala:max,signedDays:2}),/safe integer/);
 assert.throws(()=>f({...mercury,signedGrahaSpeedVikala:max,signedDays:1}),/safe integer/);
 assert.doesNotThrow(()=>f({...mercury,signedCenterSpeedVikala:max,signedGrahaSpeedVikala:max,signedDays:0}));
});
