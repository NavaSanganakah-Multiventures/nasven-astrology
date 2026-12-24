// Composition of explicit source day and ishta APIs; no civil-clock conversion.
import {ishtaLuminariesKhemraj,ishtaCountLuminariesKhemraj} from './ishta-luminaries-khemraj.mjs';
import {ishtaPanchataraKhemraj} from './ishta-panchatara-khemraj.mjs';
import {ishtaLagnaKhemraj} from './ishta-lagna-khemraj.mjs';

const point=(entry,reference)=>({deg:entry.deg,dms:entry.dms,
  speedVikala:entry.speed.speedVikala,speedDeg:entry.speed.speedDeg,reference});

/**
 * Original Khemraj source lunar day plus explicitly established elapsed pala.
 * Composes the p84 whole-chara luminary method, p80–81/general mean Tara
 * movement and p57–61 lagna. Source reference tags remain distinct; this
 * is not an independently validated common local Gregorian birth timestamp.
 */
export function ishtaDayKhemraj(input){
  return composeIshtaDay(input,ishtaLuminariesKhemraj);
}
/** Same integrated nine grahas from explicitly established source day counts. */
export function ishtaCountDayKhemraj(input){
  return composeIshtaDay(input,ishtaCountLuminariesKhemraj);
}
function composeIshtaDay(input,luminariesFn){
  const luminaries=luminariesFn(input);
  const {sourceDay,ishtaPala}=luminaries;
  const {ahargana,chakra}=sourceDay.day;
  const tara=ishtaPanchataraKhemraj({ahargana,chakra,ishtaPala});
  const lagna=ishtaLagnaKhemraj({
    shaka:input.shaka,measuredPalabha:input.measuredPalabha,ishtaPala,
    sunMeanDeg:sourceDay.stages.luminaries.sun.mean.reducedDeg
  });
  // Tara reconstructs mean Sun from ahargana/chakra; compare it with luminaries.
  // Lagna shares the luminaries seed and correction helpers: these two checks
  // guard composition consistency, not independent mathematical verification.
  if(Math.abs(luminaries.sun.mean.deg-tara.sunMean.deg)>1e-9||
     Math.abs(luminaries.sun.mean.deg-lagna.sun.moved.deg)>1e-9||
     Math.abs(luminaries.sun.deg-lagna.sun.deg)>1e-9){
    throw new Error('Source ishta solar paths disagree');
  }
  const grahas={
    surya:point(luminaries.sun,'source local chara-corrected ishta Sun'),
    chandra:point(luminaries.moon,'p84 whole-chara/triphala source ishta Moon')
  };
  for(const [name,p] of Object.entries(tara.planets)){
    grahas[name]=point(p,'book-reference moved mean/centre and renewed corrections; no separate local Tara correction');
  }
  const nodeSpeed=luminaries.rahu.moved.speedVikala;
  grahas.rahu={deg:luminaries.rahu.deg,dms:luminaries.rahu.dms,speedVikala:nodeSpeed,speedDeg:nodeSpeed/3600,reference:luminaries.rahu.reference};
  grahas.ketu={deg:luminaries.ketu.deg,dms:luminaries.ketu.dms,speedVikala:nodeSpeed,speedDeg:nodeSpeed/3600,reference:luminaries.ketu.derived};
  return {source:'grahalaghava-khemraj-1925',
    scope:'source elapsed pala; graha reference conventions differ, not a verified common civil instant',
    ishtaPala,day:sourceDay.day,ayanamsha:sourceDay.ayanamsha,
    lunarMethod:'p84 whole-chara method; sunrise fractional-chara result retained separately',
    dayNight:luminaries.dayNight,panchanga:luminaries.panchanga,grahas,
    lagna:{continuous:lagna.lagna,printedNight:lagna.bookNight,night:lagna.night},
    stages:{luminaries,tara,lagna}
  };
}
