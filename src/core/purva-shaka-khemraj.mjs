// Khemraj 1925 printed pp207–209 (PDF223–225), Purvashakad-ahargana, shlokas1–3.
// Backward epoch arithmetic separate from post-Shaka1442 and Gregorian date path.
import {assertInteger} from './validate.mjs';
import {madhyamaSuryaBudhaShukra} from '../madhyamadhikara/surya-budha-shukra.mjs';
const CIRCLE=1296000;
const VARAS=['सोमवार','मंगलवार','बुधवार','गुरुवार','शुक्रवार','शनिवार','रविवार'];
const mod=(n,m)=>((n%m)+m)%m;
function check(n,label='source calculation'){if(!Number.isSafeInteger(n))throw new Error(`${label} must be safe integer`);return n;}
function i(label,n,min,max){assertInteger(label,n,{min,max});return check(n,label);}
/** pp207–209 shlokas1–2, backward count from Shaka1442. Inputs: elapsed lunar month and tithi.
 * Exact-cycle negative remaining-month case unverified in source; reject rather than invent borrowing.
 */
export function purvaShakaAharganaKhemraj({shaka,gataMasa,gataTithi}={}){
 i('shaka',shaka,0,1441);i('gataMasa',gataMasa,0,11);i('gataTithi',gataTithi,0,29);
 const years=1442-shaka,chakra=Math.floor(years/11),shesha=years%11;
 const madhyamaMasagana=shesha*12-gataMasa;
 if(madhyamaMasagana<0)throw new Error('exact-cycle negative remaining months: source rollover not yet verified');
 const adhikaMasa=Math.floor((madhyamaMasagana+2*chakra+24)/33);
 const masagana=madhyamaMasagana+adhikaMasa;
 const madhyamaAhargana=masagana*30-gataTithi+Math.floor(chakra/6);
 if(madhyamaAhargana<0)throw new Error('negative backward day count outside verified source case');
 const kshayaDina=Math.floor(madhyamaAhargana/64),ahargana=madhyamaAhargana-kshayaDina;
 const varaIndex=mod(chakra*5+ahargana,7);
 return {years,chakra,shesha,madhyamaMasagana,adhikaMasa,masagana,madhyamaAhargana,kshayaDina,ahargana,varaIndex,vara:VARAS[varaIndex]};
}
/** p209 shloka3: source dhruva×chakra + kshepaka − aharganotpanna graha, then normalized.
 * All angles in normalized integer vikala, no implicit modern constants; correct source values supplied explicitly.
 */
export function purvaShakaMadhyamaKhemraj({chakra,dhruvaVikala,kshepakaVikala,aharganotpannaVikala}={}){
 i('chakra',chakra,0);i('dhruvaVikala',dhruvaVikala,0,CIRCLE-1);i('kshepakaVikala',kshepakaVikala,0,CIRCLE-1);i('aharganotpannaVikala',aharganotpannaVikala,0,CIRCLE-1);
 const dhruvaChakraVikala=check(chakra*dhruvaVikala);
 const originVikala=mod(check(dhruvaChakraVikala+kshepakaVikala),CIRCLE);
 const grahaVikala=mod(check(originVikala-aharganotpannaVikala),CIRCLE);
 return {dhruvaChakraVikala,originVikala,grahaVikala};
}
/** p209 actual Sun example: source dhruva0|1|49|11 and kshepaka11|19|41|0. */
export function purvaShakaSuryaKhemraj({shaka,gataMasa,gataTithi}={}){
 const day=purvaShakaAharganaKhemraj({shaka,gataMasa,gataTithi});
 // Source pp10–11 verified aharganotpanna Sun helper; convert to full vikala then remove complete revolutions.
 const aharganotpannaVikala=mod(check(Math.round(madhyamaSuryaBudhaShukra(day.ahargana).totalDeg*3600)),CIRCLE);
 const r=purvaShakaMadhyamaKhemraj({chakra:day.chakra,dhruvaVikala:3600+49*60+11,kshepakaVikala:11*108000+19*3600+41*60,aharganotpannaVikala});
 return {...day,aharganotpannaVikala,...r};
}
