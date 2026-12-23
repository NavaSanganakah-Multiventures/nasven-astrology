// Original 1925 Khemraj printed pp150–155. Historical source event refinement.
import {assertInteger} from '../core/validate.mjs';
import {charaKhanda} from '../core/akshansha.mjs';
import {udayaFromCharaKhandas} from '../triprashna/udaya.mjs';
import {astodayaDrikkarmaKhemraj,astodayaEventKalamshaKhemraj,astodayaEventIntervalKhemraj,correctedAstodayaThresholdKhemraj} from '../astodaya/planet-khemraj.mjs';
const C=1296000,S=108000,H=C/2;
const mod=n=>((n%C)+C)%C;
const sign=n=>Math.floor(n/S);
function check(input,keys){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 for(const k of Object.keys(input))if(!keys.includes(k))throw new Error('Unsupported input: '+k);
 for(const k of keys)if(!Object.hasOwn(input,k))throw new Error('Missing required input: '+k);
}
/** p153 Venus example: use the smaller and larger longitudes as temporary
 * Sun and lagna. For western events add half a circle to each. The verified
 * case is a single sayana sign; multi-sign/wrap cases need independent evidence.
 * p154 interval uses actual Sun (or its opposite) sign's rising duration.
 */
export function astodayaEventRefinementKhemraj(input){
 check(input,['planet','event','direction','afterSunset','planetVikala','sunVikala','ayanamshaVikala','palabhaPratiAngula','nataVikala','sharaPratiAngula','baseKalamshaVikala','planetSpeedVikala','sunSpeedVikala']);
 const {planet,event,direction,afterSunset,planetVikala,sunVikala,ayanamshaVikala,palabhaPratiAngula,nataVikala,sharaPratiAngula,baseKalamshaVikala,planetSpeedVikala,sunSpeedVikala}=input;
 if(!['mangala','budha','guru','shukra','shani','chandra'].includes(planet))throw new Error('Unsupported source planet');
 if(!['rise','set'].includes(event)||!['east','west'].includes(direction))throw new Error('Specify event and source direction');
 if(typeof afterSunset!=='boolean')throw new Error('afterSunset must be boolean');
 for(const [k,x] of Object.entries({planetVikala,sunVikala,ayanamshaVikala}))assertInteger(k,x,{min:0,max:C-1});
 assertInteger('palabhaPratiAngula',palabhaPratiAngula,{min:0,max:Number.MAX_SAFE_INTEGER});
 const maxSafeShara=Math.floor(Number.MAX_SAFE_INTEGER/(93*3600));
 assertInteger('sharaPratiAngula',sharaPratiAngula,{min:-maxSafeShara,max:maxSafeShara});
 assertInteger('baseKalamshaVikala',baseKalamshaVikala,{min:0,max:S});
 assertInteger('planetSpeedVikala',planetSpeedVikala,{min:-S,max:S});
 assertInteger('sunSpeedVikala',sunSpeedVikala,{min:1,max:S});
 const drikkarma=astodayaDrikkarmaKhemraj({planetVikala,nataVikala,sharaPratiAngula,afterSunset});
 const corrected=drikkarma.correctedPlanetVikala;
 const shift=ayanamshaVikala+(direction==='west'?H:0);
 const lower=mod(Math.min(corrected,sunVikala)+shift),upper=mod(Math.max(corrected,sunVikala)+shift);
 if(sign(lower)!==sign(upper)||upper<lower||Math.abs(corrected-sunVikala)>=H)throw new Error('Only independently supported same-sign non-wrapping event interval');
 const charaKhandas=charaKhanda(palabhaPratiAngula/60).map(k=>Math.floor(k.angula+k.vikala/60));
 const udaya=udayaFromCharaKhandas(charaKhandas);
 const eventUdayaPala=udaya[sign(lower)],sunUdayaPala=udaya[sign(mod(sunVikala+shift))];
 const ishtaPala=Math.floor((upper-lower)*eventUdayaPala/S);
 const correctedThreshold=planet==='chandra'||planet==='shukra';
 // p154 western shift is explicit for time; p155 does not establish
 // which rising duration to use if raw/corrected signs diverge, or west.
 // Only the east same-sign threshold is independently demonstrated.
 const planetSayanaSign=sign(mod(planetVikala+ayanamshaVikala));
 if(correctedThreshold&&(direction==='west'||planetSayanaSign!==sign(mod(corrected+ayanamshaVikala))))
  throw new Error('Moon/Venus threshold requires independently supported eastern same-sign correction');
 const threshold=correctedThreshold?correctedAstodayaThresholdKhemraj({planet,baseKalamshaVikala,
   udayaPala:udaya[planetSayanaSign],signedDrikkarmaVikala:drikkarma.signedDrikkarmaVikala}):null;
 const thresholdVikala=threshold?.wholeKalaVikala??baseKalamshaVikala;
 const kalamsha=astodayaEventKalamshaKhemraj({ishtaPala,thresholdVikala,event});
 const interval=astodayaEventIntervalKhemraj({differenceVikala:kalamsha.deltaVikala,udayaPala:sunUdayaPala,planetSpeedVikala,sunSpeedVikala});
 return {source:'grahalaghava-khemraj-1925',scope:'same-sign historical event refinement, explicit nata/shara/base threshold; not civil date or visibility',
  drikkarma,lowerSayanaVikala:lower,upperSayanaVikala:upper,charaKhandas,udaya,eventUdayaPala,sunUdayaPala,ishtaPala,
  threshold,thresholdVikala,kalamsha,interval};
}
