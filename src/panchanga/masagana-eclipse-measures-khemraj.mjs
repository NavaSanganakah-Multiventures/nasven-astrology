// Khemraj 1925 printed pp205–207 (PDF221–223), shlokas12–14.
// The text/example disagree about some pinda interval directions. Do not silently pick a rule:
// source-qualified direction is explicit for measures; monthly recurrence is fully determined.
import {assertInteger} from '../core/validate.mjs';
const UNIT=3600,GHATI=60,CIRCLE=1296000;
const mod=(n,m)=>((n%m)+m)%m;
function input(label,n,min,max){assertInteger(label,n,{min,max});if(!Number.isSafeInteger(n))throw new Error(`${label} must be safe integer`);return n;}
function direction(s){if(s!=='add'&&s!=='subtract')throw new Error('source direction must be add or subtract');return s==='add'?1:-1;}
function parts(total,period){const totalPala=mod(total,period*UNIT);return {totalPala,index:Math.floor(totalPala/UNIT),ghati:Math.floor(totalPala%UNIT/GHATI),pala:totalPala%GHATI};}
/** p205 shloka12: 12 +/- quarter of pinda-ghati difference, subtract vyangya bhuja, add its half.
 * Pinda ghati-pala and degree/kala proportional numbers share the 60-subdivision source convention.
 * A nonpositive gap has no positive lunar grasa; no apparent eclipse guarantee.
 */
export function masaganaLunarGrasaKhemraj({pindaDifferencePala,bhujaVikala,sourceDirection}={}){
 input('pindaDifferencePala',pindaDifferencePala,0,25*GHATI);input('bhujaVikala',bhujaVikala,0,90*UNIT);
 const correctionPratiAngula=Math.floor(pindaDifferencePala/4);
 const thresholdUnits=12*GHATI+direction(sourceDirection)*correctionPratiAngula;
 // Convert degree/vikala to degree/kala-equivalent units for the source subtraction; whole kala.
 const gap=thresholdUnits-Math.floor(bhujaVikala/60);
 return {correctionPratiAngula,thresholdUnits,gapUnits:gap,grasaPratiAngula:gap>0?gap+Math.floor(gap/2):0,possible:gap>0};
}
/** p206 shloka13: Moon mean 11 − 1/3 angula ± difference/6; bhu mean27 ± (3*difference)/5.
 * The source example uses addition; unresolved range direction supplied explicitly.
 */
export function masaganaLunarBimbaKhemraj({pindaDifferencePala,sourceDirection}={}){
 input('pindaDifferencePala',pindaDifferencePala,0,25*GHATI);const sign=direction(sourceDirection);
 const moonCorrectionPratiAngula=Math.floor(pindaDifferencePala/6);
 const bhuCorrectionPratiAngula=Math.floor(3*pindaDifferencePala/5);
 return {moonCorrectionPratiAngula,bhuCorrectionPratiAngula,moonPratiAngula:11*60-20+sign*moonCorrectionPratiAngula,bhuPratiAngula:27*60+sign*bhuCorrectionPratiAngula};
}
/** pp206–207 shloka14: each next month +1|31|50 varadi, +2 pinda, +2|11 nakshatra, −94 kala Rahu. */
export function masaganaNextMonthKhemraj({varadiPala,pindaPala,nakshatraPala,rahuVikala}={}){
 input('varadiPala',varadiPala,0,7*UNIT-1);input('pindaPala',pindaPala,0,28*UNIT-1);
 input('nakshatraPala',nakshatraPala,0,27*UNIT-1);input('rahuVikala',rahuVikala,0,CIRCLE-1);
 return {varadi:parts(varadiPala+UNIT+31*GHATI+50,7),pinda:parts(pindaPala+2*UNIT,28),nakshatra:parts(nakshatraPala+2*UNIT+11*GHATI,27),rahuVikala:mod(rahuVikala-94*60,CIRCLE)};
}
