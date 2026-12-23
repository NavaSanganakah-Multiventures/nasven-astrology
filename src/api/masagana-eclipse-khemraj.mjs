// Original 1925 Khemraj, printed pp107–126. One source month/phase, not date search.
import {assertBoolean,assertInteger} from '../core/validate.mjs';
import {eclipseMasaganaKhemraj,eclipseMonthMeanKhemraj,eclipseMonthChalanaKhemraj,eclipseMonthPhalaKhemraj,eclipseMonthTimeKhemraj} from '../masagana/eclipse-khemraj.mjs';
import {eclipseMonthTrueKhemraj,eclipseMonthBimbaKhemraj,eclipseMonthPossibilityKhemraj,eclipseMonthLunarGrasaKhemraj,eclipseMonthSolarGrasaKhemraj,eclipseMonthSwamiKhemraj,eclipseMonthMoonKhemraj} from '../masagana/eclipse-finish-khemraj.mjs';
const KEYS=['shaka','elapsedMonths','phase','sunKshepakaExample','signedCharaVikala','signedYojana','solarNataVikala'];
/** Source month-count chain. Signed chara and yojana are established inputs;
 * solar nata is independently established by the source's earlier rules.
 * The printed Sun offset's 7-vikala discrepancy is an explicit choice.
 */
export function masaganaEclipseKhemraj(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
  for(const key of Object.keys(input))if(!KEYS.includes(key))throw new Error('Unsupported input: '+key);
  const {shaka,elapsedMonths,phase,sunKshepakaExample,signedCharaVikala,signedYojana,solarNataVikala}=input;
  if(!['purnima','amavasya'].includes(phase))throw new Error('phase must be purnima or amavasya');
  assertBoolean('sunKshepakaExample',sunKshepakaExample);
  assertInteger('signedCharaVikala',signedCharaVikala);
  assertInteger('signedYojana',signedYojana);
  const solar=phase==='amavasya';
  if(solar)assertInteger('solarNataVikala',solarNataVikala);
  else if(Object.hasOwn(input,'solarNataVikala'))throw new Error('solarNataVikala applies only to amavasya');
  const month=eclipseMasaganaKhemraj({shaka,elapsedMonths});
  const mean=eclipseMonthMeanKhemraj({cycle:month.cycle,masagana:month.masagana,sunKshepakaExample});
  const phaseMean=solar?eclipseMonthChalanaKhemraj({mean:mean.mean,fortnightSteps:1}):mean.mean;
  const phala=eclipseMonthPhalaKhemraj({vrittaVikala:phaseMean.vritta,sunMeanVikala:phaseMean.sun});
  const time=eclipseMonthTimeKhemraj({mean:phaseMean,combinedVikala:phala.signedCombinedVikala,
    haarVikala:phala.haarVikala,signedCharaVikala,signedYojana});
  const truePosition=eclipseMonthTrueKhemraj({sunVikala:time.sun,vyangyaVikala:time.vyangya,sunMandaPhalaVikala:phala.sunMandaPhalaVikala});
  const bimba=eclipseMonthBimbaKhemraj({haarVikala:phala.haarVikala,sunCenterVikala:phala.sunCenterVikala});
  const screening=eclipseMonthPossibilityKhemraj(truePosition.vyangya);
  const magnitude=solar?eclipseMonthSolarGrasaKhemraj({nataVikala:solarNataVikala,vyangyaVikala:truePosition.vyangya}):
    eclipseMonthLunarGrasaKhemraj({haarVikala:phala.haarVikala,vyangyaVikala:truePosition.vyangya});
  const moon=eclipseMonthMoonKhemraj({sunVikala:truePosition.sun,tithi:solar?30:15,haarVikala:phala.haarVikala});
  // p123 worked swami example concerns the purnima. Do not silently use its
  // unshifted month count for the amavasya fortnight.
  const swami=solar?null:eclipseMonthSwamiKhemraj({masagana:month.masagana,cycle:month.cycle});
  return {source:'grahalaghava-khemraj-1925',scope:'one source month and phase, not civil date search or actual visibility',
    phase,sunKshepakaExample,month,mean,phaseMean,phala,time,truePosition,bimba,screening,magnitude,moon,swami};
}
