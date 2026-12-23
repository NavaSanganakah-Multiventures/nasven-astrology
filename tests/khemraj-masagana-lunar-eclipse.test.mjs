import {test} from 'node:test';
import assert from 'node:assert/strict';
import {masaganaTithiVaradiKhemraj,masaganaNakshatraDhruvaKhemraj,masaganaPindaDhruvaKhemraj,masaganaSuryaNakshatraKhemraj,SURYA_NAKSHATRA_CORRECTION_GHATI} from '../src/panchanga/masagana-lunar-eclipse-khemraj.mjs';
const p=(i,g,m)=>({totalPala:i*3600+g*60+m,index:i,ghati:g,pala:m});
const base={masagana:57,chakra:8};
test('p197: source 57, chakra8, +48 pala -> varadi 4|35|06',()=>{
 assert.deepEqual(masaganaTithiVaradiKhemraj({...base,signedDeshantaraPala:48}),{beforeDeshantara:p(4,34,18),afterDeshantara:p(4,35,6)});
});
test('p198: nakshatra dhruva 14|39|16',()=>assert.deepEqual(masaganaNakshatraDhruvaKhemraj(base),p(14,39,16)));
test('pp198–199: pinda dhruva 17|18|42',()=>assert.deepEqual(masaganaPindaDhruvaKhemraj(base),p(17,18,42)));
test('p199 shloka4 correction table and p200 solar nakshatra source example',()=>{
 assert.equal(SURYA_NAKSHATRA_CORRECTION_GHATI.length,27);
 assert.deepEqual(SURYA_NAKSHATRA_CORRECTION_GHATI.slice(0,6),[11,10,8,6,4,2]);
 assert.deepEqual(SURYA_NAKSHATRA_CORRECTION_GHATI.slice(6,20),[0,-3,-5,-7,-9,-10,-11,-10,-10,-9,-8,-6,-3,0]);
 assert.deepEqual(SURYA_NAKSHATRA_CORRECTION_GHATI.slice(20),[2,4,6,8,9,10,11]);
 const r=masaganaSuryaNakshatraKhemraj({nakshatraDhruvaPala:masaganaNakshatraDhruvaKhemraj(base).totalPala,tithi:15});
 assert.deepEqual(r,{mean:p(15,44,16),correctionPala:-496,corrected:p(15,36,0)});
});
test('wrap and signed deshantara, reject invalid and unsafe inputs',()=>{
 const r=masaganaTithiVaradiKhemraj({...base,signedDeshantaraPala:-20000});assert.ok(r.afterDeshantara.index>=0&&r.afterDeshantara.index<7);
 assert.throws(()=>masaganaPindaDhruvaKhemraj({...base,masagana:-1}),/कम से कम/);
 assert.throws(()=>masaganaNakshatraDhruvaKhemraj({...base,chakra:1.5}),/पूर्णांक/);
 assert.throws(()=>masaganaTithiVaradiKhemraj({masagana:Number.MAX_SAFE_INTEGER,chakra:1}),/safe integer/);
 assert.throws(()=>masaganaSuryaNakshatraKhemraj({nakshatraDhruvaPala:27*3600,tithi:15}),/normalized/);
});

test('signed interpolation uses whole magnitude before direction, including decreasing transitions',()=>{
 const fraction=30*60+15;
 const down=masaganaSuryaNakshatraKhemraj({nakshatraDhruvaPala:fraction,tithi:0});
 assert.equal(down.correctionPala,660-30);
 const up=masaganaSuryaNakshatraKhemraj({nakshatraDhruvaPala:15*3600+fraction,tithi:0});
 assert.equal(up.correctionPala,-540+30);
});
