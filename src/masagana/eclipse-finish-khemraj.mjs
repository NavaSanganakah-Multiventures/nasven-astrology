// Khemraj 1925 printed pp.118–126, chapter 7. Whole vikala, pala, pratiangula.
import {assertInteger} from '../core/validate.mjs';
const CIRCLE=1296000,SIGN=108000;
const mod=(n,m)=>((n%m)+m)%m,whole=Math.floor;
const v=(r,d,k=0,w=0)=>r*SIGN+d*3600+k*60+w;
function fold(angle){const a=mod(angle,CIRCLE/2);return Math.min(a,CIRCLE/2-a);}
function signedWhole(n){return Math.sign(n)*whole(Math.abs(n))||0;}
/** p118: 4 x manda plus its 24th part, numerically as kala, then apply sign. */
export function eclipseMonthTrueKhemraj({sunVikala,vyangyaVikala,sunMandaPhalaVikala}={}){
  for(const [k,n] of Object.entries({sunVikala,vyangyaVikala,sunMandaPhalaVikala}))assertInteger(k,n);
  const correctionVikala=signedWhole(sunMandaPhalaVikala*4*25/(24*60));
  return {correctionVikala,sun:mod(sunVikala+correctionVikala,CIRCLE),vyangya:mod(vyangyaVikala+correctionVikala,CIRCLE)};
}
/** pp119–120: next manda interpolation coefficient (not cumulative manda phala). */
export function eclipseMonthBimbaKhemraj({haarVikala,sunCenterVikala}={}){
  assertInteger('haarVikala',haarVikala,{min:v(0,5)});
  assertInteger('sunCenterVikala',sunCenterVikala);
  const idx=whole(fold(sunCenterVikala)/v(0,13)),next=[17,16,14,12,9,5,2][idx];
  const k=mod(sunCenterVikala,CIRCLE);
  // Karkadi through Dhanu (3 to 9 signs) adds to Sun, subtracts from shadow.
  const sign=k>=3*SIGN&&k<9*SIGN?1:-1;
  const sun=10*60+50+sign*whole(next*60/40);
  const moon=whole((haarVikala+v(0,1,40))/(3*60));
  const residual=haarVikala-v(0,5);
  const shadow=whole((residual+residual/15)/60)-sign*whole(next*60/50);
  return {nextMandaPart:next,sunPratiAngula:sun,moonPratiAngula:moon,bhuPratiAngula:shadow};
}
/** pp120–121: book's coarse eclipse-screening angle, not modern visibility. */
export function eclipseMonthPossibilityKhemraj(vyangyaVikala){
  assertInteger('vyangyaVikala',vyangyaVikala);
  const k=mod(vyangyaVikala,CIRCLE),bhuja=fold(k),south=k>=CIRCLE/2;
  return {bhujaVikala:bhuja,south,lunarPossible:bhuja<v(0,15),
    solarPossible:bhuja<(south?v(0,8):v(0,15))};
}
/** p121: lunar grasa from haar and vyangya bhuj. `possible` denotes positive
 * pre-quantization overlap, even if the whole-pratiangula output is zero. */
export function eclipseMonthLunarGrasaKhemraj({haarVikala,vyangyaVikala}={}){
  assertInteger('haarVikala',haarVikala,{min:v(0,3,20)});assertInteger('vyangyaVikala',vyangyaVikala);
  const diff=whole((haarVikala-v(0,3,20))*4/9)-fold(vyangyaVikala);
  return {grasaPratiAngula:Math.max(0,whole(diff*11/(7*60))),possible:diff>0};
}
/** p122, p126: solar grasa from signed nata and bhuj. North positive.
 * nata is derived from kranti and latitude using the source's prior methods.
 * `possible` denotes positive pre-quantization overlap, even when rounded down to zero.
 */
export function eclipseMonthSolarGrasaKhemraj({nataVikala,vyangyaVikala}={}){
  assertInteger('nataVikala',nataVikala);assertInteger('vyangyaVikala',vyangyaVikala);
  const k=mod(vyangyaVikala,CIRCLE),shara=(k<CIRCLE/2?1:-1)*fold(k);
  const nataSixth=signedWhole(nataVikala/6),corrected=Math.abs(shara+nataSixth);
  const remaining=v(0,7)-corrected;
  return {nataSixthVikala:nataSixth,correctedVikala:corrected,grasaPratiAngula:Math.max(0,whole(remaining*3/(2*60))),possible:remaining>0};
}
/** p123: traditional textual grahana-swami, unnormalized complete revolution count. */
export function eclipseMonthSwamiKhemraj({masagana,cycle}={}){
  assertInteger('masagana',masagana,{min:0});assertInteger('cycle',cycle,{min:0});
  // Preserve the fractional third-month degree (p110), as in eclipseMonthMeanKhemraj.
  // m - m/3 degrees = m*2400 vikala; flooring m/3 first is a different rule.
  const vy=masagana*SIGN+masagana*2400+whole(masagana*60/4)+cycle*v(7,1,12)+v(11,7,18);
  const revolutions=whole(vy/CIRCLE),remainder=mod(2*revolutions+(mod(vy,CIRCLE)>=CIRCLE/2?1:0)+cycle,7);
  return {revolutions,remainder,swami:['ब्रह्मा','चन्द्र','इन्द्र','कुबेर','वरुण','अग्नि','यम'][remainder]};
}
/** pp123–124: Moon = Sun + 12 degrees per tithi; Moon speed = 24*haar +62 kala, Sun 59 kala/day. */
export function eclipseMonthMoonKhemraj({sunVikala,tithi,haarVikala}={}){
  assertInteger('sunVikala',sunVikala);assertInteger('tithi',tithi,{min:0,max:30});assertInteger('haarVikala',haarVikala,{min:1});
  return {moonVikala:mod(sunVikala+tithi*12*3600,CIRCLE),moonSpeedVikala:whole(haarVikala*24/60)+62*60,sunSpeedVikala:59*60};
}
