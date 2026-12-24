import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceCrescentKhemraj,crescentOrientationKhemraj,lunarTrueKrantiKhemraj} from '../src/api/source-crescent-khemraj.mjs';
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const sourceInput={shaka:1532,gataMasa:2,gataTithi:4,adhikaAdjustment:0,expectedVaraIndex:3,measuredPalabha:5.75,signedYojana:-64};
const comparisonMoonKrantiVikala=v(0,20,41,9);
test('p175 Jyeshtha source day803, sunset Sun and Rahu exact, lunar/tithi discrepancies retained',()=>{
 const r=sourceCrescentKhemraj({sourceInput,paksha:'shukla',comparisonTithiPala:18440,comparisonMoonKrantiVikala});
 assert.equal(r.day.day.ahargana,803);assert.equal(r.elapsedPala,2012);
 assert.equal(r.sun.vikala,v(1,18,12,32));assert.equal(r.rahu.vikala,v(2,22,22,37));
 assert.equal(r.moon.vikala,v(3,20,18,27)); // print 3|19|49|02
 assert.equal(r.actualElongationVikala,v(2,2,5,55));assert.equal(r.computed.tithiPala,18629);
 assert.equal(r.tithiRemainderVikala,7);
 assert.equal(r.computed.orientation,null); // explicit true lunar kranti path remains separate
 assert.equal(r.lunarKrantiDerived.moonTrueKrantiVikala,v(0,20,35,41));
 assert.equal(r.derivedOrientation.orientation.signedValanaPratiAngula,131);
 assert.equal(r.derivedOrientation.orientation.sitaPratiAngula,248);
 assert.equal(r.derivedOrientation.orientation.raisedHorn,'north');
 assert.equal(r.comparison.moon.moonVikala,v(3,19,40,32));assert.equal(r.comparison.sunKrantiVikala,v(0,21,44,29));
 assert.equal(r.comparison.orientation.signedValanaPratiAngula,131);assert.equal(r.comparison.orientation.sitaPratiAngula,245);
 assert.equal(r.comparison.orientation.raisedHorn,'north');
});
test('p176 separate explicit true lunar kranti and Krishna orientation branch',()=>{
 const r=crescentOrientationKhemraj({sunVikala:v(1,18,12,32),ayanamshaVikala:v(0,18,8),moonKrantiVikala:comparisonMoonKrantiVikala,palabhaPratiAngula:345,paksha:'krishna',tithiPala:18440});
 assert.equal(r.moon.observation,'sunrise');assert.equal(r.moon.moonVikala,v(11,16,44,32));
 assert.throws(()=>sourceCrescentKhemraj({sourceInput,paksha:'shukla',comparisonTithiPala:18440}),/both tithi/);
 assert.throws(()=>sourceCrescentKhemraj({sourceInput,paksha:'krishna'}),/outside crescent/);
});
test('whole pratiangula decimal input removes floating representation noise only',()=>{
 const source={...sourceInput,measuredPalabha:4.1};
 const r=sourceCrescentKhemraj({sourceInput:source,paksha:'shukla',comparisonTithiPala:18440,comparisonMoonKrantiVikala});
 assert.deepEqual(r.comparison,crescentOrientationKhemraj({sunVikala:r.sun.vikala,ayanamshaVikala:Math.round(r.day.ayanamsha.degrees*3600),moonKrantiVikala:comparisonMoonKrantiVikala,palabhaPratiAngula:246,paksha:'shukla',tithiPala:18440}));
 assert.throws(()=>sourceCrescentKhemraj({sourceInput:{...source,measuredPalabha:4.101},paksha:'shukla',comparisonTithiPala:18440,comparisonMoonKrantiVikala}),/whole pratiangula/);
});

test('p175 printed Moon and Rahu independent derived lunar kranti is 13 vikala below p177',()=>{
 const r=lunarTrueKrantiKhemraj({moonVikala:v(3,19,49,2),rahuVikala:v(2,22,22,37),ayanamshaVikala:v(0,18,8)});
 assert.equal(r.moonBareKrantiVikala,v(0,18,36,44));
 assert.equal(r.shara.signedSharaPratiAngula,2484);
 assert.equal(r.moonTrueKrantiVikala,v(0,20,40,56));
 assert.equal(r.moonTrueKrantiVikala-comparisonMoonKrantiVikala,-13);
 const south=lunarTrueKrantiKhemraj({moonVikala:v(9,19,49,2),rahuVikala:v(2,22,22,37),ayanamshaVikala:v(0,18,8)});
 assert.equal(south.moonTrueKrantiVikala,-r.moonTrueKrantiVikala);
 assert.throws(()=>lunarTrueKrantiKhemraj({moonVikala:1,rahuVikala:2,ayanamshaVikala:1296000}),/ayanamsha/);
});
test('explicit lunar declination remains independent and non-whole measured pala never rounded for derivation',()=>{
 const r=sourceCrescentKhemraj({sourceInput,paksha:'shukla',moonKrantiVikala:comparisonMoonKrantiVikala});
 assert.equal(r.computed.moonKrantiVikala,comparisonMoonKrantiVikala);
 assert.notEqual(r.computed.moonKrantiVikala,r.lunarKrantiDerived.moonTrueKrantiVikala);
 const fractional=sourceCrescentKhemraj({sourceInput:{...sourceInput,measuredPalabha:4.101},paksha:'shukla'});
 assert.equal(fractional.derivedOrientation,null);
 assert.equal(fractional.derivedOrientationUnavailableReason,'measuredPalabha is not whole pratiangula');
});
