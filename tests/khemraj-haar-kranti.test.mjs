import {test} from 'node:test';
import assert from 'node:assert/strict';
import {haarFromNataKhemraj,shadowDividendKhemraj,shadowFromHaarKhemraj,nataFromShadowKhemraj} from '../src/triprashna/haar-shadow-khemraj.mjs';
import {krantiKhemraj,krantiFromKhandasKhemraj,sthulaKrantiKhemraj,bhujaFromSthulaKrantiKhemraj,krantiFromDinardhaKhemraj,noonAnglesKhemraj,KRANTI_ANKA} from '../src/triprashna/kranti-khemraj.mjs';
import {dmsToDegrees as d} from '../src/core/units.mjs';
const near=(x,y,eps=1e-8)=>assert.ok(Math.abs(x-y)<eps,`${x} != ${y}`);
test('पृ.64–66: काशी में हार 8;20, भाज्य 120;14, इष्टकर्ण 14;25 और छाया',()=>{
  const akshaKarnaAngula=13+19/60;
  const h=haarFromNataKhemraj({charaPala:93,nataGhati:6+3/60,akshaKarnaAngula});
  near(h.madhyamaHaar,132+36/60);
  near(h.samakhya,21+27/60);
  near(h.haar,8+20/60);
  const v=shadowDividendKhemraj({charaPala:93,palabhaAngula:5.75});
  near(v.dividend,120+14/60);
  const s=shadowFromHaarKhemraj({dividend:v.dividend,haar:h.haar});
  near(s.karna,14+25/60);
  near(s.shadow,d(0,7,59,22),2/3600);
  const back=nataFromShadowKhemraj({shadowAngula:s.shadow,dividend:v.dividend,madhyamaHaar:h.madhyamaHaar,akshaKarnaAngula});
  near(back.nataGhati,6+3/60,1/60+1e-9);
});
test('पृ.66–67: नत 15;10 पर सुधार घटता है, उलटे सूत्र में बड़ा नत',()=>{
  const h=haarFromNataKhemraj({charaPala:93,nataGhati:15+10/60,akshaKarnaAngula:13+19/60});
  near(h.samakhya,122+43/60);
  near(h.correction,6+40/60);
  near(h.correctedSamakhya,116+3/60);
  near(h.haar,1+14/60);
  const s=shadowFromHaarKhemraj({dividend:120+14/60,haar:h.haar});
  const back=nataFromShadowKhemraj({shadowAngula:s.shadow,dividend:120+14/60,madhyamaHaar:h.madhyamaHaar,akshaKarnaAngula:13+19/60});
  near(back.nataGhati,15+10/60,2/60);
});
test('पृ.68–71: सायन 54°2′41″ से सूक्ष्म क्रान्ति 19°6′40″ और स्थूल 19°24′43″',()=>{
  const sun=d(1,24,2,41);
  assert.deepEqual(KRANTI_ANKA,[0,40,80,117,151,181,206,224,236,240]);
  near(krantiKhemraj(sun).deg,d(0,19,6,40),1/3600+1e-9);
  near(krantiFromKhandasKhemraj(sun).deg,krantiKhemraj(sun).deg);
  near(sthulaKrantiKhemraj(sun).deg,d(0,19,24,43),1/3600+1e-9);
  near(bhujaFromSthulaKrantiKhemraj(d(0,19,24,43)),sun,4/3600);
  near(krantiKhemraj(sun+180).deg,-krantiKhemraj(sun).deg);
  near(krantiKhemraj(90).deg,24);
  near(krantiKhemraj(270).deg,-24);
  near(krantiKhemraj(180).deg,0);
});
test('पृ.71–72: दिनार्ध से क्रान्ति, नतांश उन्नतांश और पराख्य',()=>{
  near(krantiFromDinardhaKhemraj({dinardhaGhati:16+33/60,palabhaAngula:5.75}).deg,d(0,18,36,44),1/3600+1e-9);
  const r=noonAnglesKhemraj({latitudeDeg:d(0,25,26,42),krantiDeg:d(0,19,6,40)});
  near(r.nataDeg,d(0,6,20,2));near(r.unnataDeg,d(0,83,39,58));
  near(r.parakhyaDeg,d(0,23,34,39),1/3600+1e-9);
});
import {karnaFromUnnataKhemraj,unnataFromKarnaKhemraj,yantraFromUnnataKhemraj,unnataFromYantraKhemraj,karnaFromYantraKhemraj,yantraFromKarnaKhemraj,digBhujaKhemraj} from '../src/triprashna/yantra-khemraj.mjs';
test('पृ.73–76: उन्नत 10;30 से कर्ण 14;29, यन्त्रजोन्नतांश तथा उलटी गणना',()=>{
  const args={unnataGhati:10.5,dinardhaGhati:16+33/60,parakhyaDeg:d(0,23,34,39)};
  const a=karnaFromUnnataKhemraj(args);
  near(a.bhuja,d(0,57,5,58),2/3600);
  near(a.karnaAngula,14+29/60);
  const b=yantraFromUnnataKhemraj(args);
  near(b.yantraDeg,d(0,55,45,48),5/3600);
  near(unnataFromKarnaKhemraj({...args,karnaAngula:a.karnaAngula}).unnataGhati,10.5,1/60);
  near(unnataFromYantraKhemraj({...args,yantraDeg:b.yantraDeg}).unnataGhati,10.5,1/60+1e-9);
  const c=karnaFromYantraKhemraj(b.yantraDeg);
  near(c.karnaAngula,d(0,14,29,38),3/3600);
  near(yantraFromKarnaKhemraj(c.karnaAngula).yantraDeg,b.yantraDeg,5/3600);
});
test('पृ.77–78: काशी दिग्भुज, 10;28 उत्तर से 11;30 दक्षिण घटाने पर 1;2 दक्षिण',()=>{
  const r=digBhujaKhemraj({krantiDeg:d(0,19,6,40),akshaKarnaAngula:13+19/60,shadowKarnaAngula:14+24/60,palabhaAngula:5.75});
  near(r.madhyamaBhuja,10+28/60,1/60+1e-9);
  near(r.magnitude,1+2/60,1/60+1e-9);
  assert.equal(r.direction,'दक्षिण');
});
test('yantra inverse and forward reject impossible book domains',()=>{
  assert.throws(()=>karnaFromUnnataKhemraj({unnataGhati:1,dinardhaGhati:100,parakhyaDeg:20}),/परास/);
  assert.throws(()=>unnataFromKarnaKhemraj({karnaAngula:20,dinardhaGhati:100,parakhyaDeg:20}),/परास/);
  assert.throws(()=>unnataFromKarnaKhemraj({karnaAngula:20,dinardhaGhati:15,parakhyaDeg:48}),/परास/);
  assert.throws(()=>unnataFromYantraKhemraj({yantraDeg:10,dinardhaGhati:100,parakhyaDeg:20}),/परास/);
  assert.throws(()=>unnataFromYantraKhemraj({yantraDeg:10,dinardhaGhati:15,parakhyaDeg:48}),/परास/);
  assert.throws(()=>digBhujaKhemraj({krantiDeg:100,akshaKarnaAngula:12,shadowKarnaAngula:20,palabhaAngula:5}),/परास/);
});
