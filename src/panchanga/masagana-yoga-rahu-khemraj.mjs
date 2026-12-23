// Khemraj 1925 printed pp203–205 (PDF219–221), shlokas 9–11.
// Source unit counts and integer pala/vikala. No external ephemeris or Gregorian assumptions.
import {assertInteger} from '../core/validate.mjs';
const UNIT=3600,SIGN=108000,CIRCLE=12*SIGN;
const RAHU_CYCLE_VIKALA=7*SIGN+2*UNIT+50*60,RAHU_MONTH_VIKALA=UNIT+34*60;
const mod=(n,m)=>((n%m)+m)%m;
function check(n,label='source calculation'){if(!Number.isSafeInteger(n))throw new Error(`${label} must be safe integer`);return n;}
function input(label,n,min,max){assertInteger(label,n,{min,max});return check(n,label);}
function ordinal(n){return mod(n-1,27)+1;}
/** p203 Shloka9: sum of solar elapsed nakshatra index and lunar remaining ordinal.
 * If lunar remaining ghati-pala is smaller, increment yoga and take complement to 60 ghati.
 * Source sum 15+2=17, Sun36|0, Moon25|46 -> Variyana18, remaining49|46.
 * @param {{solarIndex:number,solarElapsedPala:number,lunarOrdinal:number,lunarRemainingPala:number}} input Source solar zero-based index, elapsed pala, lunar one-based ordinal, remaining pala.
 * @returns {{yogaOrdinal:number,remainingPala:number,ghati:number,pala:number}} One-based yoga and normalized remaining time.
 */
export function masaganaYogaKhemraj({solarIndex,solarElapsedPala,lunarOrdinal,lunarRemainingPala}={}){
 input('solarIndex',solarIndex,0,26);input('solarElapsedPala',solarElapsedPala,0,UNIT-1);
 input('lunarOrdinal',lunarOrdinal,1,27);input('lunarRemainingPala',lunarRemainingPala,0,UNIT-1);
 const diff=lunarRemainingPala-solarElapsedPala;
 const carry=diff<0?1:0,remainingPala=diff<0?UNIT+diff:diff;
 return {yogaOrdinal:ordinal(solarIndex+lunarOrdinal+carry),remainingPala,ghati:Math.floor(remainingPala/60),pala:remainingPala%60};
}
/** pp203–204 shloka10: complement of chakra×7|2|50 and masagana×0|1|34 in zodiac, then +27 degrees.
 * @param {{masagana:number,chakra:number}} input Nonnegative elapsed source month/cycle counts, bounded by safe integer arithmetic.
 * @returns {{cycleTermVikala:number,monthTermVikala:number,sumVikala:number,complementVikala:number,rahuVikala:number}} Source intermediate terms and normalized Rahu.
 */
export function masaganaPurnantaRahuKhemraj({masagana,chakra}={}){
 input('chakra',chakra,0,Math.floor(Number.MAX_SAFE_INTEGER/RAHU_CYCLE_VIKALA));
 const cycleTermVikala=check(chakra*RAHU_CYCLE_VIKALA);
 input('masagana',masagana,0,Math.floor((Number.MAX_SAFE_INTEGER-cycleTermVikala)/RAHU_MONTH_VIKALA));
 const monthTermVikala=check(masagana*RAHU_MONTH_VIKALA);
 const sumVikala=mod(check(cycleTermVikala+monthTermVikala),CIRCLE);
 const complementVikala=mod(-sumVikala,CIRCLE);
 return {cycleTermVikala,monthTermVikala,sumVikala,complementVikala,rahuVikala:mod(complementVikala+27*UNIT,CIRCLE)};
}
/** pp204–205 shloka11: elapsed solar nakshatra index/fraction×4/9 signs.
 * 1 nakshatra unit = 3600 pala, 1 sign = 108000 vikala; ratio gives 13 1/3° each.
 * Source floor division through successive units, retain whole vikala.
 * @param {{solarNakshatraPala:number,rahuVikala:number}} input Normalized solar nakshatra pala and Rahu angle.
 * @returns {{sunVikala:number,deltaVikala:number,bhujaVikala:number,eclipsePossible:boolean}} Source angles and traditional threshold flag (not an observational prediction).
 */
export function masaganaParvantaSunKhemraj({solarNakshatraPala,rahuVikala}={}){
 input('solarNakshatraPala',solarNakshatraPala,0,27*UNIT-1);input('rahuVikala',rahuVikala,0,CIRCLE-1);
 const sunVikala=Math.floor(solarNakshatraPala*40/3);
 const deltaVikala=mod(sunVikala-rahuVikala,CIRCLE);
 const half=mod(deltaVikala,CIRCLE/2);
 const bhujaVikala=Math.min(half,CIRCLE/2-half);
 return {sunVikala,deltaVikala,bhujaVikala,eclipsePossible:bhujaVikala<14*UNIT};
}
