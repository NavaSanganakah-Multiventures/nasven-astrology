// Original 1925 Khemraj, printed pp3–6 (PDF19–22), shlokas 4–5.
// Separate from earlier mixed-edition and Gregorian anchor compatibility paths.
import {assertInteger} from './validate.mjs';

const VARAS=Object.freeze(['सोमवार','मंगलवार','बुधवार','गुरुवार','शुक्रवार','शनिवार','रविवार']);
const EPOCH=1442;
function integer(label,n,min,max){
  assertInteger(label,n,{min,max});
  if(!Number.isSafeInteger(n))throw new Error(`${label} must be a safe integer`);
  return n;
}

/**
 * Post-Shaka1442 lunar-date ahargana. Printed p5 specifies an intercalary-month
 * adjustment when the raw count includes a later adhika month or misses an elapsed one.
 * The caller supplies that known calendar fact; this does not determine lunar months from Gregorian dates.
 * @param {{shaka:number,gataMasa:number,gataTithi:number,adhikaAdjustment:number,expectedVaraIndex?:number}} input Elapsed Chaitradi months (0–11), elapsed tithi (0–29), source-known adjustment −1/0/+1 and independently known weekday (Monday=0) if available.
 * @returns {object} Intermediate cycle/month/day counts, uncorrected and possibly corrected ahargana, weekday and match status; never adjust by more than one day.
 */
export function aharganaKhemraj({shaka,gataMasa,gataTithi,adhikaAdjustment,expectedVaraIndex}={}){
  // Arithmetic bound ensures all intermediates below are exactly represented as integers.
  integer('shaka',shaka,EPOCH,Math.floor(Number.MAX_SAFE_INTEGER/100));
  integer('gataMasa',gataMasa,0,11);
  integer('gataTithi',gataTithi,0,29);
  integer('adhikaAdjustment',adhikaAdjustment,-1,1);
  if(expectedVaraIndex!==undefined)integer('expectedVaraIndex',expectedVaraIndex,0,6);

  const years=shaka-EPOCH;
  const chakra=Math.floor(years/11),shesha=years%11;
  const madhyamaMasagana=shesha*12+gataMasa;
  const adhimasaRaw=Math.floor((madhyamaMasagana+2*chakra+10)/33);
  const adhimasa=adhimasaRaw+adhikaAdjustment;
  if(adhimasa<0)throw new Error('adhikaAdjustment would make adhika months negative');
  const masagana=madhyamaMasagana+adhimasa;
  const chakraShadamsa=Math.floor(chakra/6);
  const madhyamaAhargana=30*masagana+gataTithi+chakraShadamsa;
  const kshayaDina=Math.floor(madhyamaAhargana/64);
  const aharganaRaw=madhyamaAhargana-kshayaDina;
  const varaIndexRaw=(5*chakra+aharganaRaw)%7;

  let weekdayCorrection=0;
  if(expectedVaraIndex!==undefined){
    const diff=(expectedVaraIndex-varaIndexRaw+7)%7;
    if(diff===1)weekdayCorrection=1;
    else if(diff===6)weekdayCorrection=-1;
    else if(diff!==0)throw new Error('expected weekday cannot be reconciled by the printed ±1 day rule');
  }
  const ahargana=aharganaRaw+weekdayCorrection;
  if(ahargana<0)throw new Error('weekday correction would make ahargana negative');
  const varaIndex=(5*chakra+ahargana)%7;
  return {
    years,chakra,shesha,madhyamaMasagana,adhimasaRaw,adhikaAdjustment,adhimasa,masagana,
    chakraShadamsa,madhyamaAhargana,kshayaDina,aharganaRaw,varaIndexRaw,weekdayCorrection,
    ahargana,varaIndex,vara:VARAS[varaIndex],
    weekdayMatched:expectedVaraIndex===undefined?null:varaIndex===expectedVaraIndex
  };
}
