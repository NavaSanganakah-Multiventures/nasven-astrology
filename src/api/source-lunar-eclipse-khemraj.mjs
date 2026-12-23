// Source-specific lunar eclipse from p84's stated lunar day and initial parva estimate.
import {ishtaLuminariesKhemraj} from './ishta-luminaries-khemraj.mjs';
import {lunarParvaKhemraj} from './lunar-parva-khemraj.mjs';
import {ayanaValanaKhemraj,eclipseMadhyanataKhemraj,akshaValanaFromInterpolationKhemraj,
  valananghriKhemraj,eclipseGrasanghriKhemraj,eclipseDiagramDirectionsKhemraj} from '../chandragrahana/valana-khemraj.mjs';

/** Source-local date/measurements and initial whole-pala estimate, not a date search. */
export function sourceLunarEclipseKhemraj(input){
  const initial=ishtaLuminariesKhemraj(input);
  const {sun,moon,rahu,ishtaPala}=initial;
  const parva=lunarParvaKhemraj({
    basePala:ishtaPala,sunDeg:sun.deg,moonDeg:moon.deg,rahuDeg:rahu.deg,
    sunSpeedVikala:sun.speed.speedVikala,moonSpeedVikala:moon.speed.speedVikala
  });
  return {source:'grahalaghava-khemraj-1925',
    scope:'known source lunar day and estimated parva; one p84 correction, no civil-date search or visibility',
    day:initial.sourceDay.day,ayanamsha:initial.sourceDay.ayanamsha,initial,parva};
}

/** Source pp91–96 diagram quantities, only for a night eclipse.
 * Input interpolation remains explicit because pp93–94 printed conversion is inconsistent.
 * Directions are diagram-relative, not sky azimuth or actual visibility.
 */
export function sourceLunarEclipseDiagramKhemraj({sourceInput,interpolatedValanaVikala}={}){
  const result=sourceLunarEclipseKhemraj(sourceInput);
  const {parva,initial,ayanamsha}=result;
  if(!parva.contacts?.exists)throw new Error('Source eclipse contacts required for diagram');
  const dayLengthPala=initial.dayNight.dayPala;
  const madhyanataPala=eclipseMadhyanataKhemraj({midPala:parva.midpoint.totalPala,dayLengthPala});
  const ayana=ayanaValanaKhemraj({sunDeg:parva.sun.deg,ayanamshaDeg:ayanamsha.degrees});
  const palabhaPratiAngula=sourceInput.measuredPalabha*60;
  if(!Number.isSafeInteger(palabhaPratiAngula))throw new Error('Measured palabha must be whole pratiangula for this source diagram');
  const akshaPratiAngula=akshaValanaFromInterpolationKhemraj({
    interpolatedValanaVikala,palabhaPratiAngula,madhyanataPala
  });
  const valananghri=valananghriKhemraj({ayanaPratiAngula:ayana.signedPratiAngula,akshaPratiAngula});
  const magnitudes=eclipseGrasanghriKhemraj({grasaPratiAngula:parva.contacts.grasa,
    khandaPratiAngula:parva.contacts.khanda,khagrasaPratiAngula:parva.contacts.khagrasa});
  return {result,diagram:{scope:'source diagram measures; aksha interpolation explicit, not a sky azimuth',
    dayLengthPala,madhyanataPala,ayana,akshaPratiAngula,valananghri,magnitudes,
    directions:eclipseDiagramDirectionsKhemraj(),interpolatedValanaVikala,palabhaPratiAngula}};
}
