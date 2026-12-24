// Khemraj pp159–164 Moon shadow observation, p157 source daily movement,
// p57–61 lagna, pp142–143 and 150–152 shara/east drikkarma.
// p163 estimates rise relative to sunset from the observed-time position.
import {assertInteger} from '../core/validate.mjs';
import {sourceDayKhemraj,sourceCountDayKhemraj} from './source-day-khemraj.mjs';
import {akshamshaFromPalabhaKhemraj} from './local-time-khemraj.mjs';
import {moonSharaAstodayaKhemraj} from '../astodaya/khemraj.mjs';
import {astodayaDrikkarmaKhemraj} from '../astodaya/planet-khemraj.mjs';
import {krantiKhemraj} from '../triprashna/kranti-khemraj.mjs';
import {charaFromSayana} from '../core/akshansha.mjs';
import {lagnaSadhanaKhemraj} from '../triprashna/lagna-khemraj.mjs';
import {grahaShadowVisibilityKhemraj,grahaRiseRelativeSunsetKhemraj,nightlyEventTimeKhemraj,grahaDayLengthKhemraj} from '../astodaya/night-khemraj.mjs';
import {grahaShadowFromElapsedKhemraj,grahaNightFromShadowKhemraj} from './graha-shadow-khemraj.mjs';
const C=1296000,S=108000,H=C/2,Q=C/4,DAY=3600;
const mod=n=>((n%C)+C)%C;
const angle=d=>mod(Math.round(d*3600));
const advance=(g,pala)=>mod(angle(g.deg)+Math.trunc(g.speedVikala*pala/DAY));
function parts(a,b,udaya){
 const i=Math.floor(a/S),j=Math.floor(b/S);
 if(i===j){
   if(b<a)throw new Error('Source forward same-sign parts must not wrap');
   return {bhogyaPala:0,bhuktaPala:Math.floor((b-a)*udaya[i]/S),intermediateUdayaPala:[]};
 }
 const intermediateUdayaPala=[];
 for(let k=(i+1)%12;k!==j;k=(k+1)%12)intermediateUdayaPala.push(udaya[k]);
 return {bhogyaPala:Math.floor((S-a%S)*udaya[i]/S),bhuktaPala:Math.floor((b%S)*udaya[j]/S),intermediateUdayaPala};
}
/** Compute p160 observed-time Moon geometry from a known source day and
 * estimated night elapsed. p163 rise relative to sunset is a historical
 * observation-time approximation (can be before sunset), NOT a date-only
 * independent daytime lunar event prediction. Optional measured shadow
 * and known nata direction allow the p162–164 inverse comparison.
 */
export function sourceMoonShadowKhemraj(input){return moonShadow(input,sourceDayKhemraj);}
/** Explicit source counts, no lunar-date or Gregorian fallback. */
export function sourceCountMoonShadowKhemraj(input){return moonShadow(input,sourceCountDayKhemraj);}
function moonShadow(input,composeDay){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 for(const k of Object.keys(input))if(!['sourceInput','estimatedNightPala','shadowPratiAngula','nataDirection'].includes(k))throw new Error('Unsupported input: '+k);
 const {sourceInput,estimatedNightPala,shadowPratiAngula,nataDirection}=input;
 assertInteger('estimatedNightPala',estimatedNightPala,{min:0,max:DAY-1});
 const measured=Object.hasOwn(input,'shadowPratiAngula');
 if(measured!==Object.hasOwn(input,'nataDirection'))throw new Error('Measured shadow and nata direction must be supplied together');
 if(measured){
   assertInteger('shadowPratiAngula',shadowPratiAngula,{min:0,max:Number.MAX_SAFE_INTEGER});
   if(!['east','west'].includes(nataDirection))throw new Error('Specify east or west nata');
 }
 const day=composeDay(sourceInput);
 if(estimatedNightPala>=day.dayNight.nightPala)throw new Error('Estimated time outside source night');
 const rawPalabha=sourceInput.measuredPalabha*60,palabhaPratiAngula=Math.round(rawPalabha);
 if(palabhaPratiAngula<=0||Math.abs(rawPalabha-palabhaPratiAngula)>1e-9)throw new Error('Positive whole pratyangula palabha required');
 const elapsedPala=day.dayNight.dayPala+estimatedNightPala,ayanamshaVikala=angle(day.ayanamsha.degrees);
 const sunVikala=advance(day.grahas.surya,elapsedPala),moonVikala=advance(day.grahas.chandra,elapsedPala),rahuVikala=advance(day.grahas.rahu,elapsedPala);
 const latitudeVikala=Math.round(akshamshaFromPalabhaKhemraj(sourceInput.measuredPalabha).degrees*3600);
 const shara=moonSharaAstodayaKhemraj({moonVikala,nodeVikala:rahuVikala,method:'fine'});
 const quarterSayanaVikala=mod(moonVikala-Q+ayanamshaVikala);
 const quarterKrantiVikala=Math.round(krantiKhemraj(quarterSayanaVikala/3600).deg*3600),nataVikala=quarterKrantiVikala-latitudeVikala;
 const common={source:'grahalaghava-khemraj-1925',scope:'p160–164 source observation-time approximation, no date-only daytime lunar event/civil or observed visibility',
   day,estimatedNightPala,elapsedPala,ayanamshaVikala,sunVikala,moonVikala,rahuVikala,latitudeVikala,shara,quarterSayanaVikala,quarterKrantiVikala,nataVikala};
 if(Math.abs(nataVikala)>70*3600)return {...common,drikkarma:null,rise:null,forward:null,inverse:null,reason:'nata outside source drikkarma table'};
 // p159–160 explicitly east drikkarma (printed Moon correction negative
 // for south nata and north shara), not p156 western sunset convention.
 const drikkarma=astodayaDrikkarmaKhemraj({planetVikala:moonVikala,nataVikala,sharaPratiAngula:shara.signedSharaPratiAngula,afterSunset:false});
 const eastCorrectedGrahaVikala=drikkarma.correctedPlanetVikala;
 const oppositeSunVikala=mod(sunVikala+H);
 const lagna=lagnaSadhanaKhemraj({shaka:sourceInput.shaka,measuredPalabha:sourceInput.measuredPalabha,sunNirayana:oppositeSunVikala/3600,ishtaPala:estimatedNightPala});
 const lagnaVikala=angle(lagna.lagnaNirayana),udaya=lagna.udaya;
 const moonSayana=mod(eastCorrectedGrahaVikala+ayanamshaVikala),sunOppSayana=mod(oppositeSunVikala+ayanamshaVikala),lagnaSayana=mod(lagnaVikala+ayanamshaVikala);
 const delta=mod(eastCorrectedGrahaVikala-oppositeSunVikala+H)-H;
 const known={...common,drikkarma,oppositeSunVikala,lagna,lagnaVikala};
 if(delta===-H)return {...known,rise:null,forward:null,inverse:null,reason:'opposite source rise boundary ambiguous'};
 const riseParts=delta<0?parts(moonSayana,sunOppSayana,udaya):parts(sunOppSayana,moonSayana,udaya);
 const {signedRisePala}=grahaRiseRelativeSunsetKhemraj({eastCorrectedGrahaVikala,sunVikala,intervalPala:nightlyEventTimeKhemraj(riseParts)});
 const riseFromSunrisePala=day.dayNight.dayPala+signedRisePala;
 const rise={riseParts,signedRisePala,relation:signedRisePala<0?'before-sunset':signedRisePala>0?'after-sunset':'at-sunset',
   elapsedFromSourceSunrisePala:riseFromSunrisePala>=0&&riseFromSunrisePala<DAY?riseFromSunrisePala:null};
 const chara=charaFromSayana(moonSayana/3600,sourceInput.measuredPalabha);
 const geometry={signedSharaPratiAngula:shara.signedSharaPratiAngula,palabhaPratiAngula,signedCharaPala:-chara.sign*chara.wholePala||0};
 if(!grahaShadowVisibilityKhemraj({eastCorrectedGrahaVikala,lagnaVikala}))return {...known,rise,chara,geometry,forward:null,inverse:null,reason:'Moon outside source shadow geometry'};
 const elapsedParts=parts(moonSayana,lagnaSayana,udaya),baseElapsed=nightlyEventTimeKhemraj(elapsedParts);
 if(baseElapsed<9||baseElapsed-9>grahaDayLengthKhemraj(geometry).dayLengthPala)
   return {...known,rise,chara,geometry,elapsedParts,forward:null,inverse:null,reason:'Moon elapsed outside corrected source horizon'};
 const shared={eastCorrectedGrahaVikala,moon:true,geometry};
 const forward=grahaShadowFromElapsedKhemraj({...shared,lagnaVikala,elapsedParts});
 const inverse=measured?grahaNightFromShadowKhemraj({...shared,sunVikala,nataDirection,riseParts,shadowPratiAngula,estimatedNightPala}):null;
 return {...known,rise,chara,geometry,elapsedParts,forward,inverse,reason:null};
}
