// Khemraj 1925 printed p13 (PDF29), shloka 11. Full vikala division,
// original dhruva (printed p8/PDF24) and kshepaka (printed p9/PDF25).
// Existing historic table aliases contain these same independently checked values.
// No osculating/modern true-node model.
import {assertInteger} from '../core/validate.mjs';
import {degreesToDms} from '../core/units.mjs';
import {dhruva} from '../madhyamadhikara/dhruva.mjs';
import {kshepaka} from '../madhyamadhikara/kshepaka.mjs';
import {DAILY_GATI_VIKALA} from '../madhyamadhikara/daily-gati.mjs';

const V=3600,CIRCLE=360*V;
const mod=(n,m)=>((n%m)+m)%m;
const asVikala=({rashi,amsha,kala,vikala})=>rashi*30*V+amsha*V+kala*60+vikala;
const angle=n=>({vikala:n,deg:n/V,dms:degreesToDms(n/V)});
function integer(label,n,max){
  assertInteger(label,n,{min:0,max});
  if(!Number.isSafeInteger(n))throw new Error(`${label} must be a safe integer`);
}

/**
 * Original p13 Rahu from verified ahargana and chakra; p17–18 printed daily motion.
 * @param {{ahargana:number,chakra:number}} input Source nonnegative integer day/cycle counts.
 * @returns {object} All source intermediate values in whole vikala, Rahu, and explicitly derived opposite Ketu.
 * Not a modern true-node calculation or a date/clock-time solver.
 */
export function rahuKhemraj(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
  for(const key of Object.keys(input))if(key!=='ahargana'&&key!=='chakra')throw new Error(`Unsupported input: ${key}`);
  const {ahargana,chakra}=input;
  // The two integer products and their sum stay in safe integer arithmetic.
  integer('ahargana',ahargana,Math.floor(Number.MAX_SAFE_INTEGER/V));
  integer('chakra',chakra,Math.floor(Number.MAX_SAFE_INTEGER/CIRCLE));
  const amshaPartVikala=Math.floor(ahargana*V/19);
  const kalaPartVikala=Math.floor(ahargana*60/45);
  const sumVikala=amshaPartVikala+kalaPartVikala;
  const bornVikala=mod(-sumVikala,CIRCLE);
  const dhruvaVikala=asVikala(dhruva('rahu'));
  const dhruvaCycleVikala=mod(dhruvaVikala*chakra,CIRCLE);
  const afterDhruvaVikala=mod(bornVikala-dhruvaCycleVikala,CIRCLE);
  const kshepakaVikala=asVikala(kshepaka('rahu','khemraj'));
  const rahuVikala=mod(afterDhruvaVikala+kshepakaVikala,CIRCLE);
  const speedVikala=DAILY_GATI_VIKALA.rahu;
  return {
    source:'grahalaghava-khemraj-1925',ahargana,chakra,
    amshaPartVikala,kalaPartVikala,sumVikala,born:angle(bornVikala),
    dhruva:angle(dhruvaVikala),dhruvaCycle:angle(dhruvaCycleVikala),
    afterDhruva:angle(afterDhruvaVikala),kshepaka:angle(kshepakaVikala),
    rahu:{...angle(rahuVikala),speedVikala,speedDeg:speedVikala/V,retrograde:true},
    ketu:{...angle(mod(rahuVikala+CIRCLE/2,CIRCLE)),derived:'opposite Rahu; not an independent printed example',speedVikala,speedDeg:speedVikala/V,retrograde:true}
  };
}
