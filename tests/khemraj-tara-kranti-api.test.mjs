import test from 'node:test';
import assert from 'node:assert/strict';
import {taraKrantiKhemraj} from '../src/api/tara-kranti-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
// Transcribed original pp146–149; mean Shighra and second Shighra distinct.
const cases=[
 {planet:'mangala',mandaVikala:v(10,3,8,45),secondCenterVikala:v(3,1,4,57),spashtaVikala:v(11,5,56,4),comparisonKarnaVikala:v(0,11,51,22),reduced:v(8,23,8,45),kranti:-v(0,23,43,33),karna:v(0,11,51,21),shara:-2070,actual:-v(0,4,5,4),printedShara:-2071},
 {planet:'budha',mandaVikala:v(1,5,3,15),secondCenterVikala:v(1,16,25,27),meanShighraCenterVikala:v(1,17,14,50),spashtaVikala:v(1,17,4),comparisonKarnaVikala:v(0,13,57,10),reduced:v(2,2,18,5),kranti:v(0,21,0,51),karna:v(0,13,57,10),shara:2078,actual:v(0,23,16,25),printedShara:2078},
 {planet:'guru',mandaVikala:v(4,12,52,44),secondCenterVikala:v(8,21,10,58),spashtaVikala:v(4,2,9,49),comparisonKarnaVikala:v(0,11,12,42),reduced:v(1,22,52,44),kranti:v(0,18,49,11),karna:v(0,11,12,22),shara:1158,actual:v(0,15,57,9),printedShara:1158},
 {planet:'shukra',mandaVikala:v(1,5,25,25),secondCenterVikala:v(3,4,29,52),meanShighraCenterVikala:v(3,5,41,35),spashtaVikala:v(2,12,15,46),comparisonKarnaVikala:v(0,12,24,2),reduced:v(2,11,7),kranti:v(0,22,32,2),karna:v(0,12,24,2),shara:2507,actual:v(0,26,4,19),printedShara:2507},
 {planet:'shani',mandaVikala:v(10,21,23,52),secondCenterVikala:v(2,22,55),spashtaVikala:v(10,26,42,30),comparisonKarnaVikala:v(0,11,23,18),reduced:v(7,11,23,52),kranti:-v(0,15,31,9),karna:v(0,11,14,39),shara:-1904,actual:-v(0,7,38,12),printedShara:-1880}
];
for(const f of cases)test(`pp144–149 ${f.planet} source pata/karna/shara/kranti chain`,()=>{
 const {reduced,kranti,karna,shara,actual,printedShara,...input}=f;
 const r=taraKrantiKhemraj({...input,shaka:1534});
 assert.equal(r.nodeReducedVikala,reduced);assert.equal(r.nodeReducedKrantiVikala,kranti);
 assert.equal(r.computed.karnaVikala,karna);assert.equal(r.computed.signedSharaPratiAngula,shara);
 assert.equal(r.computed.trueKrantiVikala,actual);
 assert.ok(Math.abs(r.comparison.signedSharaPratiAngula-printedShara)<=1);
});
test('explicit comparison separate, inner mean centre required and outer rejects it',()=>{
 const {reduced,kranti,karna,shara,actual,printedShara,comparisonKarnaVikala,...input}=cases[4];
 const r=taraKrantiKhemraj({...input,shaka:1534});
 assert.equal(r.comparison,null);assert.equal(r.computed.karnaVikala,karna);
 assert.throws(()=>taraKrantiKhemraj({...input,shaka:1534,meanShighraCenterVikala:0}),/applies to/);
 assert.throws(()=>taraKrantiKhemraj({...input,shaka:1534,planet:'budha'}),/meanShighraCenterVikala/);
 assert.throws(()=>taraKrantiKhemraj({...input,shaka:1534,date:'2020-01-01'}),/Unsupported input/);
});

test('invalid planet and shaka fail before any downstream graha or source calculation',()=>{
 assert.throws(()=>taraKrantiKhemraj({planet:'surya',shaka:1534}),/planet must/);
 for(const shaka of [undefined,1534.5,Infinity,Number.MAX_SAFE_INTEGER+1])
  assert.throws(()=>taraKrantiKhemraj({planet:'mangala',shaka}),/shaka must/);
});
