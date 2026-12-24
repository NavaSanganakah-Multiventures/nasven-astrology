// Original Khemraj 1925 pp149–150 shloka 15, pp145–149 shara/kranti.
// An explicit panchanga event-day state and signed daily movements are inputs.
import {assertInteger} from '../core/validate.mjs';
import {shighraPhala} from '../panchatara/shighra.mjs';
import {lastShighraPositionKhemraj} from '../panchatara/gati-khemraj.mjs';
import {astodayaMandaFromEventKhemraj} from '../astodaya/planet-khemraj.mjs';
import {taraKrantiKhemraj} from './tara-kranti-khemraj.mjs';
const C=1296000;
const mod=n=>((n%C)+C)%C;

/** Move the known event-day corrected planet and second centre to a target
 * source day, calculate the new full second shighra phala, reverse it to
 * obtain manda-sphuta, then calculate shara/kranti. Inner planets require
 * the target day's independently known mean shighra centre for their pata;
 * it is not the moved second centre. No inferred centre speed or civil date.
 */
export function astodayaEventKrantiKhemraj(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 const keys=['planet','shaka','eventTrueVikala','eventSecondCenterVikala','signedGrahaSpeedVikala','signedCenterSpeedVikala','signedDays','targetMeanShighraCenterVikala'];
 for(const k of Object.keys(input))if(!keys.includes(k))throw new Error('Unsupported input: '+k);
 const {planet,shaka,eventTrueVikala,eventSecondCenterVikala,signedGrahaSpeedVikala,signedCenterSpeedVikala,signedDays,targetMeanShighraCenterVikala}=input;
 if(!['mangala','budha','guru','shukra','shani'].includes(planet))throw new Error('planet must be one of five tara');
 assertInteger('shaka',shaka,{min:0});
 for(const [k,n] of Object.entries({eventTrueVikala,eventSecondCenterVikala}))assertInteger(k,n,{min:0,max:C-1});
 for(const [k,n] of Object.entries({signedGrahaSpeedVikala,signedCenterSpeedVikala,signedDays}))assertInteger(k,n,{min:-Number.MAX_SAFE_INTEGER,max:Number.MAX_SAFE_INTEGER});
 const inner=['budha','shukra'].includes(planet);
 if(inner)assertInteger('targetMeanShighraCenterVikala',targetMeanShighraCenterVikala,{min:0,max:C-1});
 else if(Object.hasOwn(input,'targetMeanShighraCenterVikala'))throw new Error('targetMeanShighraCenterVikala applies only to Budha/Shukra');
 // Check product and sum exactly before passing operands to the Number-based helper.
 const max=BigInt(Number.MAX_SAFE_INTEGER);
 const checkedMove=(position,speed)=>{
   const movement=BigInt(speed)*BigInt(signedDays), moved=BigInt(position)+movement;
   if(movement>max||movement< -max||moved>max||moved< -max)
     throw new Error('Source movement exceeds safe integer vikala');
   return Number(moved);
 };
 const centerMoved=checkedMove(eventSecondCenterVikala,signedCenterSpeedVikala);
 checkedMove(eventTrueVikala,signedGrahaSpeedVikala);
 const secondCenterVikala=mod(centerMoved);
 // p150 reverses the full second shighra. It does not demonstrate how
 // p49's separate final position correction is removed in its last sector.
 if(lastShighraPositionKhemraj(planet,secondCenterVikala/3600)!==0)
   throw new Error('p49 special position correction reversal not independently verified');
 const phala=shighraPhala(planet,secondCenterVikala/3600);
 const signedSecondShighraPhalaVikala=Math.trunc(phala.phala*3600)||0;
 const moved=astodayaMandaFromEventKhemraj({eventTrueVikala,eventSecondCenterVikala,signedGrahaSpeedVikala,signedCenterSpeedVikala,signedDays,signedSecondShighraPhalaVikala});
 const geometry=taraKrantiKhemraj({planet,shaka,mandaVikala:moved.mandaVikala,spashtaVikala:moved.trueVikala,secondCenterVikala:moved.secondCenterVikala,
   ...(inner?{meanShighraCenterVikala:targetMeanShighraCenterVikala}:{})});
 return {source:'grahalaghava-khemraj-1925',scope:'p150 explicit event-day movement and reverse shighra; rule-derived, not independent printed timed example',
   planet,signedDays,signedSecondShighraPhalaVikala,...moved,geometry};
}
