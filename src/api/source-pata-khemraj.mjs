// Original Khemraj 1925 pp183–196: approximate historical kranti-samya.
import {assertInteger} from '../core/validate.mjs';
import {PATA_KRANTI_PARTS,PATA_SHARA_PARTS,pataYogaThresholdsKhemraj,pataMeanTimeKhemraj,pataPossibilityKhemraj,pataSandhiKhemraj,pataDirectionKhemraj,pataSharaKhemraj,pataKrantiIndexKhemraj,pataCorrectedPartsKhemraj,pataMiddleFromPartsKhemraj,pataContactsKhemraj,pataMoonKhemraj} from '../pata/khemraj.mjs';
const DAY=3600,C=1296000,Q=C/4,H=C/2,STEP=18000;
function keys(input,required,optional=[]){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 for(const k of Object.keys(input))if(!required.includes(k)&&!optional.includes(k))throw new Error('Unsupported input: '+k);
 for(const k of required)if(!Object.hasOwn(input,k))throw new Error('Missing required input: '+k);
}
const quadrant=n=>Math.floor(n/Q);
const bhuj=n=>{const a=n%H;return Math.min(a,H-a);};
/** pp192–193 forward 18, then reverse 18. Begin at eshya index,
 * count backwards for odd-pada future/even-pada past, forwards otherwise.
 * Direction of first table follows ayana; reflected table reverses direction.
 * Exact quadrant boundaries are left unsupported (printed example is interior).
 */
function selectedParts(angle,state,table){
 if(angle%Q===0)throw new Error('Exact quadrant boundary requires explicit source selection');
 const pada=quadrant(angle)+1,odd=pada%2===1;
 const direction=(odd&&state==='future'||!odd&&state==='past')?-1:1;
 const index=Math.floor(bhuj(angle)/STEP);
 const cycle=[...table,...[...table].reverse()];
 const sign=angle<Q||angle>=3*Q?1:-1;
 const entries=Array.from({length:6},(_,i)=>{
  const effectiveIndex=(index+direction*i+36)%36;
  return {tableIndex:effectiveIndex,reflected:effectiveIndex>=18,value:cycle[effectiveIndex],sign:effectiveIndex>=18?-sign:sign};
 });
 return {pada,index,direction,entries,signedParts:entries.map(x=>x.value*x.sign||0)};
}
export function pataSelectedPartsKhemraj(input){
 keys(input,['sunSayanaVikala','sagarbhaVikala','state']);
 const {sunSayanaVikala,sagarbhaVikala,state}=input;
 for(const [k,n] of Object.entries({sunSayanaVikala,sagarbhaVikala}))assertInteger(k,n,{min:0,max:C-1});
 if(!['past','future'].includes(state))throw new Error('source state must be past or future');
 const kranti=selectedParts(sunSayanaVikala,state,PATA_KRANTI_PARTS),shara=selectedParts(sagarbhaVikala,state,PATA_SHARA_PARTS);
 const correctedPartsVikala=pataCorrectedPartsKhemraj({krantiParts:kranti.signedParts,signedSharaParts:shara.signedParts});
 return {kranti,shara,correctedPartsVikala};
}
/** Yoga threshold, mean interval, source possibility/sandhi, selected table,
 * midpoint and contacts. Given true sayana positions AT MEAN TIME,
 * not positions on an unrelated day. No dated Panchanga search or observation.
 */
export function sourcePataKhemraj(input){
 keys(input,['kind','ayanamshaVikala','nakshatraDurationPala','previousYogaEndPala','meanSunSayanaVikala','meanRahuSayanaVikala'],['comparisonMiddlePala']);
 const {kind,ayanamshaVikala,nakshatraDurationPala,previousYogaEndPala,meanSunSayanaVikala,meanRahuSayanaVikala}=input;
 if(!['vaidhriti','vyatipata'].includes(kind))throw new Error('invalid pata kind');
 assertInteger('ayanamshaVikala',ayanamshaVikala,{min:0,max:C-1});
 assertInteger('nakshatraDurationPala',nakshatraDurationPala,{min:1,max:2*DAY});
 assertInteger('previousYogaEndPala',previousYogaEndPala,{min:0,max:2*DAY});
 for(const [k,n] of Object.entries({meanSunSayanaVikala,meanRahuSayanaVikala}))assertInteger(k,n,{min:0,max:C-1});
 if(Object.hasOwn(input,'comparisonMiddlePala'))assertInteger('comparisonMiddlePala',input.comparisonMiddlePala,{min:-100*DAY,max:100*DAY});
 const thresholds=pataYogaThresholdsKhemraj(ayanamshaVikala);
 const yogaPala=kind==='vaidhriti'?thresholds.vaidhritiYogaPala:thresholds.vyatipataYogaPala;
 const mean=pataMeanTimeKhemraj({yogaFractionPala:yogaPala%DAY,nakshatraDurationPala,previousYogaEndPala});
 const poss=pataPossibilityKhemraj({sunVikala:meanSunSayanaVikala,rahuVikala:meanRahuSayanaVikala});
 const sandhi=poss.sourceState==='requiresSandhi'?pataSandhiKhemraj({sunVikala:meanSunSayanaVikala,sagarbhaVikala:poss.sagarbhaVikala,samePada:quadrant(meanSunSayanaVikala)%2===quadrant(poss.sagarbhaVikala)%2}):null;
 const common={source:'grahalaghava-khemraj-1925',scope:'historical kranti-samya from explicit source mean-time coordinates',kind,thresholds,yogaPala,mean,possibility:poss,sandhi};
 if(sandhi&&!sandhi.sourcePossible)return {...common,sourcePossible:false,contacts:null};
 const shara=pataSharaKhemraj({sunVikala:meanSunSayanaVikala,sagarbhaVikala:poss.sagarbhaVikala});
 const direction=pataDirectionKhemraj({sunVikala:meanSunSayanaVikala,sagarbhaVikala:poss.sagarbhaVikala,sharaVikala:shara.sharaVikala});
 const index=pataKrantiIndexKhemraj(meanSunSayanaVikala);
 const parts=pataSelectedPartsKhemraj({sunSayanaVikala:meanSunSayanaVikala,sagarbhaVikala:poss.sagarbhaVikala,state:direction.state});
 const next={...common,sourcePossible:true,shara,direction,index,parts,approximateMoon:pataMoonKhemraj({sunVikala:meanSunSayanaVikala,nakshatraDurationPala,kind})};
 // The printed worked traversal uses positive corrected parts. Preserve sign
 // and don't guess how to traverse mixed/nonpositive parts or extra three.
 if(parts.correctedPartsVikala.some(n=>n<=0))return {...next,contacts:null,unavailableReason:'nonpositive signed source parts'};
 let offset;
 try{
  offset=pataMiddleFromPartsKhemraj({partsVikala:parts.correctedPartsVikala,correctedSharaVikala:shara.correctedSharaVikala,sunRemainderVikala:index.remainderVikala,nakshatraDurationPala,future:direction.state==='future'});
 }catch(e){
  if(!(e instanceof Error)||!e.message.includes('additional three source parts required'))throw e;
  return {...next,contacts:null,unavailableReason:'additional three source parts required'};
 }
 const middlePala=mean.signedMeanPala+offset.signedMiddleOffsetPala;
 const contacts=pataContactsKhemraj({middlePala,halfDurationPala:offset.halfDurationPala});
 const comparisonContacts=input.comparisonMiddlePala===undefined?null:pataContactsKhemraj({middlePala:input.comparisonMiddlePala,halfDurationPala:offset.halfDurationPala});
 return {...next,offset,middlePala,contacts,comparisonContacts};
}
