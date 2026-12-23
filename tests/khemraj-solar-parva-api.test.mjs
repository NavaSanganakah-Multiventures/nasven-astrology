import {test} from 'node:test';
import assert from 'node:assert/strict';
import {solarParvaKhemraj} from '../src/api/solar-parva-khemraj.mjs';
const v=(r,d,m,s)=>r*108000+d*3600+m*60+s;
// pp98–104 printed amanta and selected p101 nearest shara.
const input={amantaPala:13*60+4,sunVikala:v(8,5,26,25),nodeVikala:v(2,11,41,18),
  lagnaVikala:v(11,2,46,17),latitudeVikala:v(0,25,26,42),ayanamshaVikala:v(0,18,8,0),
  sunSpeedVikala:61*60+15,moonSpeedVikala:726*60+30,sharaRounding:'nearest'};
test('pp98–102 integrated tribhona, natanasha, lambana, shara and magnitude',()=>{
  const r=solarParvaKhemraj(input);
  assert.equal(r.tribhona,v(8,2,46,17));
  assert.equal(r.nata.nataVikala,-v(1,19,4,52));
  assert.equal(r.lambana.haarVikala,v(0,18,27,52));
  assert.equal(r.lambana.signedLambanaPala,-11);
  assert.deepEqual(r.corrected,{midPala:773,correctedVyangyaVikala:v(5,23,42,44),correctedTribhonaVikala:v(8,1,40,17)});
  assert.equal(r.correctedNata.nataVikala,-v(1,19,1,17));
  assert.equal(r.nati.signedNatiPratiAngula,-736);
  assert.equal(r.shara.truncatedPratiAngula,592); // p100
  assert.equal(r.shara.signedPratiAngula,593); // p101
  assert.deepEqual(r.magnitude,{sunPratiAngula:668,moonPratiAngula:589,correctedSharaPratiAngula:-143,
    khandaPratiAngula:628,grasaPratiAngula:485,remainingSunPratiAngula:183,sthitiPala:164,reportable:true});
});
test('pp103–104 independently recomputed contact lambanas preserve source discrepancies',()=>{
  const r=solarParvaKhemraj(input);
  assert.equal(r.contactStages.sparsha.tribhonaVikala,v(7,16,22,17));
  assert.equal(r.contactStages.sparsha.sunVikala,v(8,5,23,38));
  assert.equal(r.contactStages.moksha.tribhonaVikala,v(8,19,10,17));
  assert.equal(r.contactStages.moksha.sunVikala,v(8,5,29,12));
  // p103 -79 pala, actual full-precision source helper -77; p105 uses 9;03.
  assert.equal(r.contactStages.sparsha.lambana.signedLambanaPala,-77);
  assert.equal(r.contactStages.moksha.lambana.signedLambanaPala,56);
  assert.deepEqual(r.contacts,{sparshaPala:9*60+3,mokshaPala:16*60+44,durationPala:461});
});
test('explicit rounding, non-reportable eclipse and unsupported input',()=>{
  const t=solarParvaKhemraj({...input,sharaRounding:'truncated'});
  assert.equal(t.magnitude.grasaPratiAngula,484);
  const far=solarParvaKhemraj({...input,nodeVikala:v(2,0,0,0)});
  assert.equal(far.magnitude.reportable,false);
  assert.equal(far.contacts,null);
  assert.throws(()=>solarParvaKhemraj({...input,sharaRounding:undefined}),/sharaRounding/);
  assert.throws(()=>solarParvaKhemraj({...input,date:'2000-01-01'}),/Unsupported input/);
});

test('nearest sub-pratyangula shara preserves the unrounded hemisphere',()=>{
  const f={...input,lagnaVikala:input.sunVikala+3*108000};
  const south=solarParvaKhemraj({...f,nodeVikala:f.sunVikala+30});
  const north=solarParvaKhemraj({...f,nodeVikala:f.sunVikala-30});
  assert.equal(south.lambana.signedLambanaPala,0);
  assert.equal(south.shara.truncatedPratiAngula,0);
  assert.equal(south.shara.signedPratiAngula,-1);
  assert.equal(south.shara.direction,'दक्षिण');
  assert.equal(north.shara.signedPratiAngula,1);
  assert.equal(north.shara.direction,'उत्तर');
  const truncated=solarParvaKhemraj({...f,nodeVikala:f.sunVikala+30,sharaRounding:'truncated'});
  assert.equal(truncated.shara.signedPratiAngula,0);
  assert.equal(truncated.shara.direction,'शून्य');
});
