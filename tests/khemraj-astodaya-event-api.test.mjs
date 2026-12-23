import test from 'node:test';
import assert from 'node:assert/strict';
import {astodayaEventRefinementKhemraj} from '../src/api/astodaya-event-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const venus={planet:'shukra',event:'set',direction:'east',afterSunset:false,planetVikala:v(11,13,14,29),
 sunVikala:v(11,23,32,26),ayanamshaVikala:v(0,18,10),palabhaPratiAngula:345,nataVikala:-v(0,49,23,24),
 sharaPratiAngula:-(30*60+12),baseKalamshaVikala:v(0,9),planetSpeedVikala:74*60+54,sunSpeedVikala:59*60};
test('pp151–155 Venus: drikkarma, source rising duration, kalamsha and elapsed event interval',()=>{
 const r=astodayaEventRefinementKhemraj(venus);
 assert.equal(r.drikkarma.correctedPlanetVikala,v(11,14,58,20));
 assert.equal(r.eventUdayaPala,221);
 assert.equal(r.ishtaPala,63);
 assert.equal(r.kalamsha.desiredVikala,v(0,6,18));
 assert.equal(r.thresholdVikala,v(0,6,46));
 assert.equal(r.kalamsha.state,'past');
 assert.equal(r.interval.intervalPala,8603); // printed 8614 pala
});
test('reject missing, inappropriate or unsupported event inputs',()=>{
 const {nataVikala,...noNata}=venus;
 assert.throws(()=>astodayaEventRefinementKhemraj(noNata),/Missing required input: nataVikala/);
 assert.throws(()=>astodayaEventRefinementKhemraj({...venus,afterSunset:'false'}),/boolean/);
 assert.throws(()=>astodayaEventRefinementKhemraj({...venus,planetVikala:v(9,1)}),/same-sign/);
 assert.throws(()=>astodayaEventRefinementKhemraj({...venus,date:'2000-01-01'}),/Unsupported input/);
});

test('unverified western Moon/Venus and sign-crossing threshold rejected; western fixed threshold uses opposite-sign rise',()=>{
 assert.throws(()=>astodayaEventRefinementKhemraj({...venus,direction:'west'}),/eastern same-sign/);
 const crossed={...venus,planetVikala:v(11,11,40)};
 assert.throws(()=>astodayaEventRefinementKhemraj(crossed),/eastern same-sign/);
 const west=astodayaEventRefinementKhemraj({...venus,planet:'budha',direction:'west'});
 assert.equal(west.eventUdayaPala,335);
 assert.equal(west.sunUdayaPala,335);
 assert.equal(west.threshold,null);
});
