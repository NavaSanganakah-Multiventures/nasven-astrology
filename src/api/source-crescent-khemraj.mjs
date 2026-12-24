// Original 1925 Khemraj pp175–178; source day, observed-side luminaries,
// elapsed/remaining tithi and source crescent orientation. Not actual visibility.
import {assertInteger} from '../core/validate.mjs';
import {sourceDayKhemraj,sourceCountDayKhemraj} from './source-day-khemraj.mjs';
import {chalanaKhemraj} from '../chandragrahana/parva-khemraj.mjs';
import {krantiKhemraj} from '../triprashna/kranti-khemraj.mjs';
import {moonSharaAstodayaKhemraj} from '../astodaya/khemraj.mjs';
import {taraTrueKrantiKhemraj} from '../astodaya/planet-khemraj.mjs';
import {shringonnatiMoonKhemraj,shringonnatiValanaKhemraj} from '../shringonnati/khemraj.mjs';
const C=1296000;
const mod=x=>((x%C)+C)%C;
function keys(input,required,optional=[]){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 for(const k of Object.keys(input))if(!required.includes(k)&&!optional.includes(k))throw new Error('Unsupported input: '+k);
 for(const k of required)if(!Object.hasOwn(input,k))throw new Error('Missing required input: '+k);
}
/** Derived application of p143 lunar shara + pp147–149 general
 * shara-to-kranti correction, using p67 sayana kranti. The independent
 * printed crescent example is close but not exact: preserve comparison.
 * No implicit replacement of an explicitly supplied lunar declination.
 */
export function lunarTrueKrantiKhemraj(input){
 keys(input,['moonVikala','rahuVikala','ayanamshaVikala']);
 const {moonVikala,rahuVikala,ayanamshaVikala}=input;
 for(const [k,n] of Object.entries({moonVikala,rahuVikala,ayanamshaVikala}))assertInteger(k,n,{min:0,max:C-1});
 const moonSayanaVikala=mod(moonVikala+ayanamshaVikala);
 const moonBareKrantiVikala=Math.round(krantiKhemraj(moonSayanaVikala/3600).deg*3600);
 const shara=moonSharaAstodayaKhemraj({moonVikala,nodeVikala:rahuVikala,method:'fine'});
 const moonTrueKrantiVikala=taraTrueKrantiKhemraj({sayanaKrantiVikala:moonBareKrantiVikala,signedSharaPratiAngula:shara.signedSharaPratiAngula});
 return {source:'grahalaghava-khemraj-1925',scope:'derived lunar application of source shara and general kranti correction',moonSayanaVikala,moonBareKrantiVikala,shara,moonTrueKrantiVikala};
}
/** p176–178: source crescent reconstructed Moon from tithi and true Sun;
 * source true lunar kranti is explicit, never replaced by bare solar kranti. */
export function crescentOrientationKhemraj(input){
 keys(input,['sunVikala','ayanamshaVikala','moonKrantiVikala','palabhaPratiAngula','paksha','tithiPala']);
 const {sunVikala,ayanamshaVikala,moonKrantiVikala,palabhaPratiAngula,paksha,tithiPala}=input;
 for(const [k,x] of Object.entries({sunVikala,ayanamshaVikala}))assertInteger(k,x,{min:0,max:C-1});
 assertInteger('moonKrantiVikala',moonKrantiVikala,{min:-90*3600,max:90*3600});
 assertInteger('palabhaPratiAngula',palabhaPratiAngula,{min:0,max:Math.floor(Number.MAX_SAFE_INTEGER/(64*60))});
 const sunSayanaVikala=mod(sunVikala+ayanamshaVikala);
 const sunKrantiVikala=Math.round(krantiKhemraj(sunSayanaVikala/3600).deg*3600);
 const moon=shringonnatiMoonKhemraj({sunVikala,tithiPala,paksha});
 const orientation=shringonnatiValanaKhemraj({tithiPala,palabhaPratiAngula,sunKrantiVikala,moonKrantiVikala});
 return {source:'grahalaghava-khemraj-1925',sunSayanaVikala,sunKrantiVikala,moonKrantiVikala,tithiPala,paksha,moon,orientation};
}
/** p175 uses true sunrise graha positions and their daily speeds for sunset
 * chalana on Shukla, sunrise on Krishna. tithi distance from new moon comes
 * from actual signed elongation, truncated to source whole fractional-tithi
 * pala. A printed tithi, when supplied, is a separate comparison. */
export function sourceCrescentKhemraj(input){return sourceCrescent(input,sourceDayKhemraj);}
/** Same pp175–178 rule using independently supplied source counters. */
export function sourceCountCrescentKhemraj(input){return sourceCrescent(input,sourceCountDayKhemraj);}
function sourceCrescent(input,composeDay){
 keys(input,['sourceInput','paksha'],['moonKrantiVikala','comparisonTithiPala','comparisonMoonKrantiVikala']);
 const {sourceInput,paksha,moonKrantiVikala,comparisonTithiPala,comparisonMoonKrantiVikala}=input;
 if(Object.hasOwn(input,'comparisonTithiPala')!==Object.hasOwn(input,'comparisonMoonKrantiVikala'))throw new Error('Printed comparison requires both tithi and true lunar kranti');
 if(!['shukla','krishna'].includes(paksha))throw new Error('paksha must be shukla or krishna');
 const day=composeDay(sourceInput);
 const elapsedPala=paksha==='shukla'?day.dayNight.dayPala:0;
 const move=name=>{
  const g=day.grahas[name];
  const r=chalanaKhemraj({grahaDeg:g.deg,signedSpeedVikala:g.speedVikala,signedPala:elapsedPala});
  return {vikala:mod(Math.round(r.deg*3600)),moveVikala:r.moveVikala,speedVikala:g.speedVikala};
 };
 const sun=move('surya'),moon=move('chandra'),rahu=move('rahu');
 const actualElongationVikala=mod(paksha==='shukla'?moon.vikala-sun.vikala:sun.vikala-moon.vikala);
 const tithiPala=Math.floor(actualElongationVikala/12);
 // Validate actual phase distance before truncation; 8 tithis inclusive.
 if(actualElongationVikala<=0||actualElongationVikala>8*43200)throw new Error('Source elongation outside crescent tithi range');
 const scaledPalabha=sourceInput.measuredPalabha*60;
 const palabhaPratiAngula=Math.round(scaledPalabha);
 // Remove floating representation error only; do not round real sub-unit measurements.
 const wholePalabha=Number.isSafeInteger(palabhaPratiAngula)&&Math.abs(scaledPalabha-palabhaPratiAngula)<=4*Number.EPSILON*Math.max(1,Math.abs(scaledPalabha));
 if((Object.hasOwn(input,'moonKrantiVikala')||Object.hasOwn(input,'comparisonTithiPala'))&&!wholePalabha)
  throw new Error('measuredPalabha must correspond to whole pratiangula for orientation');
 const common={sunVikala:sun.vikala,ayanamshaVikala:mod(Math.round(day.ayanamsha.degrees*3600)),
   palabhaPratiAngula,paksha};
 const computed=Object.hasOwn(input,'moonKrantiVikala')?crescentOrientationKhemraj({...common,tithiPala,moonKrantiVikala}):{
  source:'grahalaghava-khemraj-1925',paksha,tithiPala,moon:shringonnatiMoonKhemraj({sunVikala:sun.vikala,tithiPala,paksha}),
  sunKrantiVikala:Math.round(krantiKhemraj(mod(sun.vikala+common.ayanamshaVikala)/3600).deg*3600),
  moonKrantiVikala:null,orientation:null};
 const lunarKrantiDerived=lunarTrueKrantiKhemraj({moonVikala:moon.vikala,rahuVikala:rahu.vikala,ayanamshaVikala:common.ayanamshaVikala});
 const derivedOrientation=wholePalabha?crescentOrientationKhemraj({...common,tithiPala,moonKrantiVikala:lunarKrantiDerived.moonTrueKrantiVikala}):null;
 const comparison=Object.hasOwn(input,'comparisonTithiPala')?crescentOrientationKhemraj({...common,tithiPala:comparisonTithiPala,moonKrantiVikala:comparisonMoonKrantiVikala}):null;
 return {source:'grahalaghava-khemraj-1925',scope:'known source day and explicit lunar true kranti; historical crescent orientation, not observed visibility',
  day,elapsedPala,sun,moon,rahu,actualElongationVikala,tithiRemainderVikala:actualElongationVikala%12,computed,comparison,lunarKrantiDerived,derivedOrientation,derivedOrientationUnavailableReason:wholePalabha?null:"measuredPalabha is not whole pratiangula"};
}
