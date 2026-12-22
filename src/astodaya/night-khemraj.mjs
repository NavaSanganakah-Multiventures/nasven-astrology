// Khemraj 1925 printed pp.157–159 (end chapter9), 159–164 (chapter10).
// Historical graha rise/set and shadow arithmetic in whole pala/pratiangula.
import {assertInteger} from '../core/validate.mjs';
const CIRCLE=1296000,DAY=3600;
const mod=(n,m)=>((n%m)+m)%m,whole=Math.floor;
const signedWhole=n=>Math.sign(n)*whole(Math.abs(n)+1e-9)||0;
function nn(k,n){assertInteger(k,n,{min:0});return n;}
/** pp157–158 rising durations from endpoint bhukta/bhogya and full intermediate signs.
 * Repeating this function on the newly chalita positions is the second pass.
 */
export function nightlyEventTimeKhemraj({bhuktaPala,bhogyaPala,intermediateUdayaPala=[]}={}){
 nn('bhuktaPala',bhuktaPala);nn('bhogyaPala',bhogyaPala);
 if(!Array.isArray(intermediateUdayaPala))throw new Error('intermediateUdayaPala must be array');
 return bhuktaPala+bhogyaPala+intermediateUdayaPala.reduce((s,x)=>s+nn('udayaPala',x),0);
}
/** pp158–159 lunar time correction: rise +9 pala, set -9; then two pala per ghati. */
export function moonNightEventTimeKhemraj({basePala,event}={}){
 nn('basePala',basePala);if(!['rise','set'].includes(event))throw new Error('event must be rise or set');
 const shifted=basePala+(event==='rise'?9:-9);
 if(shifted<0)throw new Error('negative corrected interval');
 return shifted+whole(shifted*2/60);
}
/** pp159–160 if east-corrected graha lies behind lagna within half circle, source says visible. */
export function grahaShadowVisibilityKhemraj({eastCorrectedGrahaVikala,lagnaVikala}={}){
 assertInteger('eastCorrectedGrahaVikala',eastCorrectedGrahaVikala);assertInteger('lagnaVikala',lagnaVikala);
 const delta=mod(lagnaVikala-eastCorrectedGrahaVikala,CIRCLE);
 return delta>0&&delta<CIRCLE/2;
}
/** p160: bhogya of graha + bhukta of lagna + intermediate signs; Moon subtract 9 pala. */
export function grahaElapsedFromRisingKhemraj({grahaBhogyaPala,lagnaBhuktaPala,intermediateUdayaPala=[],moon=false}={}){
 const sum=nightlyEventTimeKhemraj({bhuktaPala:lagnaBhuktaPala,bhogyaPala:grahaBhogyaPala,intermediateUdayaPala});
 if(moon&&sum<9)throw new Error('negative lunar interval');
 return sum-(moon?9:0);
}
/** p161: signed shara x palabha /24, added to signed chara; whole pala used for day extent. */
export function grahaDayLengthKhemraj({signedSharaPratiAngula,palabhaPratiAngula,signedCharaPala}={}){
 assertInteger('signedSharaPratiAngula',signedSharaPratiAngula);nn('palabhaPratiAngula',palabhaPratiAngula);assertInteger('signedCharaPala',signedCharaPala);
 // 60 fractional units per pala, so multiplication of the two pratiangula values / (24 * 60).
 const correctionVipala=signedWhole(signedSharaPratiAngula*palabhaPratiAngula/(24*60));
 const totalVipala=signedCharaPala*60+correctionVipala;
 const wholeCharaPala=signedWhole(totalVipala/60),halfDayPala=900+wholeCharaPala;
 if(halfDayPala<0||halfDayPala>1800)throw new Error('day length outside source range');
 return {correctionVipala,totalVipala,wholeCharaPala,halfDayPala,dayLengthPala:2*halfDayPala};
}
/** p161: planet west/east nata (positive west) relative to its transit. */
export function grahaNataKhemraj({elapsedPala,dayLengthPala}={}){
 nn('elapsedPala',elapsedPala);nn('dayLengthPala',dayLengthPala);
 if(elapsedPala>dayLengthPala)throw new Error('graha below horizon by source elapsed time');
 return signedWhole(elapsedPala-dayLengthPala/2);
}
/** p162 inverse historical shadow correction to lunar elapsed time. */
export function grahaElapsedFromNataKhemraj({signedNataPala,halfDayPala,moon=false}={}){
 assertInteger('signedNataPala',signedNataPala);nn('halfDayPala',halfDayPala);
 return halfDayPala+signedNataPala+(moon?9:0);
}
/** p162: proportional shadow from reflection distance and eye height, same units in numerator/denominator. */
export function reflectedGrahaShadowKhemraj({distancePratiAngula,eyeHeightPratiAngula}={}){
 nn('distancePratiAngula',distancePratiAngula);assertInteger('eyeHeightPratiAngula',eyeHeightPratiAngula,{min:1});
 return whole(12*60*distancePratiAngula/eyeHeightPratiAngula);
}
/** pp163–164: if east-corrected graha below opposite Sun in circular forward comparison,
 * it rises before sunset; otherwise after sunset. Input interval from source triprashna.
 */
export function grahaRiseRelativeSunsetKhemraj({eastCorrectedGrahaVikala,sunVikala,intervalPala}={}){
 assertInteger('eastCorrectedGrahaVikala',eastCorrectedGrahaVikala);assertInteger('sunVikala',sunVikala);nn('intervalPala',intervalPala);
 const opposite=mod(sunVikala+CIRCLE/2,CIRCLE);
 const delta=mod(eastCorrectedGrahaVikala-opposite+CIRCLE/2,CIRCLE)-CIRCLE/2;
 return {signedRisePala:delta<0?-intervalPala:delta>0?intervalPala:0};
}
/** p164: time since sunset, with lunar correction proportional to error from estimated ghati. */
export function grahaNightElapsedKhemraj({grahaElapsedPala,signedRisePala,moon=false,estimatedNightPala}={}){
 nn('grahaElapsedPala',grahaElapsedPala);assertInteger('signedRisePala',signedRisePala);
 const rawPala=grahaElapsedPala+signedRisePala;
 let correctionPala=0;
 if(moon){nn('estimatedNightPala',estimatedNightPala);correctionPala=-signedWhole((rawPala-estimatedNightPala)*2/60)||0;}
 return {rawPala,correctionPala,nightElapsedPala:rawPala+correctionPala};
}
