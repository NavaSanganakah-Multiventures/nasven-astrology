import test from 'node:test';import assert from 'node:assert/strict';
import {sourcePanchangaLunarEclipseKhemraj} from '../src/api/source-panchanga-lunar-eclipse-khemraj.mjs';
const p=(i,g=0,m=0)=>i*3600+g*60+m;
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const input={masagana:57,chakra:8,signedDeshantaraPala:48,tithi:15};
test('pp197–207 full source example; exact intermediate varadi, pinda, tithi, nakshatra, yoga, grahas and measures',()=>{
 const r=sourcePanchangaLunarEclipseKhemraj({...input,measureDirections:{grasa:'add',bimba:'add'}});
 assert.equal(r.varadi.beforeDeshantara.totalPala,p(4,34,18));assert.equal(r.varadi.afterDeshantara.totalPala,p(4,35,6));
 assert.equal(r.nakshatraDhruva.totalPala,p(14,39,16));assert.equal(r.pindaDhruva.totalPala,p(17,18,42));
 assert.equal(r.solar.mean.totalPala,p(15,44,16));assert.equal(r.solar.correctionPala,-p(0,8,16));assert.equal(r.solar.corrected.totalPala,p(15,36));
 assert.equal(r.pinda.pinda.totalPala,p(4,18,42));assert.equal(r.pinda.correctionPala,p(0,19,56));
 assert.equal(r.sphutaTithi.corrected.totalPala,p(5,31,46));
 assert.equal(r.sphutaNakshatra.ordinal,2);assert.equal(r.sphutaNakshatra.remainingPala,p(0,25,46));
 assert.equal(r.yoga.yogaOrdinal,18);assert.equal(r.yoga.remainingPala,p(0,49,46));
 assert.equal(r.rahu.rahuVikala,v(1,5,2));assert.equal(r.sourceParvanta.sunVikala,v(6,28));assert.equal(r.sourceParvanta.bhujaVikala,v(0,7,2));assert.equal(r.sourceParvanta.eclipsePossible,true);
 assert.equal(r.pindaDifferencePala,180);
 assert.equal(r.measures.grasa.grasaPratiAngula,8*60+34);assert.equal(r.measures.bimba.moonPratiAngula,11*60+10);assert.equal(r.measures.bimba.bhuPratiAngula,28*60+48);
 assert.equal(r.nextMonth.varadi.totalPala,p(6,6,56));assert.equal(r.nextMonth.pinda.totalPala,p(19,18,42));
 assert.equal(r.nextMonth.nakshatra.totalPala,p(16,50,16));assert.equal(r.nextMonth.rahuVikala,v(1,3,28));
});
test('source direction remains explicit and source threshold prevents fabricated measures',()=>{
 const r=sourcePanchangaLunarEclipseKhemraj(input);
 assert.equal(r.measures,null);assert.match(r.unavailableReason,/explicit selection/);
 const alt=sourcePanchangaLunarEclipseKhemraj({...input,measureDirections:{grasa:'subtract',bimba:'subtract'}});
 // p205–206 opposite explicit direction diagnostic only, not a printed result.
 assert.equal(alt.pindaDifferencePala,180);
 assert.equal(alt.measures.grasa.grasaPratiAngula,6*60+19);
 assert.equal(alt.measures.bimba.moonPratiAngula,10*60+10);
 assert.equal(alt.measures.bimba.bhuPratiAngula,25*60+12);
 const none=sourcePanchangaLunarEclipseKhemraj({...input,masagana:58,measureDirections:{grasa:'add',bimba:'add'}});
 assert.equal(none.sourceParvanta.eclipsePossible,false);assert.equal(none.measures,null);
 assert.throws(()=>sourcePanchangaLunarEclipseKhemraj({...input,tithi:30}),/tithi/);
 assert.throws(()=>sourcePanchangaLunarEclipseKhemraj({...input,measureDirections:{grasa:'add'}}),/Missing required/);
 assert.throws(()=>sourcePanchangaLunarEclipseKhemraj({...input,date:'2020-01-01'}),/Unsupported input/);
});
