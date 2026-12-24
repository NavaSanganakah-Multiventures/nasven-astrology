// Original Khemraj 1925 pp178–183: bimba, conjunction interval, and shara at yuti.
import {aharganaKhemraj} from '../core/ahargana-khemraj.mjs';
import {panchataraKhemraj} from './panchatara-khemraj.mjs';
import {taraShighraKarnaKhemraj} from '../astodaya/planet-khemraj.mjs';
import {assertInteger} from '../core/validate.mjs';
import {grahaYutiBimbaKhemraj,grahaYutiTimeKhemraj,grahaYutiSeparationKhemraj} from '../grahayuti/khemraj.mjs';
const C=1296000,H=C/2;
const TARA=['mangala','budha','guru','shukra','shani'];
function keys(input,required,optional=[]){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 for(const k of Object.keys(input))if(!required.includes(k)&&!optional.includes(k))throw new Error('Unsupported input: '+k);
 for(const k of required)if(!Object.hasOwn(input,k))throw new Error('Missing required input: '+k);
}
function graha(g){
 keys(g,['planet','spashtaVikala','signedDailySpeedVikala','shighraKarnaVikala']);
 if(!TARA.includes(g.planet))throw new Error('Five tara grahas only');
 assertInteger('spashtaVikala',g.spashtaVikala,{min:0,max:C-1});
 assertInteger('signedDailySpeedVikala',g.signedDailySpeedVikala,{min:-C,max:C});
 assertInteger('shighraKarnaVikala',g.shighraKarnaVikala,{min:1,max:C-1});
 const bimba=grahaYutiBimbaKhemraj(g);
 if(bimba.bimbaPratiAngula<=0)throw new Error('Source bimba must be positive');
 return {...g,bimba};
}
/** The source day longitudes/speeds and karna establish an estimated yuti.
 * Only explicitly supplied shara at the moved yuti positions is accepted
 * for the traditional disk comparison; never reuse an initial-day shara.
 * No actual observed conjunction, closest approach or civil date is claimed.
 */
export function sourceGrahaYutiKhemraj(input){
 keys(input,['first','second'],['sharaAtYuti']);
 const first=graha(input.first),second=graha(input.second);
 if(first.planet===second.planet)throw new Error('Two distinct tara grahas required');
 if(Math.abs(first.spashtaVikala-second.spashtaVikala)===H)throw new Error('Opposite positions have an ambiguous shortest interval');
 const timing=grahaYutiTimeKhemraj({firstVikala:first.spashtaVikala,secondVikala:second.spashtaVikala,firstSpeedVikala:first.signedDailySpeedVikala,secondSpeedVikala:second.signedDailySpeedVikala});
 const sourceModel='whole pala, signed linear daily motion, whole vikala displacement';
 let separation=null;
 if(Object.hasOwn(input,'sharaAtYuti')){
  keys(input.sharaAtYuti,['firstSharaPratiAngula','secondSharaPratiAngula']);
  if(timing.signedIntervalPala===null)throw new Error('No unique source yuti interval for shara comparison');
  for(const [k,n] of Object.entries(input.sharaAtYuti))assertInteger(k,n,{min:-Math.floor(Number.MAX_SAFE_INTEGER/2),max:Math.floor(Number.MAX_SAFE_INTEGER/2)});
  separation=grahaYutiSeparationKhemraj({...input.sharaAtYuti,firstBimbaPratiAngula:first.bimba.bimbaPratiAngula,secondBimbaPratiAngula:second.bimba.bimbaPratiAngula});
 }
 return {source:'grahalaghava-khemraj-1925',sourceModel,first,second,timing,separation,
  guruBimbaDivisorBasis:first.planet==='guru'||second.planet==='guru'?'printed table 16; verse/prose 6 disputed':null};
}

/** Compute the initial positions and karna from explicit original ahargana/chakra.
 * Comparison karna values are a separate source-print evaluation and never
 * replace the computed karna. Shara is independent yuti-time source input.
 */
export function sourceCountGrahaYutiKhemraj(input){
 keys(input,['ahargana','chakra','firstPlanet','secondPlanet'],['sharaAtYuti','comparisonKarna']);
 const {ahargana,chakra,firstPlanet,secondPlanet}=input;
 if(!TARA.includes(firstPlanet)||!TARA.includes(secondPlanet)||firstPlanet===secondPlanet)throw new Error('Two distinct tara grahas required');
 const tara=panchataraKhemraj({ahargana,chakra});
 const point=planet=>{
  const p=tara.planets[planet];
  const karna=taraShighraKarnaKhemraj({planet,secondCenterVikala:Math.round(p.chain.kendra2*3600)%C});
  return {planet,spashtaVikala:Math.round(p.deg*3600)%C,signedDailySpeedVikala:p.speed.speedVikala,shighraKarnaVikala:karna.karnaVikala};
 };
 const first=point(firstPlanet),second=point(secondPlanet);
 const shara=Object.hasOwn(input,'sharaAtYuti')?{sharaAtYuti:input.sharaAtYuti}:{};
 const computed=sourceGrahaYutiKhemraj({first,second,...shara});
 let comparison=null;
 if(Object.hasOwn(input,'comparisonKarna')){
  keys(input.comparisonKarna,['firstKarnaVikala','secondKarnaVikala']);
  comparison=sourceGrahaYutiKhemraj({first:{...first,shighraKarnaVikala:input.comparisonKarna.firstKarnaVikala},second:{...second,shighraKarnaVikala:input.comparisonKarna.secondKarnaVikala},...shara});
 }
 return {source:'grahalaghava-khemraj-1925',ahargana,chakra,sunMean:tara.sunMean,
  firstStages:tara.planets[firstPlanet],secondStages:tara.planets[secondPlanet],computed,comparison};
}

/** Source lunar coordinates with independent weekday -> source-count yuti.
 * No Gregorian conversion or inferred intercalation is performed.
 */
export function sourceLunarDateGrahaYutiKhemraj(input){
 keys(input,['sourceDate','firstPlanet','secondPlanet'],['sharaAtYuti','comparisonKarna']);
 keys(input.sourceDate,['shaka','gataMasa','gataTithi','adhikaAdjustment','expectedVaraIndex']);
 const {sourceDate,...rest}=input;
 const day=aharganaKhemraj(sourceDate);
 if(!day.weekdayMatched)throw new Error('Source weekday does not match');
 return {day,...sourceCountGrahaYutiKhemraj({...rest,ahargana:day.ahargana,chakra:day.chakra})};
}
