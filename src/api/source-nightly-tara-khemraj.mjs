// Original Khemraj 1925 pp156–158, shlokas22–23; source-night
// classification, yathakala chalana, shara/drikkarma, two-pass interval.
// Guru is the independent printed example; other outer Tara are derived.
import {sourceDayKhemraj,sourceCountDayKhemraj} from './source-day-khemraj.mjs';
import {akshamshaFromPalabhaKhemraj} from './local-time-khemraj.mjs';
import {nightlyGrahaIntervalKhemraj} from './rise-set-khemraj.mjs';
import {astodayaPataKhemraj} from '../astodaya/khemraj.mjs';
import {taraShighraKarnaKhemraj,taraSharaKhemraj,astodayaDrikkarmaKhemraj,nightlyPlanetEventKhemraj} from '../astodaya/planet-khemraj.mjs';
import {krantiKhemraj} from '../triprashna/kranti-khemraj.mjs';
const C=1296000,Q=C/4,DAY=3600;
const mod=n=>((n%C)+C)%C;
const angle=d=>mod(Math.round(d*3600));
const kranti=n=>Math.round(krantiKhemraj(mod(n)/3600).deg*3600);
const advance=(deg,speed,pala)=>mod(angle(deg)+Math.trunc(speed*pala/DAY));
/** Two source estimates after sunset. The p157 example carries the initial
 * sheeghra-karna into the observed-side shara calculation. No claim that
 * this is a full recomputed astronomical state or observed event.
 * Only outer planets: inner planet moving node/centre is not assumed.
 */
export function sourceNightlyTaraKhemraj(input){return nightlyTara(input,sourceDayKhemraj);}
/** Explicit source counts, without silently recomputing the lunar date. */
export function sourceCountNightlyTaraKhemraj(input){return nightlyTara(input,sourceCountDayKhemraj);}
function nightlyTara(input,composeDay){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 for(const k of Object.keys(input))if(!['sourceInput','planet'].includes(k))throw new Error('Unsupported input: '+k);
 if(!['mangala','guru','shani'].includes(input.planet))throw new Error('Outer tara only; inner moving centre not independently verified');
 const {sourceInput,planet}=input;
 const day=composeDay(sourceInput),g=day.stages.tara.planets[planet];
 const elapsedDayPala=day.dayNight.dayPala,nightLengthPala=day.dayNight.nightPala;
 const ayanamshaVikala=angle(day.ayanamsha.degrees);
 const latitudeVikala=Math.round(akshamshaFromPalabhaKhemraj(sourceInput.measuredPalabha).degrees*3600);
 const karna=taraShighraKarnaKhemraj({planet,secondCenterVikala:angle(g.chain.kendra2)});
 const pataVikala=astodayaPataKhemraj(planet);
 const positions=pala=>({
    sunVikala:advance(day.grahas.surya.deg,day.grahas.surya.speedVikala,pala),
    planetVikala:advance(g.deg,g.speed.speedVikala,pala),
    mandaVikala:advance(g.chain.mandaSanskrta,g.speed.mandaSpeedVikala,pala)
 });
 const sunset=positions(elapsedDayPala);
 const classification=nightlyPlanetEventKhemraj(sunset);
 const common={source:'grahalaghava-khemraj-1925',scope:'source-night two-pass approximation, no civil date, daytime event or observed visibility',
  planet,evidence:planet==='guru'?'p157–158 independent printed example with documented discrepancies':'general shloka22–23 derived outer tara',day,elapsedDayPala,nightLengthPala,ayanamshaVikala,latitudeVikala,karna,pataVikala,sunset,classification};
 if(!classification)return {...common,first:null,refined:null,withinNight:false,reason:'source sunset conjunction/opposition boundary'};
 const {event,direction}=classification;
 const stage=pala=>{
  const pos=positions(pala);
  const nodeReducedVikala=mod(pos.mandaVikala-pataVikala);
  const nodeReducedKrantiVikala=kranti(nodeReducedVikala);
  const sharaPratiAngula=taraSharaKhemraj({planet,nodeReducedKrantiVikala,karnaVikala:karna.karnaVikala});
  const quarterSayanaVikala=mod(pos.planetVikala+(direction==='east'?-Q:Q)+ayanamshaVikala);
  const quarterKrantiVikala=kranti(quarterSayanaVikala);
  const nataVikala=quarterKrantiVikala-latitudeVikala;
  const geometry={elapsedFromSunrisePala:pala,...pos,nodeReducedVikala,nodeReducedKrantiVikala,sharaPratiAngula,quarterSayanaVikala,quarterKrantiVikala,nataVikala};
  if(Math.abs(nataVikala)>70*3600)return {...geometry,drikkarma:null,interval:null,withinNight:false,reason:'nata outside source drikkarma table'};
  const drikkarma=astodayaDrikkarmaKhemraj({planetVikala:pos.planetVikala,nataVikala,sharaPratiAngula,afterSunset:true});
  const interval=nightlyGrahaIntervalKhemraj({shaka:sourceInput.shaka,measuredPalabha:sourceInput.measuredPalabha,
   sunNirayanaDeg:pos.sunVikala/3600,drikkarmaGrahaNirayanaDeg:drikkarma.correctedPlanetVikala/3600,event});
  const withinNight=interval.basePala>0&&interval.basePala<nightLengthPala;
  return {...geometry,drikkarma,interval,withinNight,reason:withinNight?null:'interval outside source nighttime'};
 };
 const first=stage(elapsedDayPala);
 if(!first.withinNight)return {...common,first,refined:null,withinNight:false,reason:first.reason};
 const refined=stage(elapsedDayPala+first.interval.basePala);
 return {...common,first,refined,withinNight:refined.withinNight,reason:refined.reason};
}
