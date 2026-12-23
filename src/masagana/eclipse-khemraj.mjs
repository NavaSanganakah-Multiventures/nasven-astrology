// Grahalaghava 1925 Khemraj 232-page scan, printed pp.107–117, shlokas 2–12.
// Source-specific month-count eclipse pathway. Angles whole vikala, time whole pala.
import {assertInteger,assertBoolean} from '../core/validate.mjs';
const CIRCLE=1296000, SIGN=108000, DAY=3600, WEEK=25200;
const mod=(n,m)=>((n%m)+m)%m;
const v=(r,d,k=0,w=0)=>r*SIGN+d*3600+k*60+w;
const p=(day,ghati,pala)=>day*DAY+ghati*60+pala;
const whole=Math.floor;
export const MASAGANA_CONSTANTS=Object.freeze({
  dhruva:Object.freeze({sun:v(0,1,40),vyangya:v(7,1,12),vritta:v(9,1,6),vara:p(5,9,36)}),
  kshepaka:Object.freeze({sun:v(0,4,21,7),vyangya:v(11,7,18),vritta:v(0,14,51),vara:p(2,48,45)}),
  fortnight:Object.freeze({sun:v(0,14,33),vyangya:v(0,15,20),vritta:v(6,12,54),vara:p(0,45,55)}),
  sixMonths:Object.freeze({sun:v(5,24,38),vyangya:v(6,4,1),vritta:v(5,4,53),vara:p(2,11,1)})
});
/** p109: same cycle/month construction as canonical ahargana, without tithi. */
export function eclipseMasaganaKhemraj({shaka,elapsedMonths}={}){
  assertInteger('shaka',shaka,{min:1442});
  assertInteger('elapsedMonths',elapsedMonths,{min:0,max:11});
  const years=shaka-1442,cycle=whole(years/11),remainingYears=years%11;
  const meanMonths=remainingYears*12+elapsedMonths;
  const intercalaryMonths=whole((meanMonths+2*cycle+10)/33);
  return {cycle,remainingYears,meanMonths,intercalaryMonths,masagana:meanMonths+intercalaryMonths};
}
/** p107–109: Sun subtracts cycle dhruva; others add. Table has Sun kshepaka 7 vikala;
 * printed worked example explicitly uses 0 vikala. Select only when reproducing it.
 */
export function eclipseMonthOffsetsKhemraj({cycle,sunKshepakaExample=false}={}){
  assertInteger('cycle',cycle,{min:0});
  assertBoolean('sunKshepakaExample',sunKshepakaExample);
  const {dhruva:d,kshepaka:k}=MASAGANA_CONSTANTS;
  return {sun:mod(k.sun-(sunKshepakaExample?7:0)-cycle*d.sun,CIRCLE),
    vyangya:mod(k.vyangya+cycle*d.vyangya,CIRCLE),
    vritta:mod(k.vritta+cycle*d.vritta,CIRCLE),
    vara:mod(k.vara+cycle*d.vara,WEEK)};
}
/** pp110–112: monthly mean quantities at end of purnima. */
export function eclipseMonthMeanKhemraj({masagana,cycle,sunKshepakaExample=false}={}){
  assertInteger('masagana',masagana,{min:0});
  const m=masagana, r=m%14, offsets=eclipseMonthOffsetsKhemraj({cycle,sunKshepakaExample});
  const born={sun:mod(m*SIGN-whole(2*m*SIGN/67),CIRCLE),
    vyangya:mod(m*SIGN+m*2400+whole(m*60/4),CIRCLE),
    vritta:mod(r*SIGN-whole(r*SIGN/7)+whole(m*3600/10),CIRCLE),
    vara:mod(whole(3*r*DAY/2)+whole(10*m*DAY/327),WEEK)};
  const mean={};for(const key of Object.keys(born))mean[key]=mod(born[key]+offsets[key],key==='vara'?WEEK:CIRCLE);
  return {born,offsets,mean};
}
/** pp112–113: source tabulated pakshika and shanmasika motions; positive/negative steps. */
export function eclipseMonthChalanaKhemraj({mean,fortnightSteps=0,sixMonthSteps=0}={}){
  assertInteger('fortnightSteps',fortnightSteps);assertInteger('sixMonthSteps',sixMonthSteps);
  const out={};
  for(const key of ['sun','vyangya','vritta','vara']){
    assertInteger(key,mean?.[key]);
    out[key]=mod(mean[key]+fortnightSteps*MASAGANA_CONSTANTS.fortnight[key]+sixMonthSteps*MASAGANA_CONSTANTS.sixMonths[key],key==='vara'?WEEK:CIRCLE);
  }
  return out;
}
/** p114: signed tithis from full Moon, negative before/full waxing, positive after. */
export function eclipseTithiChalanaKhemraj({mean,signedTithis}={}){
  assertInteger('signedTithis',signedTithis,{min:-15,max:15});
  for(const key of ['sun','vyangya','vritta','vara'])assertInteger(key,mean?.[key]);
  const t=Math.abs(signedTithis),s=Math.sign(signedTithis);
  return {sun:mod(mean.sun+s*(t*3600-whole(t*3600/34)),CIRCLE),
    vyangya:mod(mean.vyangya,CIRCLE),
    vritta:mod(mean.vritta+s*(13*t*3600-whole(13*t*3600/93)),CIRCLE),
    vara:mod(mean.vara+s*(t*DAY-whole(t*DAY/64)),WEEK)};
}
const VRITTA_PARTS=Object.freeze([17,16,14,12,9,5,2]);
function vrittaInterpolation(angle){
  const k=mod(angle,CIRCLE), half=k%(CIRCLE/2),bhuja=Math.min(half,CIRCLE/2-half);
  const span=13*3600,index=whole(bhuja/span),remainder=bhuja%span;
  const next=VRITTA_PARTS[index],sum=VRITTA_PARTS.slice(0,index).reduce((a,b)=>a+b,0)*3600;
  const value=sum+whole(next*remainder/13);
  return {signedPhala:(k<CIRCLE/2?value:-value)||0,next};
}
/** pp114–116: lunar vritta phala, Sun manda phala, signed combination and haar. */
export function eclipseMonthPhalaKhemraj({vrittaVikala,sunMeanVikala}={}){
  assertInteger('vrittaVikala',vrittaVikala);assertInteger('sunMeanVikala',sunMeanVikala);
  const lunar=vrittaInterpolation(vrittaVikala);
  const sunCenter=mod(v(2,18)-sunMeanVikala,CIRCLE);
  const solar=signedWhole(vrittaInterpolation(sunCenter).signedPhala*5/12);
  const vritta=mod(vrittaVikala,CIRCLE);
  return {vrittaPhalaVikala:lunar.signedPhala,sunCenterVikala:sunCenter,sunMandaPhalaVikala:solar,
    signedCombinedVikala:lunar.signedPhala+solar,
    haarVikala:v(0,30,20)+(vritta>=3*SIGN&&vritta<9*SIGN?1:-1)*v(0,0,lunar.next*10)};
}
// Keep the source-style sign separate: take whole magnitude, then apply sign.
// For a fraction with negative direction, truncate magnitude, not toward negative infinity.
function signedWhole(n){return Math.sign(n)*whole(Math.abs(n))||0;}
/** p117: time correction: phala*10/haar in ghati, opposite chara and 3/4 signed yojana in pala. */
export function eclipseMonthTimeKhemraj({mean,combinedVikala,haarVikala,signedCharaVikala,signedYojana}={}){
  for(const key of ['sun','vyangya','vritta','vara'])assertInteger(key,mean?.[key]);
  assertInteger('combinedVikala',combinedVikala);assertInteger('haarVikala',haarVikala,{min:1});
  assertInteger('signedCharaVikala',signedCharaVikala);assertInteger('signedYojana',signedYojana);
  const firstPala=signedWhole(combinedVikala*10*60/haarVikala);
  const charaPala=-signedCharaVikala,deshPala=signedWhole(signedYojana*3/4);
  const correctionPala=firstPala+charaPala+deshPala;
  return {firstPala,charaPala,deshPala,correctionPala,vara:mod(mean.vara+correctionPala,WEEK),
    sun:mod(mean.sun+correctionPala,CIRCLE),vyangya:mod(mean.vyangya+correctionPala,CIRCLE)};
}
