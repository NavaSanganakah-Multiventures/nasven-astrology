import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceCountTaraEventKhemraj as f} from '../src/api/khemraj.mjs';
const count={ahargana:1521,chakra:8};
test('p40 printed Mars second centre 3|1|4|57 to p50–52 event thresholds, offsets computed by hand',()=>{
 const r=f({...count,planet:'mangala',event:'vakra'});
 assert.deepEqual(r.secondCenterDms,{rashi:3,amsha:1,kala:4,vikala:57});
 assert.equal(r.eventCenterDeg,163);
 // 2 × (91°04′57″ − 163°) = approximately −143.835 days.
 // Source centre output is continuous and within one vikala of the printed centre.
 const printed=(91+4/60+57/3600-163)*2;
 assert.ok(Math.abs(r.signedDaysFromThreshold-printed)<2/3600);
 assert.equal(r.relation,'remaining');
 assert.equal(r.vakraFromCenter,false);assert.equal(r.classicalSpeedRetrograde,false);
 assert.equal(r.dailySpeedVikala,45*60+2);
 const rise=f({...count,planet:'mangala',event:'eastRise'});
 assert.equal(rise.eventCenterDeg,28);
 assert.ok(Math.abs(rise.signedDaysFromThreshold-(91+4/60+57/3600-28)*2)<2/3600);
 assert.equal(rise.relation,'elapsed');
});
test('synthetic explicit Mercury counts either side of 360/0 retain same-cycle sign, not nearest future occurrence',()=>{
 const a=f({ahargana:116,chakra:8,planet:'budha',event:'eastSet'});
 const b=f({ahargana:117,chakra:8,planet:'budha',event:'eastSet'});
 assert.ok(a.secondCenterDeg>357);assert.ok(b.secondCenterDeg<3);
 assert.equal(a.eventCenterDeg,310);assert.equal(b.eventCenterDeg,310);
 assert.ok(a.signedDaysFromThreshold>16&&a.signedDaysFromThreshold<17);assert.equal(a.relation,'elapsed');
 assert.ok(b.signedDaysFromThreshold< -102&&b.signedDaysFromThreshold> -104);assert.equal(b.relation,'remaining');
 assert.match(a.scope,/same-centre-cycle/);
});
test('named threshold or source count is required; no invented outer or civil event, count and cycle alter calculation',()=>{
 assert.throws(()=>f({...count,planet:'guru',event:'westRise'}),/Unknown source event/);
 assert.throws(()=>f({...count,planet:'rahu',event:'vakra'}),/अज्ञात ग्रह/);
 assert.throws(()=>f({...count,planet:'guru'}),/Missing required input/);
 assert.throws(()=>f({...count,planet:'guru',event:'vakra',dateISO:'2027-01-19'}),/Unsupported input/);
 assert.throws(()=>f({...count,ahargana:2.5,planet:'guru',event:'vakra'}),/ahargana/);
 const r=f({...count,planet:'guru',event:'margi'});
 assert.notEqual(r.secondCenterDeg,f({...count,chakra:9,planet:'guru',event:'margi'}).secondCenterDeg);
 assert.notEqual(r.secondCenterDeg,f({...count,ahargana:1522,planet:'guru',event:'margi'}).secondCenterDeg);
});
