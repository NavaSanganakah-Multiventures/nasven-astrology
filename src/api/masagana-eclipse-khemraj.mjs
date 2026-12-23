// Original 1925 Khemraj, printed pp107–126. One source month/phase, not date search.
import {assertBoolean,assertInteger} from '../core/validate.mjs';
import {calculateAyanamshaKhemraj} from './ayanamsha-khemraj.mjs';
import {krantiKhemraj} from '../triprashna/kranti-khemraj.mjs';
import {panchangaLimbsKhemraj} from '../panchanga/limbs-khemraj.mjs';
import {eclipseMasaganaKhemraj,eclipseMonthMeanKhemraj,eclipseMonthChalanaKhemraj,eclipseMonthPhalaKhemraj,eclipseMonthTimeKhemraj} from '../masagana/eclipse-khemraj.mjs';
import {eclipseMonthTrueKhemraj,eclipseMonthBimbaKhemraj,eclipseMonthPossibilityKhemraj,eclipseMonthLunarGrasaKhemraj,eclipseMonthSolarGrasaKhemraj,eclipseMonthSwamiKhemraj,eclipseMonthMoonKhemraj} from '../masagana/eclipse-finish-khemraj.mjs';
const KEYS=['shaka','elapsedMonths','phase','sunKshepakaExample','signedCharaVikala','signedYojana','solarNataVikala','solarNataLocation'];
const CIRCLE=1296000;
const SOURCE_DAY_PALA=3600;
const mod=n=>((n%CIRCLE)+CIRCLE)%CIRCLE;
/** p126: signed elapsed from noon (pala) /4 interpreted as rashi, so
 * 450 vikala per pala; add to source Sun, add source ayanamsha, then kranti
 * minus latitude (north-positive). Known source daytime only. */
export function masaganaSolarNataKhemraj({shaka,sunVikala,amantaPala,dayHalfPala,latitudeVikala}={}){
  assertInteger('sunVikala',sunVikala,{min:0,max:CIRCLE-1});
  // 1800 pala of HALF-day is continuous 24h daylight, not equinox.
  // The source sunrise–sunset model requires a positive night as well.
  assertInteger('dayHalfPala',dayHalfPala,{min:1,max:SOURCE_DAY_PALA/2-1});
  assertInteger('amantaPala',amantaPala,{min:0,max:SOURCE_DAY_PALA-1});
  if(amantaPala>2*dayHalfPala)throw new Error('amantaPala outside supplied dayHalfPala daytime interval');
  assertInteger('latitudeVikala',latitudeVikala,{min:-323999,max:323999});
  const ayanamsha=calculateAyanamshaKhemraj({shaka});
  const noonOffsetPala=amantaPala-dayHalfPala;
  const correctionVikala=noonOffsetPala*450;
  const correctedSunVikala=mod(sunVikala+correctionVikala);
  const sayanaDeg=mod(correctedSunVikala+Math.round(ayanamsha.degrees*3600))/3600;
  const kranti=krantiKhemraj(sayanaDeg);
  // krantiKhemraj already truncates to whole vikala. Round the degree
  // representation back to its integer; do not truncate a second time.
  const nataVikala=Math.round(kranti.deg*3600)-latitudeVikala;
  return {noonOffsetPala,correctionVikala,correctedSunVikala,ayanamsha,kranti,nataVikala};
}
/** Source month-count chain. Signed chara and yojana are established inputs;
 * solar nata is explicit or derived from known local daytime and latitude.
 * The printed Sun offset's 7-vikala discrepancy is an explicit choice.
 */
export function masaganaEclipseKhemraj(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
  for(const key of Object.keys(input))if(!KEYS.includes(key))throw new Error('Unsupported input: '+key);
  const {shaka,elapsedMonths,phase,sunKshepakaExample,signedCharaVikala,signedYojana,solarNataVikala,solarNataLocation}=input;
  if(!['purnima','amavasya'].includes(phase))throw new Error('phase must be purnima or amavasya');
  assertBoolean('sunKshepakaExample',sunKshepakaExample);
  assertInteger('signedCharaVikala',signedCharaVikala);
  assertInteger('signedYojana',signedYojana);
  const solar=phase==='amavasya';
  const explicit=Object.hasOwn(input,'solarNataVikala'),computed=Object.hasOwn(input,'solarNataLocation');
  if(solar){
    if(explicit===computed)throw new Error('Provide exactly one solarNataVikala or solarNataLocation');
    if(explicit)assertInteger('solarNataVikala',solarNataVikala);
    else if(!solarNataLocation||typeof solarNataLocation!=='object'||Array.isArray(solarNataLocation)||
      Object.keys(solarNataLocation).some(k=>!['dayHalfPala','latitudeVikala'].includes(k)))throw new Error('Invalid solarNataLocation');
  }else if(explicit||computed)throw new Error('solarNataVikala or solarNataLocation applies only to amavasya');
  const month=eclipseMasaganaKhemraj({shaka,elapsedMonths});
  const mean=eclipseMonthMeanKhemraj({cycle:month.cycle,masagana:month.masagana,sunKshepakaExample});
  const phaseMean=solar?eclipseMonthChalanaKhemraj({mean:mean.mean,fortnightSteps:1}):mean.mean;
  const phala=eclipseMonthPhalaKhemraj({vrittaVikala:phaseMean.vritta,sunMeanVikala:phaseMean.sun});
  const time=eclipseMonthTimeKhemraj({mean:phaseMean,combinedVikala:phala.signedCombinedVikala,
    haarVikala:phala.haarVikala,signedCharaVikala,signedYojana});
  const truePosition=eclipseMonthTrueKhemraj({sunVikala:time.sun,vyangyaVikala:time.vyangya,sunMandaPhalaVikala:phala.sunMandaPhalaVikala});
  const bimba=eclipseMonthBimbaKhemraj({haarVikala:phala.haarVikala,sunCenterVikala:phala.sunCenterVikala});
  const screening=eclipseMonthPossibilityKhemraj(truePosition.vyangya);
  // vara is the source running pala count within a seven-day week.
  // Modulo one 3600-pala sunrise day extracts the local amanta time.
  const solarNata=solar&&computed?masaganaSolarNataKhemraj({shaka,sunVikala:truePosition.sun,
    amantaPala:time.vara%SOURCE_DAY_PALA,dayHalfPala:solarNataLocation.dayHalfPala,latitudeVikala:solarNataLocation.latitudeVikala}):null;
  const magnitude=solar?eclipseMonthSolarGrasaKhemraj({nataVikala:solarNata?.nataVikala??solarNataVikala,vyangyaVikala:truePosition.vyangya}):
    eclipseMonthLunarGrasaKhemraj({haarVikala:phala.haarVikala,vyangyaVikala:truePosition.vyangya});
  const moon=eclipseMonthMoonKhemraj({sunVikala:truePosition.sun,tithi:solar?30:15,haarVikala:phala.haarVikala});
  // Parvanta is exactly a tithi boundary; only nakshatra/yoga are the
  // p124/p126 stated outputs, not next tithi/karana from the limb helper.
  // Use the source Sun and phase-derived Moon (not noon-adjusted
  // Sun used solely in the solar nata construction).
  const {nakshatra,yoga}=panchangaLimbsKhemraj({sunDeg:truePosition.sun/3600,moonDeg:moon.moonVikala/3600,
    sunSpeedVikala:moon.sunSpeedVikala,moonSpeedVikala:moon.moonSpeedVikala});
  // p123 worked swami example concerns the purnima. Do not silently use its
  // unshifted month count for the amavasya fortnight.
  const swami=solar?null:eclipseMonthSwamiKhemraj({masagana:month.masagana,cycle:month.cycle});
  return {source:'grahalaghava-khemraj-1925',scope:'one source month and phase, not civil date search or actual visibility',
    phase,sunKshepakaExample,month,mean,phaseMean,phala,time,truePosition,bimba,screening,magnitude,moon,nakshatra,yoga,solarNata,swami};
}
