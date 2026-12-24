import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceNightlyStarKhemraj as f} from '../src/api/source-nightly-star-khemraj.mjs';
const sourceInput={shaka:1534,gataMasa:1,gataTithi:14,adhikaAdjustment:0,expectedVaraIndex:0,measuredPalabha:5.75,signedYojana:-64};
test('pp172–174 source day to rule-derived star night candidates, out-of-night is not a daytime prediction',()=>{
 const r=f({sourceInput,name:'ashvini'});
 assert.equal(r.day.day.ahargana,1521);
 assert.equal(r.sunVikala,108000+6*3600+14*60+23);
 assert.equal(r.elapsedDayPala,1986);assert.equal(r.nightLengthPala,1614);
 assert.equal(r.events.rise.nightElapsedPala,1341);
 assert.equal(r.events.meridian.elapsedCandidate.elapsedPala,2326);
 assert.equal(r.events.meridian.nightElapsedPala,null);
 assert.equal(r.events.set.nightElapsedPala,null);
 const j=f({sourceInput,name:'jyeshtha'});
 assert.equal(j.events.rise.nightElapsedPala,173);
 assert.equal(j.events.meridian.nightElapsedPala,950);
 assert.equal(j.events.set.nightElapsedPala,null);
 const h=f({sourceInput,name:'rohini'});
 assert.equal(h.events.set.nightElapsedPala,118);
});
test('explicit source parameters and whole pratyangula; no civil or unlisted star',()=>{
 assert.throws(()=>f({sourceInput,name:'unknown'}),/unknown source star/);
 assert.throws(()=>f({sourceInput:{...sourceInput,measuredPalabha:5.751},name:'ashvini'}),/pratyangula/);
 assert.throws(()=>f({sourceInput,name:'ashvini',date:'2026-12-24'}),/Unsupported input/);
});
