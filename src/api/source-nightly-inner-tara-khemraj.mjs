// Khemraj pp17–18,32–52,80–83,144–152,156–158 combined:
// independently renewed inner Tara mean centre and shara at each source ishta.
// Rule-derived, not an independently printed inner-planet night example.
import {sourceDayKhemraj,sourceCountDayKhemraj} from './source-day-khemraj.mjs';
import {ishtaPanchataraKhemraj} from './ishta-panchatara-khemraj.mjs';
import {taraKrantiKhemraj} from './tara-kranti-khemraj.mjs';
import {akshamshaFromPalabhaKhemraj} from './local-time-khemraj.mjs';
import {nightlyGrahaIntervalKhemraj} from './rise-set-khemraj.mjs';
import {astodayaDrikkarmaKhemraj,nightlyPlanetEventKhemraj} from '../astodaya/planet-khemraj.mjs';
import {krantiKhemraj} from '../triprashna/kranti-khemraj.mjs';
const C=1296000,Q=C/4,DAY=3600;
const mod=n=>((n%C)+C)%C;
const angle=deg=>mod(Math.round(deg*3600));
const kranti=n=>Math.round(krantiKhemraj(mod(n)/3600).deg*3600);
/** p83 move source mean Sun and inner centre separately, rerun corrections
 * rather than guessing the p150 second-centre speed. Both pata and karna
 * follow the independently renewed centres. Then p156–158 night interval.
 * Not the p157 outer-Tara fixed initial karna comparison pathway.
 */
export function sourceNightlyInnerTaraKhemraj(input){return nightlyInnerTara(input,sourceDayKhemraj);}
/** Explicit source counts, without silently recomputing the lunar date. */
export function sourceCountNightlyInnerTaraKhemraj(input){return nightlyInnerTara(input,sourceCountDayKhemraj);}
function nightlyInnerTara(input,composeDay){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 for(const k of Object.keys(input))if(!['sourceInput','planet'].includes(k))throw new Error('Unsupported input: '+k);
 const {sourceInput,planet}=input;
 if(!['budha','shukra'].includes(planet))throw new Error('Inner tara only: Budha or Shukra');
 const day=composeDay(sourceInput),counts={ahargana:day.day.ahargana,chakra:day.day.chakra};
 const elapsedDayPala=day.dayNight.dayPala,nightLengthPala=day.dayNight.nightPala;
 const ayanamshaVikala=angle(day.ayanamsha.degrees);
 const latitudeVikala=Math.round(akshamshaFromPalabhaKhemraj(sourceInput.measuredPalabha).degrees*3600);
 const state=pala=>{
   const p=ishtaPanchataraKhemraj({...counts,ishtaPala:pala}).planets[planet];
   return {elapsedFromSunrisePala:pala,sunVikala:mod(angle(day.grahas.surya.deg)+Math.trunc(day.grahas.surya.speedVikala*pala/DAY)),
    planetVikala:angle(p.deg),mandaVikala:angle(p.chain.mandaSanskrta),meanShighraCenterVikala:angle(p.mean.deg),secondCenterVikala:angle(p.chain.kendra2)};
 };
 const sunset=state(elapsedDayPala),classification=nightlyPlanetEventKhemraj(sunset);
 const common={source:'grahalaghava-khemraj-1925',scope:'rule-derived source-night inner Tara; no independent printed timed example, civil date or observed visibility',
   planet,day,elapsedDayPala,nightLengthPala,ayanamshaVikala,latitudeVikala,sunset,classification};
 if(!classification)return {...common,first:null,refined:null,withinNight:false,reason:'source sunset conjunction/opposition boundary'};
 const {event,direction}=classification;
 const stage=pos=>{
   const {planetVikala,mandaVikala,meanShighraCenterVikala,secondCenterVikala}=pos;
   const geometry=taraKrantiKhemraj({planet,shaka:sourceInput.shaka,spashtaVikala:planetVikala,mandaVikala,meanShighraCenterVikala,secondCenterVikala});
   const sharaPratiAngula=geometry.computed.signedSharaPratiAngula;
   const quarterSayanaVikala=mod(planetVikala+(direction==='east'?-Q:Q)+ayanamshaVikala);
   const quarterKrantiVikala=kranti(quarterSayanaVikala),nataVikala=quarterKrantiVikala-latitudeVikala;
   const out={...pos,geometry,sharaPratiAngula,quarterSayanaVikala,quarterKrantiVikala,nataVikala};
   if(Math.abs(nataVikala)>70*3600)return {...out,drikkarma:null,interval:null,withinNight:false,reason:'nata outside source drikkarma table'};
   const drikkarma=astodayaDrikkarmaKhemraj({planetVikala,nataVikala,sharaPratiAngula,afterSunset:true});
   const interval=nightlyGrahaIntervalKhemraj({shaka:sourceInput.shaka,measuredPalabha:sourceInput.measuredPalabha,
    sunNirayanaDeg:pos.sunVikala/3600,drikkarmaGrahaNirayanaDeg:drikkarma.correctedPlanetVikala/3600,event});
   const withinNight=interval.basePala>0&&interval.basePala<nightLengthPala;
   return {...out,drikkarma,interval,withinNight,reason:withinNight?null:'interval outside source nighttime'};
 };
 const first=stage(sunset);
 if(!first.withinNight)return {...common,first,refined:null,withinNight:false,reason:first.reason};
 const refinedPala=elapsedDayPala+first.interval.basePala;
 if(refinedPala>=DAY)return {...common,first,refined:null,withinNight:false,reason:'refined source ishta outside day'};
 const refinedState=state(refinedPala),refinedClass=nightlyPlanetEventKhemraj(refinedState);
 // If the relevant side changes during the estimate, do not treat the
 // old sunset direction as a new event classification.
 if(!refinedClass||refinedClass.event!==event)return {...common,first,refined:null,withinNight:false,reason:'refinement crosses source conjunction/opposition boundary'};
 const refined=stage(refinedState);
 if(!refined.withinNight)return {...common,first,refined:null,withinNight:false,reason:refined.reason};
 return {...common,first,refined,withinNight:true,reason:null};
}
