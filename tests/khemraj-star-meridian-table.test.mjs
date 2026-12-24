import test from 'node:test';
import assert from 'node:assert/strict';
import {starMeridianLagnaKhemraj} from '../src/api/star-meridian-khemraj.mjs';
import {NAKSHATRA_DHRUVA_KHEMRAJ,ADDITIONAL_STARS_KHEMRAJ} from '../src/nakshatra/chhaya-khemraj.mjs';
const v=(r,d,k,w)=>r*108000+d*3600+k*60+w;
const digits=n=>[Math.floor(n/108000),Math.floor(n%108000/3600),Math.floor(n%3600/60),n%60];
// Kashi printed p173, ayan18;10. [name, printed half-day ghati/pala,
// printed lagna rashi/degree/kala/vikala, optional known computed difference].
// Null = the scan's damaged digit is deliberately not treated as evidence.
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
 ['shravana',[13,3],[null,15,16,12],[13,13,0,15,16,19]],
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
