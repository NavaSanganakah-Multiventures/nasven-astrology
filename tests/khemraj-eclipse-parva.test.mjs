import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dmsToDegrees as d} from '../src/core/units.mjs';
import {chalanaKhemraj,parvantaPalaKhemraj,eclipseSharaKhemraj,eclipseBimbaKhemraj,eclipseContactsKhemraj,ishtaGrasaKhemraj} from '../src/chandragrahana/parva-khemraj.mjs';
test('पृ.83–84: गति से दिन/पल चालन, पर्वान्त 40 घटी 48 पल',()=>{
  assert.equal(chalanaKhemraj({grahaDeg:5,signedSpeedVikala:3600,signedPala:1800}).deg,5.5);
  assert.equal(chalanaKhemraj({grahaDeg:5,signedSpeedVikala:3600,signedDays:-1}).deg,4);
  assert.deepEqual(parvantaPalaKhemraj({basePala:38*60+11,elapsedTithis:14,bhogyaPala:2*60+37}),{totalPala:40*60+48,ghati:40,pala:48});
  assert.equal(parvantaPalaKhemraj({basePala:300,elapsedTithis:15,bhuktaPala:37}).totalPala,263);
});
test('पृ.85–86: शर 2;50 उत्तर, तीन बिम्ब 11;7,11;7,28;10',()=>{
  const s=eclipseSharaKhemraj({sunDeg:d(8,0,12,6),nodeDeg:d(7,28,23,18)});
  assert.ok(Math.abs(s.bhuja-d(0,1,48,48))<1e-8);
  assert.equal(s.sharaPratiAngula,170);
  assert.equal(s.direction,'उत्तर');assert.equal(s.possible,true);
  assert.deepEqual(eclipseBimbaKhemraj({sunSpeedVikala:61*60+11,moonSpeedVikala:823*60+50}),{suryaPratiAngula:667,chandraPratiAngula:667,bhuPratiAngula:1690});
});
test('पृ.87–90: पर्वान्त से सभी छपे चन्द्रग्रहण संपर्क काल',()=>{
  const r=eclipseContactsKhemraj({bhuPratiAngula:1690,chandraPratiAngula:667,sharaPratiAngula:170,vyangya:d(0,1,48,48),midPala:40*60+48});
  assert.equal(r.khanda,19*60+38);assert.equal(r.grasa,16*60+48);assert.equal(r.khagrasa,5*60+41);
  assert.equal(r.sthiti.totalPala,4*60+36);assert.equal(r.marda.totalPala,1*60+54);
  assert.equal(r.correctionPala,3);assert.equal(r.sparsha.totalPala,36*60+9);assert.equal(r.moksha.totalPala,45*60+21);
  assert.equal(r.sammilana.totalPala,38*60+51);assert.equal(r.unmilana.totalPala,42*60+39);
  assert.equal(r.parvaDuration.totalPala,9*60+12);assert.equal(r.totalityDuration.totalPala,3*60+48);
  assert.equal(ishtaGrasaKhemraj({grasaPratiAngula:r.grasa,elapsedOrRemainingPala:2*60,sthitiPala:r.mid.totalPala-r.sparsha.totalPala}),8*60+28);
});
test('दिशा और ग्रहण अभाव',()=>{
  assert.equal(eclipseSharaKhemraj({sunDeg:358,nodeDeg:0}).direction,'दक्षिण');
  assert.equal(eclipseSharaKhemraj({sunDeg:30,nodeDeg:0}).possible,false);
  assert.equal(eclipseContactsKhemraj({bhuPratiAngula:1690,chandraPratiAngula:667,sharaPratiAngula:1200,vyangya:10,midPala:200}).exists,false);
});
test('explicit parameter checks and previous-sunrise parvanta',()=>{
 assert.throws(()=>eclipseSharaKhemraj({sunDeg:'8',nodeDeg:0}),/sunDeg/);
 assert.throws(()=>eclipseContactsKhemraj({bhuPratiAngula:1690,chandraPratiAngula:667,sharaPratiAngula:170,vyangya:NaN,midPala:2400}),/vyangya/);
 assert.equal(parvantaPalaKhemraj({basePala:10,elapsedTithis:15,bhuktaPala:20}).totalPala,-10);
});
