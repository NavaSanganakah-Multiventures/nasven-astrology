import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dmsToDegrees as d} from '../src/core/units.mjs';
import {digamshaKhemraj,nalikaBhujaKotiKhemraj} from '../src/triprashna/direction-khemraj.mjs';
const near=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,`${a} != ${b}`);
test('पृ.78–79: दिनमान 33;6, यन्त्रजोन्नतांश 55°45′48″, दिगंश',()=>{
  const r=digamshaKhemraj({dinamanaGhati:33+6/60,yantraDeg:d(0,55,45,48)});
  near(r.dayTerm,d(0,34,6,0));
  near(r.yantraKranti,d(0,19,52,13),2/3600);
  near(r.kotiKranti,d(0,13,24,44),1/3600+1e-9);
  near(r.apama,d(0,8,29,15),2/3600);
  // छपे अन्तिम भुज में सूक्ष्म अंक अन्तर; सीधे सूत्र से निकला 21°13′10″।
  near(r.magnitude,d(0,21,13,10),2/3600);
  assert.equal(r.direction,'उत्तर');
});
test('दिगंश: छोटे दिन में दक्षिण; कोटि शून्य तथा अतिविशाल अपम पर त्रुटि',()=>{
  const r=digamshaKhemraj({dinamanaGhati:30,yantraDeg:15});
  assert.equal(r.direction,'दक्षिण');
  assert.throws(()=>digamshaKhemraj({dinamanaGhati:30,yantraDeg:90}),/यन्त्रजोन्नतांश/);
  // Near 90° is still in domain but the whole-vikala koti rounds to zero.
  assert.throws(()=>digamshaKhemraj({dinamanaGhati:30,yantraDeg:90-1e-8}),/कोटि की क्रान्ति शून्य/);
  assert.throws(()=>digamshaKhemraj({dinamanaGhati:60,yantraDeg:80}),/स्थूल क्रान्ति 24 अंश से अधिक नहीं/);
});
test('पृ.81–82: मंगल के पहले से दृक्-संस्कृत input से भुज, छाया और कोटि',()=>{
  const r=nalikaBhujaKotiKhemraj({signedKrantiDeg:-d(0,3,1,33),karnaAngula:30+26/60,akshaKarnaAngula:13+19/60,palabhaAngula:5+45/60});
  near(r.madhyamaBhuja,-(1+45/60));
  near(r.bhujaAngula,7.5);
  near(r.shadowAngula,27+58/60);
  near(r.kotiAngula,26+56/60);
  assert.equal(r.direction,'दक्षिण');
});
test('अमान्य इनपुट: कर्ण छोटा या भुज छाया से अधिक',()=>{
  assert.throws(()=>nalikaBhujaKotiKhemraj({signedKrantiDeg:0,karnaAngula:10,akshaKarnaAngula:12,palabhaAngula:0}),/कम नहीं/);
  assert.throws(()=>nalikaBhujaKotiKhemraj({signedKrantiDeg:0,karnaAngula:12,akshaKarnaAngula:12,palabhaAngula:10}),/असंगत/);
});
test('invalid finite inputs rejected at shared assertNonNegative boundary',()=>{
 assert.throws(()=>digamshaKhemraj({dinamanaGhati:NaN,yantraDeg:30}),/dinamanaGhati/);
 assert.throws(()=>digamshaKhemraj({dinamanaGhati:30,yantraDeg:Infinity}),/yantraDeg/);
 assert.throws(()=>nalikaBhujaKotiKhemraj({signedKrantiDeg:1,karnaAngula:Infinity,akshaKarnaAngula:12,palabhaAngula:0}),/karnaAngula/);

});
