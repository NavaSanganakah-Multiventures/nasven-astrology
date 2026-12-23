import test from 'node:test';
import assert from 'node:assert/strict';
import {pratipadaCrescentKhemraj,guruMonthAstodayaKhemraj,shukraMonthAstodayaKhemraj,astodayaRecurrenceKhemraj,astodayaDirectionKhemraj,moonSharaAstodayaKhemraj,astodayaKalamshaKhemraj,astodayaPataKhemraj} from '../src/astodaya/khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
test('pp135–136 four pratipada phala from source chara70/68, palabha5;45, day26;28, end7;56',()=>{
 const r=pratipadaCrescentKhemraj({vyangyaChara:70,sunQuarterChara:68,palabhaPratiAngula:345,oppositeSunUdayaPala:345,pratipadaEndPala:7*60+56,dayLengthPala:26*60+28,vyangyaNorth:false,sunQuarterSameHemisphere:false});
 assert.deepEqual(r,{phalaVikala:[-v(0,1,15),v(0,0,38,33),v(0,1,48),v(0,3,42,24)],totalVikala:v(0,4,53,57),sourceVisible:true});
});
test('pp137–138 Jupiter masagana25 cycle8 source center3m4d2g29p',()=>{
 const r=guruMonthAstodayaKhemraj({masagana:25,cycle:8});
 assert.deepEqual(r,{basePala:v(2,27,57,41),correctionPala:v(0,6,4,48),centerPala:v(3,4,2,29),westSetPala:v(2,19,2,29),eastRisePala:v(3,19,2,29)});
});
test('pp139–140 Venus masagana25 cycle8 four event offsets',()=>{
 const r=shukraMonthAstodayaKhemraj({masagana:25,cycle:8});
 assert.deepEqual(r,{basePala:v(1,11,20),firstPair:{earlierPala:v(0,5,20),laterPala:v(2,17,20)},secondPair:{westSetPala:v(11,4,20),eastRisePala:v(11,12,20)}});
 assert.equal(astodayaRecurrenceKhemraj({planet:'shukra',basePala:v(3,29)}),v(23,23));
});
test('p141 relative direction rules (including longitude wrap)',()=>{
 assert.deepEqual(astodayaDirectionKhemraj({planetSpeed:0.2,sunSpeed:1,planetVikala:v(11,29),sunVikala:v(0,1)}),{event:'rise',direction:'east'});
 assert.deepEqual(astodayaDirectionKhemraj({planetSpeed:2,sunSpeed:1,planetVikala:v(0,2),sunVikala:v(0,1)}),{event:'rise',direction:'west'});
});
test('pp142–143 vyangya 5|23|45|2: coarse shara9;22, fine9;59',()=>{
 const a={moonVikala:v(8,5,26,20),nodeVikala:v(2,11,41,18)};
 assert.equal(moonSharaAstodayaKhemraj({...a,method:'coarse'}).signedSharaPratiAngula,562);
 assert.equal(moonSharaAstodayaKhemraj(a).signedSharaPratiAngula,599);
});
test('p144 classical thresholds and inner planet nodes',()=>{
 assert.equal(astodayaKalamshaKhemraj('budha',{retrograde:true}),12);
 assert.equal(astodayaKalamshaKhemraj('shukra',{retrograde:true}),8);
 assert.equal(astodayaPataKhemraj('mangala'),v(1,10));
 assert.equal(astodayaPataKhemraj('budha',{shighraCenterVikala:v(0,25)}),v(11,25));
});
