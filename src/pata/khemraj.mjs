// Khemraj 1925 printed pp183–196: historical solar/lunar declination-equality method.
import {assertInteger} from '../core/validate.mjs';
const DAY=3600,CIRCLE=1296000;
const mod=(n,m)=>((n%m)+m)%m,whole=Math.floor;
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
function folded(a){const h=mod(a,CIRCLE/2);return Math.min(h,CIRCLE/2-h);}
function signedWhole(n){return Math.sign(n)*whole(Math.abs(n)+1e-9)||0;}
/** pp183–185: approximate yoga thresholds (one yoga = 60 ghati). */
export function pataYogaThresholdsKhemraj(ayanaVikala){
 assertInteger('ayanaVikala',ayanaVikala,{min:0});
 const correctionPala=whole(ayanaVikala*9/60);
 return {correctionPala,vyatipataYogaPala:mod(13*DAY+30*60-correctionPala,27*DAY),vaidhritiYogaPala:mod(27*DAY-correctionPala,27*DAY)};
}
export function pataMeanTimeKhemraj({yogaFractionPala,nakshatraDurationPala,previousYogaEndPala}={}){
 for(const [k,n] of Object.entries({yogaFractionPala,nakshatraDurationPala,previousYogaEndPala}))assertInteger(k,n,{min:0});
 const yogaCorrectionPala=whole(yogaFractionPala*nakshatraDurationPala/(65*60));
 return {yogaCorrectionPala,signedMeanPala:previousYogaEndPala+yogaCorrectionPala-DAY};
}
/** pp185–186: sayana Sun + sayana Rahu, same hemisphere or solar bhuj<55. */
export function pataPossibilityKhemraj({sunVikala,rahuVikala}={}){
 assertInteger('sunVikala',sunVikala);assertInteger('rahuVikala',rahuVikala);
 const sun=mod(sunVikala,CIRCLE),sagarbha=mod(sun+rahuVikala,CIRCLE),sameHemisphere=(sun<CIRCLE/2)===(sagarbha<CIRCLE/2),sunBhuj=folded(sun);
 return {sagarbhaVikala:sagarbha,sunBhujVikala:sunBhuj,sameHemisphere,sourceState:sameHemisphere||sunBhuj<v(0,55)?'possible':'requiresSandhi'};
}
/** pp186–187: sandhi table is for uncertain cases solar koti <=35 degrees. */
export function pataSandhiKhemraj({sunVikala,sagarbhaVikala,samePada}={}){
 assertInteger('sunVikala',sunVikala);assertInteger('sagarbhaVikala',sagarbhaVikala);
 if(typeof samePada!=='boolean')throw new Error('explicit source pada relation required');
 const koti=v(0,90)-folded(sunVikala);
 if(koti>v(0,35))throw new Error('sandhi table outside source range');
 const parts=samePada?[0,0,1,2,6,18,57]:[3,7,11,16,20,23,0],idx=whole(koti/v(0,5)),rem=koti%v(0,5);
 const sandhiVikala=parts.slice(0,idx).reduce((a,b)=>a+b,0)*3600+(idx===7?0:whole(parts[idx]*rem/5))+v(0,samePada?6:10);
 const deltaVikala=folded(sagarbhaVikala)-sandhiVikala;
 return {sandhiVikala,deltaVikala,sourcePossible:deltaVikala<=0};
}
export const PATA_SHARA_PARTS=Object.freeze([4,4,4,4,4,3,3,3,3,3,2,2,2,2,1,1,0,0]);
export const PATA_KRANTI_PARTS=Object.freeze([20,20,20,20,19,18,18,16,16,14,13,12,10,8,7,5,3,1]);
/** pp189–190: folded sagarbha and shara table; solar-bhuj haar interpolation. */
export function pataSharaKhemraj({sunVikala,sagarbhaVikala}={}){
 assertInteger('sunVikala',sunVikala);assertInteger('sagarbhaVikala',sagarbhaVikala);
 const a=folded(sagarbhaVikala),idx=whole(a/v(0,5)),rem=a%v(0,5);
 const sharaVikala=PATA_SHARA_PARTS.slice(0,idx).reduce((x,y)=>x+y,0)*3600+(idx===18?0:whole(PATA_SHARA_PARTS[idx]*rem/5));
 const b=folded(sunVikala),i=whole(b/v(0,10)),r=b%v(0,10),h=[12,13,14,18,27,36,70,200,327,0];
 if(i===9)throw new Error('solar bhuj 90 has no positive source haar');
 const haarVikala=h[i]*3600+signedWhole((h[i+1]-h[i])*r/10);
 if(haarVikala<=0)throw new Error('positive haar required');
 const correctionVikala=whole(sharaVikala*3600/haarVikala/60)*60;
 return {sharaVikala,haarVikala,correctionVikala,correctedSharaVikala:sharaVikala-correctionVikala};
}
/** p191: source index and remainder for the six selected kranti parts. */
export function pataKrantiIndexKhemraj(sunVikala){
 assertInteger('sunVikala',sunVikala);const b=folded(sunVikala),idx=whole(b/v(0,5));
 return {index:idx,remainderVikala:b%v(0,5),gataPart:idx?PATA_KRANTI_PARTS[idx-1]:null};
}
/** pp192–195: explicitly selected signed six entries, or nine when the first six are exhausted. */
export function pataCorrectedPartsKhemraj({krantiParts,signedSharaParts}={}){
 if(!Array.isArray(krantiParts)||!Array.isArray(signedSharaParts)||![6,9].includes(krantiParts.length)||signedSharaParts.length!==krantiParts.length)throw new Error('six or nine matched selected source parts required');
 for(const n of [...krantiParts,...signedSharaParts])assertInteger('part',n);
 const first=signedWhole(krantiParts[0]*3600/13);
 return krantiParts.map((n,i)=>n*3600+signedSharaParts[i]*3600+first);
}
/** pp193–195: traverse selected parts, derive elapsed pala and duration from next part. */
export function pataMiddleFromPartsKhemraj({partsVikala,correctedSharaVikala,sunRemainderVikala,nakshatraDurationPala,future=true}={}){
 if(!Array.isArray(partsVikala)||partsVikala.length===0)throw new Error('source parts required');
 for(const n of partsVikala)assertInteger('part',n,{min:1});
 assertInteger('correctedSharaVikala',correctedSharaVikala,{min:0});assertInteger('sunRemainderVikala',sunRemainderVikala,{min:0,max:v(0,5)-1});assertInteger('nakshatraDurationPala',nakshatraDurationPala,{min:1});
 const fractional=whole(sunRemainderVikala/5); // whole vikala, book 32;31 -> 6;30
 const laghuVikala=future?fractional:3600-fractional;
 let remain=correctedSharaVikala+whole(partsVikala[0]*laghuVikala/3600),idx=0;
 while(idx<partsVikala.length&&remain>=partsVikala[idx]){remain-=partsVikala[idx];idx++;}
 if(idx===partsVikala.length)throw new Error('additional three source parts required');
 const stepsVikala=idx*3600+whole(remain*3600/partsVikala[idx])-laghuVikala;
 const middleOffsetPala=whole(stepsVikala*3*nakshatraDurationPala/(3600*8));
 const halfDurationPala=whole(122*60*3600/partsVikala[idx]);
 return {laghuVikala,usedParts:idx,stepsVikala,signedMiddleOffsetPala:(future?1:-1)*middleOffsetPala,halfDurationPala};
}
/** p195: contact interval normalized only with an explicit day offset. */
export function pataContactsKhemraj({middlePala,halfDurationPala}={}){
 assertInteger('middlePala',middlePala);assertInteger('halfDurationPala',halfDurationPala,{min:0});
 const time=n=>({dayOffset:whole(n/DAY),pala:mod(n,DAY)});
 return {start:time(middlePala-halfDurationPala),middle:time(middlePala),end:time(middlePala+halfDurationPala)};
}
/** pp195–196: approximate Moon from Sun, cycle of equality and daily motion. */
export function pataMoonKhemraj({sunVikala,nakshatraDurationPala,kind}={}){
 assertInteger('sunVikala',sunVikala);assertInteger('nakshatraDurationPala',nakshatraDurationPala,{min:1});
 if(!['vyatipata','vaidhriti'].includes(kind))throw new Error('invalid kind');
 return {moonVikala:mod((kind==='vyatipata'?CIRCLE/2:CIRCLE)-sunVikala,CIRCLE),
   moonSpeedVikala:whole(800*3600*60/nakshatraDurationPala)};
}
/** p188: past/future from quadrant parity and hemisphere; alternate quadrant
 * in opposite hemispheres only when Sun bhuj is less than one-quarter shara.
 */
export function pataDirectionKhemraj({sunVikala,sagarbhaVikala,sharaVikala=0}={}){
 for(const [k,n] of Object.entries({sunVikala,sagarbhaVikala,sharaVikala}))assertInteger(k,n);
 const sun=mod(sunVikala,CIRCLE),sagarbha=mod(sagarbhaVikala,CIRCLE),same=(sun<CIRCLE/2)===(sagarbha<CIRCLE/2);
 let evenPada=whole(sun/v(0,90))%2===1;
 const reversed=!same&&folded(sun)<Math.abs(sharaVikala)/4;
 if(reversed)evenPada=!evenPada;
 return {reversed,state:same===evenPada?'past':'future'};
}
