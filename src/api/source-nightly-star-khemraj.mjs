// Original Khemraj pp172–174 known-star lagna and night elapsed, composed
// with p157 source sunset chalana. No Gregorian date or observed visibility.
import {sourceDayKhemraj,sourceCountDayKhemraj} from './source-day-khemraj.mjs';
import {starNightFromDhruvaKhemraj} from './star-meridian-khemraj.mjs';
const C=1296000,DAY=3600;
const mod=n=>((n%C)+C)%C;
const v=deg=>mod(Math.round(deg*3600));
/** A source-day-derived approximation, not the independent p173 printed Sun.
 * Derive sunrise Sun and advance by day length with its source daily speed;
 * use only the printed northern source star-dhruva model.
 */
export function sourceNightlyStarKhemraj(input){return nightlyStar(input,sourceDayKhemraj);}
/** Explicit source counts, without silently recomputing the lunar date. */
export function sourceCountNightlyStarKhemraj(input){return nightlyStar(input,sourceCountDayKhemraj);}
function nightlyStar(input,composeDay){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 for(const key of Object.keys(input))if(!['sourceInput','name'].includes(key))throw new Error('Unsupported input: '+key);
 const {sourceInput,name}=input;
 const day=composeDay(sourceInput);
 const exactPalabha=sourceInput.measuredPalabha*60;
 const palabhaPratiAngula=Math.round(exactPalabha);
 if(Math.abs(exactPalabha-palabhaPratiAngula)>1e-9)throw new Error('Source star calculation requires whole pratyangula palabha');
 const ayanamshaVikala=v(day.ayanamsha.degrees),elapsedDayPala=day.dayNight.dayPala,nightLengthPala=day.dayNight.nightPala;
 const sunVikala=mod(v(day.grahas.surya.deg)+Math.trunc(day.grahas.surya.speedVikala*elapsedDayPala/DAY));
 const events=Object.fromEntries(['rise','meridian','set'].map(event=>{
   const calculated=starNightFromDhruvaKhemraj({name,palabhaPratiAngula,ayanamshaVikala,sunVikala,event,nightLengthPala});
   return [event,{...calculated,nightElapsedPala:calculated.withinSuppliedNight?calculated.elapsedCandidate.elapsedPala:null}];
 }));
 return {source:'grahalaghava-khemraj-1925',scope:'rule-derived source-night candidates, no civil date or actual sky visibility',
   name,day,elapsedDayPala,nightLengthPala,palabhaPratiAngula,ayanamshaVikala,sunVikala,events};
}
