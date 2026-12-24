// Original Khemraj 1925 pp142–143 lunar shara, pp150–152 drikkarma,
// pp156–159 shlokas22–24 source-night classification and lunar correction.
// The full lunar chain is rule-derived, not an independent printed example.
import {sourceDayKhemraj,sourceCountDayKhemraj} from './source-day-khemraj.mjs';
import {akshamshaFromPalabhaKhemraj} from './local-time-khemraj.mjs';
import {lunarNightEventKhemraj} from './rise-set-khemraj.mjs';
import {moonSharaAstodayaKhemraj} from '../astodaya/khemraj.mjs';
import {astodayaDrikkarmaKhemraj,nightlyPlanetEventKhemraj} from '../astodaya/planet-khemraj.mjs';
import {krantiKhemraj} from '../triprashna/kranti-khemraj.mjs';
const C=1296000,Q=C/4,DAY=3600;
const mod=n=>((n%C)+C)%C;
const angle=d=>mod(Math.round(d*3600));
const advance=(graha,pala)=>mod(angle(graha.deg)+Math.trunc(graha.speedVikala*pala/DAY));
/** Known source lunar day -> sunset luminaries and Rahu -> lunar shara,
 * east/west drikkarma and p158–159 corrected nighttime candidate.
 * Shloka24 applies its own lunar motion correction without repeating the
 * instantaneous Moon calculation. No daytime event, civil date or visibility.
 */
export function sourceNightlyMoonKhemraj(input){return nightlyMoon(input,sourceDayKhemraj);}
/** Explicit source counts; preserve independently printed count and weekday. */
export function sourceCountNightlyMoonKhemraj(input){return nightlyMoon(input,sourceCountDayKhemraj);}
function nightlyMoon(input,composeDay){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 for(const k of Object.keys(input))if(k!=='sourceInput')throw new Error('Unsupported input: '+k);
 const {sourceInput}=input;
 const day=composeDay(sourceInput);
 const elapsedDayPala=day.dayNight.dayPala,nightLengthPala=day.dayNight.nightPala;
 const ayanamshaVikala=angle(day.ayanamsha.degrees);
 const latitudeVikala=Math.round(akshamshaFromPalabhaKhemraj(sourceInput.measuredPalabha).degrees*3600);
 const sunset={sunVikala:advance(day.grahas.surya,elapsedDayPala),moonVikala:advance(day.grahas.chandra,elapsedDayPala),rahuVikala:advance(day.grahas.rahu,elapsedDayPala)};
 const classification=nightlyPlanetEventKhemraj({sunVikala:sunset.sunVikala,planetVikala:sunset.moonVikala});
 const common={source:'grahalaghava-khemraj-1925',scope:'derived source-night Moon candidate; no independent printed full Moon example or daytime/civil/observed claim',
  day,elapsedDayPala,nightLengthPala,ayanamshaVikala,latitudeVikala,sunset,classification};
 if(!classification)return {...common,shara:null,drikkarma:null,candidate:null,withinNight:false,reason:'source sunset conjunction/opposition boundary'};
 const {event,direction}=classification;
 const shara=moonSharaAstodayaKhemraj({moonVikala:sunset.moonVikala,nodeVikala:sunset.rahuVikala,method:'fine'});
 const quarterSayanaVikala=mod(sunset.moonVikala+(direction==='east'?-Q:Q)+ayanamshaVikala);
 const quarterKrantiVikala=Math.round(krantiKhemraj(quarterSayanaVikala/3600).deg*3600);
 const nataVikala=quarterKrantiVikala-latitudeVikala;
 const geometry={...common,shara,quarterSayanaVikala,quarterKrantiVikala,nataVikala};
 if(Math.abs(nataVikala)>70*3600)return {...geometry,drikkarma:null,candidate:null,withinNight:false,reason:'nata outside source drikkarma table'};
 const drikkarma=astodayaDrikkarmaKhemraj({planetVikala:sunset.moonVikala,nataVikala,sharaPratiAngula:shara.signedSharaPratiAngula,afterSunset:true});
 const candidate=lunarNightEventKhemraj({shaka:sourceInput.shaka,measuredPalabha:sourceInput.measuredPalabha,
  sunNirayanaDeg:sunset.sunVikala/3600,drikkarmaGrahaNirayanaDeg:drikkarma.correctedPlanetVikala/3600,event,nightLengthPala});
 return {...geometry,drikkarma,candidate,withinNight:candidate.withinNight,reason:candidate.withinNight?null:candidate.reason??'interval outside source nighttime'};
}
