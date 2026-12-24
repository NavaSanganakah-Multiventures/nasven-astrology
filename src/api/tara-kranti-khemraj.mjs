// Original 1925 Khemraj pp144–149: source graha shara/kranti pathway.
import {assertInteger} from '../core/validate.mjs';
import {astodayaPataKhemraj} from '../astodaya/khemraj.mjs';
import {taraShighraKarnaKhemraj,taraSharaKhemraj,taraTrueKrantiKhemraj} from '../astodaya/planet-khemraj.mjs';
import {krantiKhemraj} from '../triprashna/kranti-khemraj.mjs';
import {calculateAyanamshaKhemraj} from './ayanamsha-khemraj.mjs';
const CIRCLE=1296000;
const mod=n=>((n%CIRCLE)+CIRCLE)%CIRCLE;
const vKranti=angle=>Math.round(krantiKhemraj(angle/3600).deg*3600);
/** Compose p144 pata, p145–146 karna, p147 node-reduced bare kranti/shara,
 * p148–149 sayana kranti. Known source graha positions and centres required.
 * A separately supplied printed karna produces a comparison only, never a
 * replacement of the calculated result. Mean and second shighra centres differ.
 */
export function taraKrantiKhemraj(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 const keys=['planet','shaka','mandaVikala','spashtaVikala','secondCenterVikala','meanShighraCenterVikala','comparisonKarnaVikala'];
 for(const k of Object.keys(input))if(!keys.includes(k))throw new Error('Unsupported input: '+k);
 const {planet,shaka,mandaVikala,spashtaVikala,secondCenterVikala,meanShighraCenterVikala,comparisonKarnaVikala}=input;
 if(!['mangala','budha','guru','shukra','shani'].includes(planet))throw new Error('planet must be one of the five tara grahas');
 if(!Number.isSafeInteger(shaka))throw new Error('shaka must be a safe integer');
 for(const [k,n] of Object.entries({mandaVikala,spashtaVikala,secondCenterVikala}))assertInteger(k,n,{min:0,max:CIRCLE-1});
 const inner=['budha','shukra'].includes(planet);
 if(inner)assertInteger('meanShighraCenterVikala',meanShighraCenterVikala,{min:0,max:CIRCLE-1});
 else if(Object.hasOwn(input,'meanShighraCenterVikala'))throw new Error('meanShighraCenterVikala applies to Budha or Shukra');
 if(Object.hasOwn(input,'comparisonKarnaVikala'))assertInteger('comparisonKarnaVikala',comparisonKarnaVikala,{min:1,max:CIRCLE-1});
 const ayanamsha=calculateAyanamshaKhemraj({shaka});
 const pataVikala=astodayaPataKhemraj(planet,{shighraCenterVikala:meanShighraCenterVikala});
 const nodeReducedVikala=mod(mandaVikala-pataVikala);
 // Text explicitly forbids adding ayanamsha to the node-reduced graha.
 const nodeReducedKrantiVikala=vKranti(nodeReducedVikala);
 const karna=taraShighraKarnaKhemraj({planet,secondCenterVikala});
 const sayanaVikala=mod(spashtaVikala+Math.round(ayanamsha.degrees*3600));
 const sayanaKrantiVikala=vKranti(sayanaVikala);
 const calc=karnaVikala=>{
  const signedSharaPratiAngula=taraSharaKhemraj({planet,nodeReducedKrantiVikala,karnaVikala});
  return {karnaVikala,signedSharaPratiAngula,trueKrantiVikala:taraTrueKrantiKhemraj({sayanaKrantiVikala,signedSharaPratiAngula})};
 };
 return {source:'grahalaghava-khemraj-1925',scope:'known source planet values to astodaya shara and kranti, not observed declination or visibility',
  planet,ayanamsha,pataVikala,nodeReducedVikala,nodeReducedKrantiVikala,karnaPhalaVikala:karna.phalaVikala,sayanaVikala,sayanaKrantiVikala,
  computed:calc(karna.karnaVikala),comparison:comparisonKarnaVikala===undefined?null:calc(comparisonKarnaVikala)};
}
