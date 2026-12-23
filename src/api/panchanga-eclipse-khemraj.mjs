// 1925 Khemraj pp127–133, method comparison with established source limbs.
import {assertInteger} from '../core/validate.mjs';
import {panchangaLunarGrasaKhemraj,panchangaLunarBimbaKhemraj,panchangaSolarGrasaKhemraj,panchangaSolarBimbaKhemraj} from '../panchanga/eclipse-khemraj.mjs';
const CIRCLE=1296000;
function validateKeys(input,required,optional=[]){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 for(const k of Object.keys(input))if(!required.includes(k)&&!optional.includes(k))throw new Error('Unsupported input: '+k);
 for(const k of required)if(!Object.hasOwn(input,k))throw new Error('Missing required input: '+k);
}
function duration(name,value){
 if(Number.isSafeInteger(value)){assertInteger(name,value,{min:1});return {totalPala:value,source:'stated duration'};}
 validateKeys(value,['elapsedPala','remainingPala']);
 const {elapsedPala,remainingPala}=value;
 for(const [k,x] of Object.entries({elapsedPala,remainingPala}))assertInteger(`${name}.${k}`,x,{min:0,max:Number.MAX_SAFE_INTEGER});
 const totalPala=elapsedPala+remainingPala;
 assertInteger(`${name}.totalPala`,totalPala,{min:1,max:Number.MAX_SAFE_INTEGER});
 return {totalPala,elapsedPala,remainingPala,source:'elapsed plus remaining'};
}
/** Compare the source's two independent approximate tithi/nakshatra methods.
 * Explicitly supplied established source duration or elapsed+remaining pair.
 * No civil-date conversion, contact search or eclipse visibility.
 */
export function panchangaEclipseKhemraj(input){
 validateKeys(input,['phase','sunVikala','tithi','nakshatra'],['nodeVikala','correctedNataVikala']);
 const {phase,sunVikala,nodeVikala,tithi,nakshatra,correctedNataVikala}=input;
 if(!['purnima','amavasya'].includes(phase))throw new Error('phase must be purnima or amavasya');
 assertInteger('sunVikala',sunVikala,{min:0,max:CIRCLE-1});
 const tithiDuration=duration('tithi',tithi),nakshatraDuration=duration('nakshatra',nakshatra);
 let vyangyaVikala=null;
 if(phase==='purnima'){
  if(Object.hasOwn(input,'correctedNataVikala'))throw new Error('correctedNataVikala applies only to amavasya');
  if(!Object.hasOwn(input,'nodeVikala'))throw new Error('Missing required input: nodeVikala');
  assertInteger('nodeVikala',nodeVikala,{min:0,max:CIRCLE-1});
  // p127 Sun minus Rahu; no fabricated elapsed/remaining split for stated totals.
  vyangyaVikala=((sunVikala-nodeVikala)%CIRCLE+CIRCLE)%CIRCLE;
 }else{
  if(Object.hasOwn(input,'nodeVikala'))throw new Error('nodeVikala not used by the solar corrected-nata rule');
  if(!Object.hasOwn(input,'correctedNataVikala'))throw new Error('Missing required input: correctedNataVikala');
  assertInteger('correctedNataVikala',correctedNataVikala,{min:0,max:CIRCLE/2});
 }
 const methods={};
 for(const [method,d] of Object.entries({tithi:tithiDuration,nakshatra:nakshatraDuration})){
  const durationPala=d.totalPala;
  methods[method]=phase==='purnima'?{
    duration:d,grasa:panchangaLunarGrasaKhemraj({durationPala,vyangyaVikala,method}),
    bimba:panchangaLunarBimbaKhemraj({durationPala,sunVikala,method})
  }:{duration:d,grasa:panchangaSolarGrasaKhemraj({durationPala,correctedNataVikala,method})};
 }
 const solarBimba=phase==='amavasya'?panchangaSolarBimbaKhemraj(sunVikala):null;
 return {source:'grahalaghava-khemraj-1925',scope:'panchanga input, two source approximate magnitude methods; no visibility/contact prediction',
  phase,sunVikala,vyangyaVikala,correctedNataVikala:phase==='amavasya'?correctedNataVikala:null,methods,solarBimba};
}
