// 1925 Khemraj printed pp105–106, explicit source interpolation.
import {assertInteger} from '../core/validate.mjs';
import {chalanaKhemraj} from '../chandragrahana/parva-khemraj.mjs';
import {ayanaValanaKhemraj,eclipseMadhyanataKhemraj,akshaValanaFromInterpolationKhemraj,valananghriKhemraj,eclipseGrasanghriKhemraj,eclipseDiagramDirectionsKhemraj} from '../chandragrahana/valana-khemraj.mjs';
import {sourceSolarEclipseKhemraj,sourceCountSolarEclipseKhemraj} from './source-solar-eclipse-khemraj.mjs';
import {wholePalabhaPratiAngula} from './local-time-khemraj.mjs';
const V=1296000;
const mod=n=>((n%V)+V)%V;
function exactInput(input,keys){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
  for(const key of Object.keys(input))if(!keys.includes(key))throw new Error('Unsupported input: '+key);
}
/** p105: twice elapsed from sparsha or remaining to moksha, times grasa,
 * divided by full contact duration, plus 0;30 angula. Source approximation,
 * not physical obscuration, and not clamped to maximum magnitude.
 */
export function solarIshtaGrasaKhemraj(input){
  exactInput(input,['grasaPratiAngula','elapsedOrRemainingPala','durationPala']);
  const {grasaPratiAngula,elapsedOrRemainingPala,durationPala}=input;
  assertInteger('grasaPratiAngula',grasaPratiAngula,{min:60,max:Number.MAX_SAFE_INTEGER});
  assertInteger('durationPala',durationPala,{min:1,max:Number.MAX_SAFE_INTEGER});
  assertInteger('elapsedOrRemainingPala',elapsedOrRemainingPala,{min:0,max:Math.floor(durationPala/2)});
  // BigInt keeps the whole-pratiangula quotient exact before converting back.
  const result=2n*BigInt(elapsedOrRemainingPala)*BigInt(grasaPratiAngula)/BigInt(durationPala)+30n;
  if(result>BigInt(Number.MAX_SAFE_INTEGER))throw new Error('Result outside safe integer range');
  return Number(result);
}
/** p106 diagram quantities from established source midpoint data. Explicit
 * aksha interpolation because printed time/angle chain is contradictory.
 */
export function solarDiagramKhemraj(input){
  exactInput(input,['sunVikala','ayanamshaVikala','midPala','dayLengthPala','palabhaPratiAngula','interpolatedValanaVikala','grasaPratiAngula','khandaPratiAngula']);
  const {sunVikala,ayanamshaVikala,midPala,dayLengthPala,palabhaPratiAngula,interpolatedValanaVikala,grasaPratiAngula,khandaPratiAngula}=input;
  assertInteger('sunVikala',sunVikala,{min:0,max:V-1});
  assertInteger('ayanamshaVikala',ayanamshaVikala,{min:0,max:V-1});
  assertInteger('grasaPratiAngula',grasaPratiAngula,{min:60});
  const madhyanataPala=eclipseMadhyanataKhemraj({midPala,dayLengthPala,kind:'solar'});
  if(midPala===0||midPala===dayLengthPala)throw new Error('Diagram midpoint must lie strictly inside daytime');
  // Zero measured palabha is meaningful at the equator; aksha is then zero.
  const ayana=ayanaValanaKhemraj({sunDeg:sunVikala/3600,ayanamshaDeg:ayanamshaVikala/3600,kind:'solar'});
  const akshaPratiAngula=akshaValanaFromInterpolationKhemraj({interpolatedValanaVikala,palabhaPratiAngula,madhyanataPala});
  const valananghri=valananghriKhemraj({ayanaPratiAngula:ayana.signedPratiAngula,akshaPratiAngula});
  const magnitudes=eclipseGrasanghriKhemraj({grasaPratiAngula,khandaPratiAngula});
  const {sparsha,moksha}=eclipseDiagramDirectionsKhemraj('solar');
  return {source:'grahalaghava-khemraj-1925',scope:'partial solar source diagram quantities, not sky azimuth or visibility',
    sunVikala,ayanamshaVikala,midPala,dayLengthPala,madhyanataPala,ayana,palabhaPratiAngula,interpolatedValanaVikala,
    akshaPratiAngula,valananghri,magnitudes,directions:{sparsha,moksha}};
}
/** Source day to partial diagram. No automatic aksha interpolation, visibility,
 * totality/annularity or date prediction. Preserve calculated discrepancies.
 */
export function sourceSolarEclipseDiagramKhemraj(input){return sourceSolarEclipseDiagram(input,sourceSolarEclipseKhemraj);}
/** Explicit-count entry preserves the partial daytime diagram contract. */
export function sourceCountSolarEclipseDiagramKhemraj(input){return sourceSolarEclipseDiagram(input,sourceCountSolarEclipseKhemraj);}
function sourceSolarEclipseDiagram(input,composeEclipse){
  exactInput(input,['sourceInput','interpolatedValanaVikala','elapsedOrRemainingPala']);
  const {sourceInput,interpolatedValanaVikala,elapsedOrRemainingPala}=input;
  const result=composeEclipse(sourceInput);
  const {parva,initial,amantaGrahas,amanta}=result;
  if(!parva.contacts)throw new Error('Source eclipse contacts required for diagram');
  if(parva.magnitude.grasaPratiAngula>=Math.min(parva.magnitude.sunPratiAngula,parva.magnitude.moonPratiAngula))
    throw new Error('Total or annular source branch not supported for partial diagram');
  const midPala=parva.corrected.midPala,dayLengthPala=initial.dayNight.dayPala;
  if(parva.contacts.sparshaPala<0||parva.contacts.mokshaPala>dayLengthPala)throw new Error('Source contact outside daytime interval');
  const moved=chalanaKhemraj({grahaDeg:amantaGrahas.sun.deg,signedSpeedVikala:initial.sun.speed.speedVikala,
    signedPala:midPala-amanta.totalPala});
  const diagram=solarDiagramKhemraj({sunVikala:mod(Math.round(moved.deg*3600)),
    ayanamshaVikala:mod(Math.round(initial.sourceDay.ayanamsha.degrees*3600)),midPala,dayLengthPala,
    palabhaPratiAngula:wholePalabhaPratiAngula(sourceInput.measuredPalabha),interpolatedValanaVikala,
    grasaPratiAngula:parva.magnitude.grasaPratiAngula,khandaPratiAngula:parva.magnitude.khandaPratiAngula});
  const ishtaGrasaPratiAngula=elapsedOrRemainingPala===undefined?null:solarIshtaGrasaKhemraj({
    grasaPratiAngula:parva.magnitude.grasaPratiAngula,elapsedOrRemainingPala,durationPala:parva.contacts.durationPala});
  return {result,diagram,ishtaGrasaPratiAngula};
}
