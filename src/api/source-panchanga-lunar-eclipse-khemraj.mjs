// Original Khemraj 1925 pp197–207, separate Panchanga-chandragrahananayana chapter.
import {assertInteger} from '../core/validate.mjs';
import {masaganaTithiVaradiKhemraj,masaganaNakshatraDhruvaKhemraj,masaganaPindaDhruvaKhemraj,masaganaSuryaNakshatraKhemraj} from '../panchanga/masagana-lunar-eclipse-khemraj.mjs';
import {masaganaPindaPhalaKhemraj,masaganaSphutaTithiKhemraj,masaganaSphutaNakshatraKhemraj} from '../panchanga/masagana-tithi-nakshatra-khemraj.mjs';
import {masaganaYogaKhemraj,masaganaPurnantaRahuKhemraj,masaganaParvantaSunKhemraj} from '../panchanga/masagana-yoga-rahu-khemraj.mjs';
import {masaganaLunarGrasaKhemraj,masaganaLunarBimbaKhemraj,masaganaNextMonthKhemraj} from '../panchanga/masagana-eclipse-measures-khemraj.mjs';
const UNIT=3600;
function keys(input,required,optional=[]){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 for(const k of Object.keys(input))if(!required.includes(k)&&!optional.includes(k))throw new Error('Unsupported input: '+k);
 for(const k of required)if(!Object.hasOwn(input,k))throw new Error('Missing required input: '+k);
}
/** pp197–207 continuous source chain from explicit masagana/chakra,
 * deshantara adjustment, and purnima tithi. The source range-direction
 * contradictions are not resolved by guessing; measures require explicit signs.
 */
export function sourcePanchangaLunarEclipseKhemraj(input){
 keys(input,['masagana','chakra','signedDeshantaraPala','tithi'],['measureDirections']);
 const {masagana,chakra,signedDeshantaraPala,tithi,measureDirections}=input;
 assertInteger('tithi',tithi,{min:15,max:15});
 if(Object.hasOwn(input,'measureDirections')){
  keys(measureDirections,['grasa','bimba']);
  if(!['add','subtract'].includes(measureDirections.grasa)||!['add','subtract'].includes(measureDirections.bimba))throw new Error('Explicit source measure directions required');
 }
 const count={masagana,chakra};
 const varadi=masaganaTithiVaradiKhemraj({...count,signedDeshantaraPala});
 const nakshatraDhruva=masaganaNakshatraDhruvaKhemraj(count);
 const pindaDhruva=masaganaPindaDhruvaKhemraj(count);
 const solar=masaganaSuryaNakshatraKhemraj({nakshatraDhruvaPala:nakshatraDhruva.totalPala,tithi});
 const pinda=masaganaPindaPhalaKhemraj({pindaDhruvaPala:pindaDhruva.totalPala,tithi});
 const sphutaTithi=masaganaSphutaTithiKhemraj({varadiPala:varadi.afterDeshantara.totalPala,tithi,solarCorrectionPala:solar.correctionPala,pindaCorrectionPala:pinda.correctionPala});
 const sphutaNakshatra=masaganaSphutaNakshatraKhemraj({nakshatraDhruvaPala:nakshatraDhruva.totalPala,tithi,tithiVaradiPala:sphutaTithi.corrected.totalPala,solarCorrectionPala:solar.correctionPala});
 const yoga=masaganaYogaKhemraj({solarIndex:solar.corrected.index,solarElapsedPala:solar.corrected.totalPala%UNIT,lunarOrdinal:sphutaNakshatra.ordinal,lunarRemainingPala:sphutaNakshatra.remainingPala});
 const rahu=masaganaPurnantaRahuKhemraj(count);
 const sourceParvanta=masaganaParvantaSunKhemraj({solarNakshatraPala:solar.corrected.totalPala,rahuVikala:rahu.rahuVikala});
 const pindaDifferencePala=Math.abs(pinda.nextPala-pinda.basePala);
 const nextMonth=masaganaNextMonthKhemraj({varadiPala:varadi.afterDeshantara.totalPala,pindaPala:pindaDhruva.totalPala,nakshatraPala:nakshatraDhruva.totalPala,rahuVikala:rahu.rahuVikala});
 let measures=null,unavailableReason=null;
 if(!sourceParvanta.eclipsePossible)unavailableReason='source bhuj threshold not met';
 else if(!measureDirections)unavailableReason='source pinda range directions require explicit selection';
 else{
  const grasa=masaganaLunarGrasaKhemraj({pindaDifferencePala,bhujaVikala:sourceParvanta.bhujaVikala,sourceDirection:measureDirections.grasa});
  const bimba=masaganaLunarBimbaKhemraj({pindaDifferencePala,sourceDirection:measureDirections.bimba});
  measures={measureDirections,grasa,bimba};
 }
 return {source:'grahalaghava-khemraj-1925',scope:'historical purnima source calculation from explicit month count, not observed eclipse or civil-time prediction',
  ...count,tithi,varadi,nakshatraDhruva,pindaDhruva,solar,pinda,sphutaTithi,sphutaNakshatra,yoga,rahu,sourceParvanta,pindaDifferencePala,
  measures,unavailableReason,nextMonth};
}
