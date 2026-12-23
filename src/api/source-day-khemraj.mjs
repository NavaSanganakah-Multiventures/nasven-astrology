// Source lunar-date orchestration, original Khemraj 1925.
// Does not claim a Gregorian birth-time, location-specific nine-graha solution.
import {aharganaKhemraj} from '../core/ahargana-khemraj.mjs';
import {raviChandraPanchangaKhemraj} from './ravi-chandra-panchanga-khemraj.mjs';
import {panchataraKhemraj} from './panchatara-khemraj.mjs';
import {rahuKhemraj} from './rahu-khemraj.mjs';

const INPUTS=new Set(['shaka','gataMasa','gataTithi','adhikaAdjustment','expectedVaraIndex','measuredPalabha','signedYojana']);
const TARA=['mangala','budha','guru','shukra','shani'];
function point(entry,reference){
  return {deg:entry.deg,dms:entry.dms,
    speedVikala:entry.speed.speedVikala,speedDeg:entry.speed.speedDeg,
    reference};
}

/**
 * Source lunar coordinates -> source ahargana/weekday -> Sun, Moon, five Tara,
 * and Rahu plus derived opposite Ketu. All source-specific methods remain traceable.
 * @param {{shaka:number,gataMasa:number,gataTithi:number,adhikaAdjustment:number,expectedVaraIndex?:number,measuredPalabha:number,signedYojana:number}} input Known post-Shaka1442 source lunar date, known intercalation adjustment, optionally independent weekday, measured northern shadow and signed source east/west yojana.
 * @returns {object} Day calculation, four Panchanga limbs, day/night, ayanamsha, reference-tagged grahas and underlying stages.
 * Tara/node longitudes use the book reference rather than a verified common local civil birth instant.
 */
export function sourceDayKhemraj(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
  for(const key of Object.keys(input))if(!INPUTS.has(key))throw new Error(`Unsupported input: ${key}`);
  const {shaka,gataMasa,gataTithi,adhikaAdjustment,expectedVaraIndex,measuredPalabha,signedYojana}=input;
  const day=aharganaKhemraj({shaka,gataMasa,gataTithi,adhikaAdjustment,expectedVaraIndex});
  const sourceCounts={ahargana:day.ahargana,chakra:day.chakra};
  const luminaries=raviChandraPanchangaKhemraj({...sourceCounts,shaka,measuredPalabha,signedYojana});
  const tara=panchataraKhemraj(sourceCounts);
  const node=rahuKhemraj(sourceCounts);
  const grahas={
    surya:point(luminaries.sun,'source local sunrise with chara'),
    chandra:point(luminaries.moon,'source local sunrise with triphala and manda')
  };
  for(const name of TARA)grahas[name]=point(tara.planets[name],'book reference, no separate local ishta correction');
  grahas.rahu={...node.rahu,reference:'book mean Rahu reference'};
  grahas.ketu={...node.ketu,reference:'derived opposite source Rahu'};
  return {
    source:'grahalaghava-khemraj-1925',
    scope:'source lunar day; not a common local civil birth instant',
    weekdayChecked:day.weekdayMatched===true,
    day,ayanamsha:luminaries.ayanamsha,dayNight:luminaries.dayNight,
    panchanga:{...luminaries.panchanga,vara:day.vara,varaIndex:day.varaIndex,weekdayMatched:day.weekdayMatched},
    grahas,stages:{luminaries,tara,node}
  };
}
