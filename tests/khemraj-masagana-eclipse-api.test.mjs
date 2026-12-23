import test from 'node:test';
import assert from 'node:assert/strict';
import {masaganaEclipseKhemraj,masaganaSolarNataKhemraj} from '../src/api/masagana-eclipse-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const p=(d,g,m)=>d*3600+g*60+m;
const lunar={shaka:1534,elapsedMonths:7,phase:'purnima',sunKshepakaExample:true,signedCharaVikala:84,signedYojana:64};
const solar={shaka:1534,elapsedMonths:1,phase:'amavasya',sunKshepakaExample:true,signedCharaVikala:-108,signedYojana:64,solarNataVikala:-v(0,11,34,21)};
test('pp109–124 source Kartika purnima full month-count composition',()=>{
 const r=masaganaEclipseKhemraj(lunar);
 assert.equal(r.month.cycle,8);assert.equal(r.time.vara,p(5,32,44));
 assert.deepEqual(r.truePosition,{correctionVikala:-5763,sun:v(6,28,34,52),vyangya:v(5,23,44,48)});
 assert.deepEqual(r.bimba,{nextMandaPart:12,sunPratiAngula:668,moonPratiAngula:610,bhuPratiAngula:1511});
 assert.equal(r.magnitude.grasaPratiAngula,478);assert.equal(r.moon.moonSpeedVikala,754*60);
 assert.equal(r.swami.swami,'ब्रह्मा');
});
test('pp124–126 source Vaishakha amavasya inferred fortnight, explicit nata',()=>{
 const r=masaganaEclipseKhemraj(solar);
 assert.equal(r.month.masagana,51);assert.equal(r.phaseMean.vara,p(3,55,2));assert.equal(r.time.vara,p(4,26,40));
 assert.ok(Math.abs(r.truePosition.sun-v(1,21,26,34))<=1);assert.ok(Math.abs(r.truePosition.vyangya-v(0,7,59,36))<=1);
 assert.equal(r.magnitude.grasaPratiAngula,84);assert.equal(r.bimba.sunPratiAngula,629);assert.equal(r.bimba.moonPratiAngula,646);
 assert.equal(r.moon.moonSpeedVikala,798*60);assert.equal(r.swami,null);
});
test('rejects unsupported civil date, phase or missing independent source data',()=>{
 assert.throws(()=>masaganaEclipseKhemraj({...lunar,date:'2020-01-01'}),/Unsupported input/);
 assert.throws(()=>masaganaEclipseKhemraj({...lunar,phase:'dashami'}),/phase/);
 assert.throws(()=>masaganaEclipseKhemraj({...solar,solarNataVikala:undefined}),/solarNataVikala/);
 assert.throws(()=>masaganaEclipseKhemraj({...lunar,solarNataVikala:0}),/solarNataVikala/);
 assert.throws(()=>masaganaEclipseKhemraj({...lunar,sunKshepakaExample:undefined}),/sunKshepakaExample/);
 const table=masaganaEclipseKhemraj({...lunar,sunKshepakaExample:false});
 assert.equal(table.mean.offsets.sun-masaganaEclipseKhemraj(lunar).mean.offsets.sun,7);
});
test('p124 printed nakshatra wording, timings actually match yoga; p126 both limbs exact',()=>{
 const l=masaganaEclipseKhemraj(lunar);
 assert.equal(l.nakshatra.name,'कृत्तिका');assert.equal(l.nakshatra.bhukta.totalPala,p(0,9,8));
 assert.equal(l.nakshatra.bhogya.totalPala,p(0,54,31));
 // p124 labels these as Krittika times, but source arithmetic gives yoga times.
 assert.equal(l.yoga.bhukta.totalPala,p(0,46,28));assert.equal(l.yoga.bhogya.totalPala,p(0,12,33));
 const s=masaganaEclipseKhemraj(solar);
 assert.equal(s.nakshatra.name,'रोहिणी');assert.equal(s.nakshatra.bhukta.totalPala,p(0,51,37));assert.equal(s.nakshatra.bhogya.totalPala,p(0,8,31));
 assert.equal(s.yoga.name,'धृति');assert.equal(s.yoga.bhukta.totalPala,p(0,40,7));assert.equal(s.yoga.bhogya.totalPala,p(0,15,52));
});
test('p126 compute nata from stated local half-day and latitude, no supplied nata',()=>{
 const {solarNataVikala,...seed}=solar;
 const r=masaganaEclipseKhemraj({...seed,solarNataLocation:{dayHalfPala:p(0,16,48),latitudeVikala:v(0,25,26,42)}});
 assert.equal(r.solarNata.noonOffsetPala,p(0,9,52));assert.equal(r.solarNata.correctionVikala,v(2,14));
 assert.equal(r.solarNata.correctedSunVikala,v(4,5,26,34));
 assert.equal(Math.round(r.solarNata.kranti.deg*3600),v(0,13,52,22)); // printed 21
 assert.equal(r.solarNata.nataVikala,-v(0,11,34,20)); // printed 21
 assert.equal(r.magnitude.grasaPratiAngula,84);
 assert.throws(()=>masaganaEclipseKhemraj({...solar,solarNataLocation:{dayHalfPala:1008,latitudeVikala:91602}}),/exactly one/);
 assert.throws(()=>masaganaEclipseKhemraj({...seed,solarNataLocation:{dayHalfPala:100,latitudeVikala:91602}}),/amantaPala/);
 assert.throws(()=>masaganaEclipseKhemraj({...seed,solarNataLocation:{dayHalfPala:1008,latitudeVikala:91602,nataVikala:0}}),/solarNataLocation/);
});
test('p122 east before noon subtracts, west after noon adds source correction',()=>{
 const args={shaka:1534,sunVikala:v(1,21,26,34),dayHalfPala:1008,latitudeVikala:v(0,25,26,42)};
 assert.equal(masaganaSolarNataKhemraj({...args,amantaPala:1007}).correctionVikala,-450);
 assert.equal(masaganaSolarNataKhemraj({...args,amantaPala:1009}).correctionVikala,450);
 assert.equal(masaganaSolarNataKhemraj({...args,amantaPala:1008}).correctionVikala,0);
});

test('derived location validation and independent synthetic month seed with nonzero vara',()=>{
 const {solarNataVikala,...seed}=solar;
 const location={dayHalfPala:1008,latitudeVikala:91602};
 assert.throws(()=>masaganaEclipseKhemraj({...lunar,solarNataLocation:location}),/solarNataLocation applies only/);
 for(const dayHalfPala of [0,1800,1008.5])assert.throws(()=>masaganaEclipseKhemraj({...seed,solarNataLocation:{...location,dayHalfPala}}),/dayHalfPala/);
 for(const latitudeVikala of [324000,-324000,91602.5])assert.throws(()=>masaganaEclipseKhemraj({...seed,solarNataLocation:{...location,latitudeVikala}}),/latitudeVikala/);
 // Synthetic source month, not a second independently printed eclipse. Vara
 // 5330 includes one entire 3600-pala day. Noon offset 1730-1008 =722.
 const r=masaganaEclipseKhemraj({...seed,elapsedMonths:4,solarNataLocation:location});
 assert.equal(r.time.vara,5330);assert.equal(r.solarNata.noonOffsetPala,722);
 assert.equal(r.solarNata.correctionVikala,722*450);
 assert.equal(masaganaEclipseKhemraj(lunar).solarNata,null);
 assert.equal(masaganaEclipseKhemraj(solar).solarNata,null);
});
