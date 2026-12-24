// 1925 Khemraj, printed pp23–24 and pp157–159 (PDF39–40,173–175).
// Source-qualified inputs: local noon, day length, sunset Sun, east/west drikkarma graha.
// Gregorian date -> source inputs and daytime lunar events are not inferred here.
import {assertFinite,assertNonNegative,normalizeDegrees} from '../core/validate.mjs';
import {ayanamshaFromShaka} from '../core/ayanamsha.mjs';
import {charaKhanda} from '../core/akshansha.mjs';
import {udayaFromCharaKhandas} from '../triprashna/udaya.mjs';
import {moonNightEventTimeKhemraj} from '../astodaya/night-khemraj.mjs';

const DAY=3600; // 60 ghati x 60 pala; 1 pala=24 civil seconds
function clock(serialPala){
 const dayOffset=Math.floor(serialPala/DAY);
 const seconds=(serialPala-dayOffset*DAY)*24;
 return {dayOffset,secondsFromMidnight:seconds};
}
/** pp23–24: symmetric day-half about supplied local noon; no default noon assumption. */
export function solarRiseSetKhemraj({localNoonPala,dayLengthPala}={}){
 assertNonNegative('localNoonPala',localNoonPala);assertNonNegative('dayLengthPala',dayLengthPala);
 if(localNoonPala>=DAY||dayLengthPala<=0||dayLengthPala>=DAY)throw new Error('ordinary civil day and day length 0 < pala < 3600 required');
 const dayHalfPala=dayLengthPala/2;
 const sunrisePala=localNoonPala-dayHalfPala,sunsetPala=localNoonPala+dayHalfPala;
 if(sunrisePala<0||sunsetPala>=DAY)throw new Error('solar endpoints must both lie in the supplied civil day');
 return {dayHalfPala,dayLengthPala,nightLengthPala:DAY-dayLengthPala,sunrisePala,sunsetPala,sunrise:clock(sunrisePala),sunset:clock(sunsetPala)};
}

/** pp157–158, shloka23: sunset is the opposite Sun; at set, use opposite corrected graha.
 * Both source longitudes nirayana, each at the same time; caller provides the correct east/west drikkarma.
 * Rounded total reproduces first printed Guru iteration 889; literal p158 refined inputs give 887 vs printed 886. */
export function nightlyGrahaIntervalKhemraj({shaka,measuredPalabha,sunNirayanaDeg,drikkarmaGrahaNirayanaDeg,event}={}){
 assertFinite('sunNirayanaDeg',sunNirayanaDeg);assertFinite('drikkarmaGrahaNirayanaDeg',drikkarmaGrahaNirayanaDeg);
 assertNonNegative('measuredPalabha',measuredPalabha);
 if(event!=='rise'&&event!=='set')throw new Error('event must be rise or set');
 const ayanamsha=ayanamshaFromShaka(shaka).degrees;
 const khanda=charaKhanda(measuredPalabha).map(k=>k.angula+k.vikala/60);
 const udaya=udayaFromCharaKhandas(khanda);
 const start=normalizeDegrees(sunNirayanaDeg+ayanamsha+180);
 const end=normalizeDegrees(drikkarmaGrahaNirayanaDeg+ayanamsha+(event==='set'?180:0));
 const startSign=Math.floor(start/30),endSign=Math.floor(end/30);
 let bhogyaPala=null,bhuktaPala=null;
 const intermediateUdayaPala=[];
 let rawPala,method,sameSignDifferencePala=null,dayComplementPala=null;
 if(startSign===endSign){
   method='same-sign';
   sameSignDifferencePala=(end-start)*udaya[startSign]/30;
   dayComplementPala=sameSignDifferencePala<0?DAY:0;
   rawPala=dayComplementPala+sameSignDifferencePala;
 }else{
   method='bhogya-intermediate-bhukta';
   bhogyaPala=(30-start%30)*udaya[startSign]/30;
   bhuktaPala=(end%30)*udaya[endSign]/30;
   for(let i=(startSign+1)%12;i!==endSign;i=(i+1)%12) intermediateUdayaPala.push(udaya[i]);
   rawPala=bhogyaPala+bhuktaPala+intermediateUdayaPala.reduce((a,b)=>a+b,0);
 }
 return {event,method,ayanamsha,udaya,startSayanaDeg:start,endSayanaDeg:end,bhogyaPala,bhuktaPala,intermediateUdayaPala,sameSignDifferencePala,dayComplementPala,rawPala,basePala:Math.round(rawPala)};
}

/** pp158–159, shloka24: +9 pala for Moon rise, -9 for set, then 2 pala/ghati.
 * This is the book's nighttime-specific approximation, not a daytime or modern observed event.
 */
export function lunarNightEventKhemraj(args={}){
 const r=nightlyGrahaIntervalKhemraj(args);
 const nightLengthPala=args.nightLengthPala;assertNonNegative('nightLengthPala',nightLengthPala);
 if(nightLengthPala<=0||nightLengthPala>=DAY)throw new Error('ordinary night length required');
 if((args.event==='set'&&r.basePala<9)||r.basePala===DAY)return {...r,offsetPala:null,withinNight:false,reason:'source correction outside ordinary interval'};
 const offsetPala=moonNightEventTimeKhemraj({basePala:r.basePala,event:args.event});
 return {...r,offsetPala,withinNight:offsetPala<nightLengthPala};
}

/** Source-input facade: Sun times, and separately classified lunar nighttime candidates.
 * No civil clock assigned to unverified daytime candidate. */
export function riseSetKhemraj({localNoonPala,dayLengthPala,shaka,measuredPalabha,sunsetSunNirayanaDeg,eastCorrectedMoonNirayanaDeg,westCorrectedMoonNirayanaDeg}={}){
 const solar=solarRiseSetKhemraj({localNoonPala,dayLengthPala});
 const common={shaka,measuredPalabha,sunNirayanaDeg:sunsetSunNirayanaDeg,nightLengthPala:solar.nightLengthPala};
 const rise=lunarNightEventKhemraj({...common,drikkarmaGrahaNirayanaDeg:eastCorrectedMoonNirayanaDeg,event:'rise'});
 const set=lunarNightEventKhemraj({...common,drikkarmaGrahaNirayanaDeg:westCorrectedMoonNirayanaDeg,event:'set'});
 const withClock=r=>({...r,clock:r.withinNight?clock(solar.sunsetPala+r.offsetPala):null});
 return {solar,moonrise:withClock(rise),moonset:withClock(set),scope:'verified source inputs; lunar nighttime candidates only'};
}
