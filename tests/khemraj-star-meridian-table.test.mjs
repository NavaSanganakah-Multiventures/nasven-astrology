import test from 'node:test';
import assert from 'node:assert/strict';
import {starMeridianLagnaKhemraj} from '../src/api/star-meridian-khemraj.mjs';
import {NAKSHATRA_DHRUVA_KHEMRAJ,ADDITIONAL_STARS_KHEMRAJ} from '../src/nakshatra/chhaya-khemraj.mjs';
const v=(r,d,k,w)=>r*108000+d*3600+k*60+w;
const digits=n=>[Math.floor(n/108000),Math.floor(n%108000/3600),Math.floor(n%3600/60),n%60];
// Kashi printed p173, ayan18;10. [name, printed half-day ghati/pala,
// printed lagna rashi/degree/kala/vikala, optional known computed difference].
// Original 3215×4840 JP2 leaf188 independently clarifies Shravana rashi 5.
// Null = still-damaged digit is deliberately not treated as evidence.
const rows=[
 ['ashvini',[15,49],[3,13,44,46]],
 ['bharani',[16,11],[3,4,null,36],[16,11,3,24,52,36]],
 ['krittika',[16,37],[4,9,null,20],[16,37,4,9,34,20]],
 ['rohini',[16,47],[4,19,48,12]],
 ['mrigashira',[16,55],[5,2,20,26]],
 ['ardra',[16,58],[5,6,11,29]],
 ['punarvasu',[16,47],[6,3,8,48]],
 ['pushya',[16,36],[6,14,26,18],[16,36,6,14,21,18]],
 ['ashlesha',[16,36],[6,15,18,41],[16,35,6,15,18,41]],
 ['magha',[16,31],[7,4,21,18],[16,1,7,4,21,18]],
 ['purvaPhalguni',[15,26],[7,19,54,12]],
 ['uttaraPhalguni',[15,12],[7,25,31,3]],
 ['hasta',[14,45],[8,7,53,9]],
 ['chitra',[14,20],[8,19,14,4]],
 ['svati',[13,4],[9,5,19,12],[13,54,9,3,20,47]],
 ['vishakha',[13,33],[9,18,14,11]],
 ['anuradha',[13,16],[10,2,35,3]],
 ['jyeshtha',[13,12],[10,10,17,30]],
 ['mula',[13,5],[10,27,34,47]],
 ['purvaAshadha',[13,1],[11,6,43,12],[13,1,11,16,43,12]],
 ['uttaraAshadha',[13,4],[11,25,16,20]],
 ['abhijit',[13,2],[11,20,55,41],[13,2,11,20,55,42]],
 ['shravana',[13,3],[5,15,16,12],[13,13,0,15,16,19]],
 ['dhanishtha',[13,24],[0,29,1,37]],
 ['shatabhisha',[13,19],[2,4,2,14],[14,19,2,4,2,14]],
 ['purvaBhadrapada',[14,29],[2,8,34,36]],
 ['uttaraBhadrapada',[14,51],[2,18,40,31]],
 ['revati',[15,34],[3,7,16,18]],
 ['prajapati',[16,55],[5,1,26,43],[16,55,5,1,26,42]],
 ['brahmahridaya',[16,51],[4,26,31,11]],
 ['agni',[16,50],[4,23,44,37]],
 ['agastya',[16,56],[5,29,42,50],[16,56,5,19,42,50]],
 ['apamvatsa',[14,20],[8,19,14,4]],
 ['lubdhaka',[16,56],[5,20,41,56]]
];
test('p173 table all 34 named source stars: 22 full matches and explicit differences/unreadable cells',()=>{
 assert.deepEqual(rows.map(x=>x[0]).sort(),Object.keys({...NAKSHATRA_DHRUVA_KHEMRAJ,...ADDITIONAL_STARS_KHEMRAJ}).sort());
 let exact=0;
 for(const [name,half,lagna,computed] of rows){
   const r=starMeridianLagnaKhemraj({name,palabhaPratiAngula:345,ayanamshaVikala:v(0,18,10,0)});
   const actual=[Math.floor(r.halfDayPala/60),r.halfDayPala%60,...digits(r.lagnaNirayanaVikala)];
   const printed=[...half,...lagna];
   assert.deepEqual(actual,computed??printed,name);
   if(printed.every((x,i)=>x!==null&&x===actual[i]))exact++;
 }
 assert.equal(exact,22);
});

// Source p173 table comparisons remain separate from the p172 calculation.
// Signed differences are computed minus printed (pala and vikala).
test('p173 all twelve nonmatching rows: exact readable deltas, unreadable cells remain null',()=>{
 const expected={
   bharani:[0,null],krittika:[0,null],pushya:[0,-300],ashlesha:[-1,0],magha:[-30,0],
   svati:[50,-7105],purvaAshadha:[0,36000],abhijit:[0,1],shravana:[10,-539993],
   shatabhisha:[60,0],prajapati:[0,-1],agastya:[0,-36000]
 };
 const differences={};
 for(const [name,half,lagna,computed] of rows){
   if(!computed)continue;
   const r=starMeridianLagnaKhemraj({name,palabhaPratiAngula:345,ayanamshaVikala:v(0,18,10,0)});
   differences[name]=[r.halfDayPala-(half[0]*60+half[1]),lagna.includes(null)?null:r.lagnaNirayanaVikala-v(...lagna)];
 }
 assert.deepEqual(differences,expected);
 assert.equal(rows.find(x=>x[0]==='bharani')[2][2],null);
 assert.equal(rows.find(x=>x[0]==='krittika')[2][2],null);
 assert.equal(rows.find(x=>x[0]==='shravana')[2][0],5);
 assert.equal(rows.filter(x=>x[2].includes(null)).length,2);
});

// Independently hand-reconstruct the five rows with a printed half-day
// difference, using p55–56 Kashi udaya and pp166,172 source dhruva/ayan.
// Each tuple has the explicit bhogya, full intermediate pala, final sign/udaya;
// no helper or runtime algorithm is reused to establish these expected lagnas.
test('p173 inconsistent half-day cells do not produce their own printed lagnas by p172 arithmetic',()=>{
 const cases=[
   ['ashlesha',996,995,285,[335,335],7,345,[6,15,23,54]],
   ['magha',991,961,32,[335,335],7,345,[7,6,57,49]],
   ['svati',784,834,274,[342],9,304,[8,28,24,44]],
   ['shravana',783,793,69,[253,221,221],1,253,[0,14,5,10]],
   ['shatabhisha',799,859,160,[221,253],2,304,[1,28,6,58]]
 ];
 const ayan=v(0,18,10,0), circle=1296000;
 for(const [name,printedHalf,derivedHalf,bhogya,full,finalSign,udaya,printedHalfLagna] of cases){
   const r=starMeridianLagnaKhemraj({name,palabhaPratiAngula:345,ayanamshaVikala:ayan});
   // Hand arithmetic: use the explicitly listed consumed signs, then final bhukta.
   const consumed=bhogya+full.reduce((a,b)=>a+b,0);
   const hand=half=>(finalSign*108000+Math.floor((half-consumed)*108000/udaya)-ayan+circle)%circle;
   assert.equal(r.bhogyaPala,bhogya,name);
   assert.equal(r.halfDayPala,derivedHalf,name);
   assert.deepEqual(digits(hand(printedHalf)),printedHalfLagna,name);
   assert.equal(r.lagnaNirayanaVikala,hand(derivedHalf),name);
   assert.notEqual(hand(printedHalf),r.lagnaNirayanaVikala,name);
   const printed=rows.find(x=>x[0]===name)[2];
   if(!printed.includes(null))assert.notEqual(hand(printedHalf),v(...printed),name);
   else assert.notEqual(digits(hand(printedHalf))[1],printed[1],name);
 }
});
