// Original 1925 Khemraj pp159–164, with source triprashna pp63–67.
// Explicit source graha and local inputs; no modern visibility or civil times.
import {assertInteger} from '../core/validate.mjs';
import {grahaShadowVisibilityKhemraj,grahaElapsedFromRisingKhemraj,grahaDayLengthKhemraj,grahaNataKhemraj,grahaElapsedFromNataKhemraj,reflectedGrahaShadowKhemraj,grahaRiseRelativeSunsetKhemraj,grahaNightElapsedKhemraj,nightlyEventTimeKhemraj} from '../astodaya/night-khemraj.mjs';
import {akshaKarnaKhemraj} from '../triprashna/time-shadow-khemraj.mjs';
import {madhyamaHaarKhemraj,haarFromNataKhemraj,shadowDividendKhemraj,shadowFromHaarKhemraj,nataFromShadowKhemraj} from '../triprashna/haar-shadow-khemraj.mjs';
const C=1296000,DAY=3600;
// Numeric safety bound: measured pratiangula squared must fit a safe integer.
const MAX_PALABHA=Math.floor(Math.sqrt(Number.MAX_SAFE_INTEGER));
function keys(input,required,optional=[]){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 for(const k of Object.keys(input))if(!required.includes(k)&&!optional.includes(k))throw new Error('Unsupported input: '+k);
 for(const k of required)if(!Object.hasOwn(input,k))throw new Error('Missing required input: '+k);
}
function longitude(k,v){assertInteger(k,v,{min:0,max:C-1});}
function sourceGeometry(input){
 keys(input,['signedSharaPratiAngula','palabhaPratiAngula','signedCharaPala']);
 const {signedSharaPratiAngula,palabhaPratiAngula,signedCharaPala}=input;
 assertInteger('signedCharaPala',signedCharaPala,{min:-899,max:899});
 // Source shadow dividend requires a strictly positive measured palabha.
 assertInteger('palabhaPratiAngula',palabhaPratiAngula,{min:1,max:MAX_PALABHA});
 const maxSafeShara=Math.floor(Number.MAX_SAFE_INTEGER/palabhaPratiAngula);
 assertInteger('signedSharaPratiAngula',signedSharaPratiAngula,{min:-maxSafeShara,max:maxSafeShara});
 const day=grahaDayLengthKhemraj(input);
 if(day.dayLengthPala<=0||day.dayLengthPala>=DAY)throw new Error('Source shadow requires finite day and night');
 const palabhaAngula=palabhaPratiAngula/60;
 const aksha=akshaKarnaKhemraj(palabhaAngula);
 const akshaKarnaAngula=aksha.wholeAngula+aksha.pratiAngula/60;
 // p161 day extent uses whole pala, p162 haar retains full corrected chara (pala/vipala).
 const charaPala=Math.abs(day.totalVipala)/60,uttaraGola=day.totalVipala>=0;
 const dividend=shadowDividendKhemraj({charaPala,palabhaAngula});
 return {day,palabhaAngula,aksha,akshaKarnaAngula,charaPala,uttaraGola,dividend};
}
function durationParts(input){
 keys(input,['bhogyaPala','bhuktaPala','intermediateUdayaPala']);
 for(const k of ['bhogyaPala','bhuktaPala'])assertInteger(k,input[k],{min:0,max:DAY-1});
 if(!Array.isArray(input.intermediateUdayaPala)||input.intermediateUdayaPala.length>11)throw new Error('Explicit intermediate udaya parts required');
 for(const p of input.intermediateUdayaPala)assertInteger('udayaPala',p,{min:1,max:DAY-1});
 const total=nightlyEventTimeKhemraj(input);
 if(total>=DAY)throw new Error('Source interval must be less than one day');
 return total;
}
/** pp159–162 source graha elapsed -> day -> signed nata -> shadow.
 * Establish traditional geometric condition; not an observed sky visibility test.
 */
export function grahaShadowFromElapsedKhemraj(input){
 keys(input,['eastCorrectedGrahaVikala','lagnaVikala','moon','geometry','elapsedParts']);
 const {eastCorrectedGrahaVikala,lagnaVikala,moon,geometry,elapsedParts}=input;
 longitude('eastCorrectedGrahaVikala',eastCorrectedGrahaVikala);longitude('lagnaVikala',lagnaVikala);
 if(typeof moon!=='boolean')throw new Error('moon must be boolean');
 durationParts(elapsedParts);
 const g=sourceGeometry(geometry);
 if(!grahaShadowVisibilityKhemraj({eastCorrectedGrahaVikala,lagnaVikala}))return {source:'grahalaghava-khemraj-1925',sourceGeometryVisible:false,shadow:null};
 const elapsedPala=grahaElapsedFromRisingKhemraj({grahaBhogyaPala:elapsedParts.bhogyaPala,lagnaBhuktaPala:elapsedParts.bhuktaPala,intermediateUdayaPala:elapsedParts.intermediateUdayaPala,moon});
 const signedNataPala=grahaNataKhemraj({elapsedPala,dayLengthPala:g.day.dayLengthPala});
 const common={source:'grahalaghava-khemraj-1925',sourceGeometryVisible:true,geometry:g,elapsedPala,signedNataPala};
 if(elapsedPala===0||elapsedPala===g.day.dayLengthPala)return {...common,haar:null,shadow:null,shadowUnavailableReason:'source horizon'};
 let haar;
 try{
  haar=haarFromNataKhemraj({charaPala:g.charaPala,nataGhati:Math.abs(signedNataPala)/60,akshaKarnaAngula:g.akshaKarnaAngula,uttaraGola:g.uttaraGola});
 }catch(e){
  // Do not suppress unrelated input/arithmetic errors.
  if(!(e instanceof Error)||!e.message.startsWith('हार धनात्मक नहीं'))throw e;
  return {...common,haar:null,shadow:null,shadowUnavailableReason:'nonpositive source haar'};
 }
 const shadow=shadowFromHaarKhemraj({dividend:g.dividend.dividend,haar:haar.haar});
 return {...common,haar,shadow};
}
/** pp162–164 inverse from measured shadow (or reflected distance and eye height),
 * explicit east/west nata and source rise-time components, to night elapsed.
 */
export function grahaNightFromShadowKhemraj(input){
 keys(input,['eastCorrectedGrahaVikala','sunVikala','moon','geometry','nataDirection','riseParts'],['shadowPratiAngula','reflection','estimatedNightPala']);
 const {eastCorrectedGrahaVikala,sunVikala,moon,geometry,nataDirection,riseParts,shadowPratiAngula,reflection,estimatedNightPala}=input;
 longitude('eastCorrectedGrahaVikala',eastCorrectedGrahaVikala);longitude('sunVikala',sunVikala);
 if(typeof moon!=='boolean')throw new Error('moon must be boolean');
 if(!['east','west'].includes(nataDirection))throw new Error('Specify east or west nata');
 if(Object.hasOwn(input,'shadowPratiAngula')===Object.hasOwn(input,'reflection'))throw new Error('Supply exactly one shadow measurement');
 if(moon)assertInteger('estimatedNightPala',estimatedNightPala,{min:0,max:DAY-1});
 else if(Object.hasOwn(input,'estimatedNightPala'))throw new Error('estimatedNightPala applies only to Moon');
 let measuredShadowPratiAngula=shadowPratiAngula;
 if(Object.hasOwn(input,'reflection')){
  keys(reflection,['distancePratiAngula','eyeHeightPratiAngula']);
  measuredShadowPratiAngula=reflectedGrahaShadowKhemraj(reflection);
 }
 assertInteger('shadowPratiAngula',measuredShadowPratiAngula,{min:0,max:Number.MAX_SAFE_INTEGER});
 const g=sourceGeometry(geometry);
 // Mean haar does not depend on nata or a valid quantized transit haar.
 const madhyamaHaar=madhyamaHaarKhemraj({charaPala:g.charaPala,uttaraGola:g.uttaraGola});
 const nata=nataFromShadowKhemraj({shadowAngula:measuredShadowPratiAngula/60,dividend:g.dividend.dividend,madhyamaHaar,akshaKarnaAngula:g.akshaKarnaAngula});
 const signedNataPala=(nataDirection==='west'?1:-1)*Math.round(nata.nataGhati*60)||0;
 if(Math.abs(signedNataPala)>g.day.halfDayPala)throw new Error('Inferred nata lies outside source day');
 const grahaElapsedPala=grahaElapsedFromNataKhemraj({signedNataPala,halfDayPala:g.day.halfDayPala,moon});
 const intervalPala=durationParts(riseParts);
 const rise=grahaRiseRelativeSunsetKhemraj({eastCorrectedGrahaVikala,sunVikala,intervalPala});
 const night=grahaNightElapsedKhemraj({grahaElapsedPala,signedRisePala:rise.signedRisePala,moon,estimatedNightPala});
 if(night.nightElapsedPala<0||night.nightElapsedPala>=DAY)throw new Error('Computed night elapsed outside source interval');
 return {source:'grahalaghava-khemraj-1925',geometry:g,measuredShadowPratiAngula,nata,signedNataPala,grahaElapsedPala,rise,night};
}
