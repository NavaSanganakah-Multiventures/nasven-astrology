// 1925 Khemraj, printed pp.127–133, eighth chapter.
// Panchanga-input alternative: integer pala, vikala, pratiangula.
import {assertInteger} from '../core/validate.mjs';
const CIRCLE=1296000,SIGN=108000;
const mod=(n,m)=>((n%m)+m)%m,whole=Math.floor;
const v=(r,d,k=0,w=0)=>r*SIGN+d*3600+k*60+w;
function fold(x){const k=mod(x,CIRCLE/2);return Math.min(k,CIRCLE/2-k);}
function duration(pala,offsetGhati){
  assertInteger('durationPala',pala,{min:offsetGhati*60+1});
  return pala-offsetGhati*60;
}
/** p127: elapsed+remaining tithi/nakshatra pala and Sun/Rahu at parvanta. */
export function panchangaEclipseInputsKhemraj({tithiElapsedPala,tithiRemainingPala,nakshatraElapsedPala,nakshatraRemainingPala,sunVikala,nodeVikala}={}){
  for(const [k,n] of Object.entries({tithiElapsedPala,tithiRemainingPala,nakshatraElapsedPala,nakshatraRemainingPala}))assertInteger(k,n,{min:0});
  assertInteger('sunVikala',sunVikala);assertInteger('nodeVikala',nodeVikala);
  const vyangyaVikala=mod(sunVikala-nodeVikala,CIRCLE);
  return {tithiDurationPala:tithiElapsedPala+tithiRemainingPala,nakshatraDurationPala:nakshatraElapsedPala+nakshatraRemainingPala,vyangyaVikala};
}
/** pp128,130: lunar grasa by either tithi (25/16) or nakshatra (11/7). */
export function panchangaLunarGrasaKhemraj({durationPala,vyangyaVikala,method='tithi'}={}){
  assertInteger('vyangyaVikala',vyangyaVikala);
  if(!['tithi','nakshatra'].includes(method))throw new Error('method must be tithi or nakshatra');
  const t=method==='tithi';
  const denom=duration(durationPala,t?7:10);
  const thresholdVikala=whole((t?627:610)*60*3600/denom);
  const gap=thresholdVikala-fold(vyangyaVikala);
  const raw=gap*(t?25/16:11/7)/60;
  // For tithi, the source's alternate half + sixteenth reading rounds final
  // example 7;37.99 to 7;38. Nakshatra example uses whole pratiangula.
  return {thresholdVikala,grasaPratiAngula:Math.max(0,t?Math.round(raw):whole(raw)),possible:gap>0};
}
/** pp128–131: bimba formulas and sign-dependent Earth-shadow correction table. */
export function panchangaLunarBimbaKhemraj({durationPala,sunVikala,method='tithi'}={}){
  assertInteger('sunVikala',sunVikala);
  if(!['tithi','nakshatra'].includes(method))throw new Error('method must be tithi or nakshatra');
  const t=method==='tithi',denom=duration(durationPala,t?10:14);
  const moon=whole((t?695:649)*60*60/(durationPala+(t?360:0)));
  const meanBhu=whole((t?1322:1255)*60*60/denom);
  const r=whole(mod(sunVikala,CIRCLE)/SIGN),corr=[11,16,20,16,11,0][r%6]*(r<6?1:-1);
  return {moonPratiAngula:moon,meanBhuPratiAngula:meanBhu,signedShadowCorrectionPratiAngula:corr,bhuPratiAngula:meanBhu+corr};
}
/** pp131–132: solar grasa via tithi or nakshatra and supplied true nata. */
export function panchangaSolarGrasaKhemraj({durationPala,correctedNataVikala,method='tithi'}={}){
  assertInteger('correctedNataVikala',correctedNataVikala,{min:0});
  if(!['tithi','nakshatra'].includes(method))throw new Error('method must be tithi or nakshatra');
  const t=method==='tithi',denom=duration(durationPala,0);
  const thresholdVikala=whole((t?170:233)*60*3600/denom)+(t?4:3)*3600;
  const gap=thresholdVikala-correctedNataVikala;
  return {thresholdVikala,grasaPratiAngula:Math.max(0,whole(gap*11/(7*60))),possible:gap>0};
}
/** pp132–133: true Sun+12 degrees, folded bhuj/3; add for Tuladi and subtract for Meshadi. */
export function panchangaSolarBimbaKhemraj(sunVikala){
  assertInteger('sunVikala',sunVikala);
  const k=mod(sunVikala,CIRCLE),corr=whole(fold(k+v(0,12))/(3*3600));
  return {correctionPratiAngula:(k<CIRCLE/2?-corr:corr)||0,sunPratiAngula:650+(k<CIRCLE/2?-corr:corr)};
}
