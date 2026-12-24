import test from 'node:test';
import assert from 'node:assert/strict';
import {experimentalDatePanchataraKhemraj as f} from '../src/api/experimental-date-panchatara-khemraj.mjs';
import {panchataraKhemraj} from '../src/api/panchatara-khemraj.mjs';
import {sphutaTaraFromMeanCenter} from '../src/panchatara/shighra.mjs';
import {taraGatiKhemraj,lastShighraPositionKhemraj} from '../src/panchatara/gati-khemraj.mjs';
import {ishtaPanchataraKhemraj} from '../src/api/ishta-panchatara-khemraj.mjs';
import {aharganaKhemraj} from '../src/core/ahargana-khemraj.mjs';
const d=(rashi,amsha,kala,vikala)=>({rashi,amsha,kala,vikala});
const v=(r,a,k,w)=>r*30+a+k/60+w/3600;
test('independent printed p151 Chaitra Venus: printed count direct, mean center difference and position comparison',()=>{
 const a=panchataraKhemraj({ahargana:747,chakra:8});
 const g=a.planets.shukra;
 assert.deepEqual(a.sunMean.dms,d(11,21,22,17));
 assert.deepEqual(g.mean.dms,d(11,8,27,52)); // p151 print 31 kala, -4 kala
 assert.equal(Math.round(g.chain.mandaPhala*3600),5400);
 assert.deepEqual(g.dms,d(11,13,11,47)); // print 14;29, -162 vikala
 assert.equal(g.speed.speedVikala,4493); // p151 74;54 =4494
 const printedCenter=sphutaTaraFromMeanCenter('shukra',{madhyamaRavi:a.sunMean.deg,madhyamaKendra:v(11,8,31,52)});
 assert.equal(Math.round(printedCenter.kendra2*3600),Math.round(v(11,7,1,52)*3600));
 assert.equal(Math.round(printedCenter.mandaSanskrta*3600),Math.round(v(11,22,52,17)*3600));
 assert.deepEqual(printedCenter.dms,d(11,13,13,28)); // print14;29, -61 vikala
 assert.equal(taraGatiKhemraj('shukra',{meanVikala:3548,mandaKendraDeg:printedCenter.mandaKendra,shighraKendraDeg:printedCenter.kendra2}).speedVikala,4493);
 // p151 lunar coordinates and printed count differ from p3–6 arithmetic:
 // do not force calendar correction or modify the independently printed count.
 assert.equal(aharganaKhemraj({shaka:1532,gataMasa:0,gataTithi:4,adhikaAdjustment:0}).ahargana,744);
 assert.throws(()=>aharganaKhemraj({shaka:1532,gataMasa:0,gataTithi:4,adhikaAdjustment:0,expectedVaraIndex:3}),/weekday/);
});
const u={dateISO:'2027-01-19',ishtaGhati:13,ishtaPal:44,experimentalCalendar:true};
test('explicit provisional date adapter uses source Tara and exactly the supplied ishta without local additions',()=>{
 const r=f(u);
 assert.equal(r.provisional,true);assert.equal(r.calendar.ahargana,373);assert.equal(r.calendar.chakra,46);
 assert.equal(r.ishtaPala,824);assert.equal(r.sourceResult.ishtaPala,824);
 assert.deepEqual(r.sourceResult.planets.shukra.mean.dms,d(7,24,44,24));
 assert.deepEqual(r.sourceResult.planets.shukra.dms,d(7,18,28,41));
 assert.equal(r.sourceResult.planets.shukra.speed.speedVikala,3983);
});
test('date and local ishta must be explicit; reject silent experimental/date/coordinate fallbacks',()=>{
 for(const x of [undefined,false])assert.throws(()=>f({...u,experimentalCalendar:x}),/experimentalCalendar/);
 for(const x of ['2027-02-29','2027-02-30','2027-01-19T11:00','2027-1-19'])assert.throws(()=>f({...u,dateISO:x}),/date/i);
 for(const z of [{ishtaGhati:60},{ishtaGhati:13.5},{ishtaPal:60},{ishtaPal:-1}])assert.throws(()=>f({...u,...z}));
 assert.throws(()=>f({...u,latDeg:23.176}),/Unsupported input/);
});

test('p151 rounded daily centre-speed hypothesis is diagnostic, not a replacement of the printed p16 rule',()=>{
 const C=1296000,mod=n=>((n%C)+C)%C;
 const compare=(ahargana,chakra,ishtaPala)=>{
   const base=panchataraKhemraj({ahargana,chakra}),g=base.planets.shukra;
   // p18 printed 37 kala/day is used for ishta chalana, not substituted
   // for p16 independent day-count formula 3a/5 + 3a/181.
   const roundedDailyBorn=mod(ahargana*2220);
   const original=ishtaPanchataraKhemraj({ahargana,chakra,ishtaPala});
   const centerVikala=mod(roundedDailyBorn-g.mean.dhruvaCycleVikala+g.mean.kshepakaVikala+original.planets.shukra.mean.moveVikala);
   const chain=sphutaTaraFromMeanCenter('shukra',{madhyamaRavi:original.sunMean.deg,madhyamaKendra:centerVikala/3600});
   const finalVikala=mod(Math.round((chain.sphuta+lastShighraPositionKhemraj('shukra',chain.kendra2))*3600));
   return {bornDelta:roundedDailyBorn-g.mean.bornVikala,centerVikala,finalVikala};
 };
 const a=compare(747,8,0);
 assert.equal(a.bornDelta,248);
 assert.equal(a.centerVikala,Math.round(v(11,8,32,0)*3600)); // p151 printed 11|8|31|52, 8v lower
 assert.equal(a.finalVikala,Math.round(v(11,13,13,31)*3600)); // p151 printed14;29
 const b=compare(1521,8,0);
 assert.equal(b.bornDelta,505);
 assert.equal(b.finalVikala,Math.round(v(2,12,18,28)*3600)); // makes p43–44 much worse
 const c=compare(373,46,824);
 assert.equal(c.bornDelta,124);
 assert.equal(c.finalVikala,Math.round(v(7,18,28,59)*3600)); // only +18v, not exact external comparison
});

test('p151 literal printed shighra corrections do not reconcile with adjacent printed positions',()=>{
 // Direct scan PDF167; diagnostic only, not substituted into source math.
 const arc=(r,a,k,w)=>((r*30+a)*60+k)*60+w;
 const halfImplied=arc(11,21,22,17)-arc(11,16,57,45);
 const halfPrinted=arc(0,0,4,30);
 assert.equal(halfImplied,arc(0,4,24,32));
 assert.equal(halfImplied-halfPrinted,arc(0,4,20,2));
 const finalImplied=arc(11,22,52,17)-arc(11,13,14,29);
 const finalPrinted=arc(0,9,7,48);
 assert.equal(finalImplied,arc(0,9,37,48));
 assert.equal(finalImplied-finalPrinted,30*60);
});
