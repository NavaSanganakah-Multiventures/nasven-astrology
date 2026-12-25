// Source comparison experiment, not a verified production yuti solver.
// The independently recomputed centres and karna do NOT reproduce p183.
import test from 'node:test';import assert from 'node:assert/strict';
import {sourceCountGrahaYutiKhemraj} from '../src/api/source-grahayuti-khemraj.mjs';
import {ishtaPanchataraKhemraj} from '../src/api/ishta-panchatara-khemraj.mjs';
import {taraKrantiKhemraj} from '../src/api/tara-kranti-khemraj.mjs';
import {grahaYutiSeparationKhemraj} from '../src/grahayuti/khemraj.mjs';
const C=1296000,DAY=3600,asVikala=d=>((Math.round(d*3600)%C)+C)%C;
test('p183 diagnostic: independently recomputed yuti-time shara disagrees with printed overlap decision',()=>{
 const source=sourceCountGrahaYutiKhemraj({ahargana:778,chakra:8,firstPlanet:'mangala',secondPlanet:'shani',
  sharaAtYuti:{firstSharaPratiAngula:-971,secondSharaPratiAngula:-847},
  comparisonKarna:{firstKarnaVikala:31920,secondKarnaVikala:40380}});
 const interval=source.computed.timing.signedIntervalPala;assert.equal(interval,-19583);
 const dayOffset=Math.floor(interval/DAY),movedAhargana=778+dayOffset,ishtaPala=interval-dayOffset*DAY;
 assert.equal(movedAhargana,772);assert.equal(ishtaPala,2017);
 // No cycle rollover in the printed example.
 const renewed=ishtaPanchataraKhemraj({ahargana:movedAhargana,chakra:8,ishtaPala});
 const stage=(planet,comparisonKarnaVikala)=>{
  const g=renewed.planets[planet];return taraKrantiKhemraj({planet,shaka:1532,mandaVikala:asVikala(g.chain.mandaSanskrta),
   spashtaVikala:asVikala(g.deg),secondCenterVikala:asVikala(g.chain.kendra2),comparisonKarnaVikala});
 };
 const first=stage('mangala',31920),second=stage('shani',40380);
 const separation=(a,b)=>grahaYutiSeparationKhemraj({firstSharaPratiAngula:a,secondSharaPratiAngula:b,
  firstBimbaPratiAngula:source.comparison.first.bimba.bimbaPratiAngula,secondBimbaPratiAngula:source.comparison.second.bimba.bimbaPratiAngula});
 assert.equal(first.computed.signedSharaPratiAngula,-941);assert.equal(second.computed.signedSharaPratiAngula,-841);
 assert.equal(first.computed.karnaVikala,32883);assert.equal(second.computed.karnaVikala,40663);
 const derived=separation(first.computed.signedSharaPratiAngula,second.computed.signedSharaPratiAngula);
 assert.equal(derived.separationPratiAngula,100);assert.equal(derived.disksOverlap,true);
 assert.equal(source.comparison.separation.separationPratiAngula,124);assert.equal(source.comparison.separation.disksOverlap,false);
 // Hypothesis only: reuse initial printed karna with renewed manda position.
 // Closer to print, not independently proven by p183.
 assert.equal(first.comparison.signedSharaPratiAngula,-969);assert.equal(second.comparison.signedSharaPratiAngula,-847);
 assert.equal(separation(first.comparison.signedSharaPratiAngula,second.comparison.signedSharaPratiAngula).disksOverlap,false);
});
