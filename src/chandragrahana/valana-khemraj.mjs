// Grahalaghava, Khemraj 1925, printed pp.91–96 (PDF pp.107–112).
// One angula = 60 pratiangula. One ghati = 60 pala.
// Keep the source's contradictory aksha worked example separate from verified steps.
import {assertFinite,assertInteger,normalizeDegrees} from '../core/validate.mjs';
const whole=n=>Math.floor(n+1e-9);
function nonneg(k,v){assertInteger(k,v,{min:0});return v;}
function valanaBhuja(deg){
  const angle=normalizeDegrees(deg);
  const folded=angle%180;
  const bhuja=Math.min(folded,180-folded);
  const segment=Math.min(2,Math.floor(bhuja/30));
  const parts=[7,5,1];
  return parts.slice(0,segment).reduce((a,b)=>a+b,0)+parts[segment]*(bhuja-segment*30)/30;
}
function signedWhole(n){return Math.sign(n)*whole(Math.abs(n))||0;}
/** pp.91–92: ayana-valana, solar +3 signs, lunar -3 signs; north positive. */
export function ayanaValanaKhemraj({sunDeg,ayanamshaDeg,kind='lunar'}={}){
  assertFinite('sunDeg',sunDeg);assertFinite('ayanamshaDeg',ayanamshaDeg);
  if(!['lunar','solar'].includes(kind))throw new Error('kind must be lunar or solar');
  const sayana=normalizeDegrees(sunDeg+(kind==='solar'?90:-90)+ayanamshaDeg);
  const magnitude=whole(valanaBhuja(sayana)*60);
  return {sayanaDeg:sayana,signedPratiAngula:(sayana<180?magnitude:-magnitude)||0};
}
/** p.92: mid-event elapsed pala since sunrise; east positive, west negative. Requires both sunrise and sunset; polar 0/3600 outside this source model. */
export function eclipseMadhyanataKhemraj({midPala,dayLengthPala,kind='lunar'}={}){
  nonneg('midPala',midPala);assertInteger('dayLengthPala',dayLengthPala,{min:1,max:3599});
  if(midPala>=3600)throw new Error('midPala must be within the civil sunrise interval');
  if(!['lunar','solar'].includes(kind))throw new Error('kind must be lunar or solar');
  if(kind==='solar'&&midPala>dayLengthPala||kind==='lunar'&&midPala<dayLengthPala)
    throw new Error('out-of-day/night contact: use the separate source correction');
  const center=kind==='solar'?dayLengthPala/2:dayLengthPala+(3600-dayLengthPala)/2;
  return signedWhole(center-midPala);
}
/** pp.93–94: Given the interpolated valana (in vikala), infer aksha-valana.
 * The printed madhyanata to angle example contradicts its wording; do not silently
 * substitute an inferred angle. Only sign of madhyanata is used with explicit interpolation: east positive, west negative, zero yields zero.
 */
export function akshaValanaFromInterpolationKhemraj({interpolatedValanaVikala,palabhaPratiAngula,madhyanataPala}={}){
  nonneg('interpolatedValanaVikala',interpolatedValanaVikala);
  nonneg('palabhaPratiAngula',palabhaPratiAngula);assertInteger('madhyanataPala',madhyanataPala);
  return signedWhole(Math.sign(madhyanataPala)*interpolatedValanaVikala*palabhaPratiAngula/(3600*5));
}
/** p.94: signed ayana + signed aksha, divide by six, in whole pratiangula; truncate magnitude, restore sign (not a printed negative fixture). */
export function valananghriKhemraj({ayanaPratiAngula,akshaPratiAngula}={}){
  assertInteger('ayanaPratiAngula',ayanaPratiAngula);assertInteger('akshaPratiAngula',akshaPratiAngula);
  const sum=ayanaPratiAngula+akshaPratiAngula;
  return {sumPratiAngula:sum,signedPratiAngula:signedWhole(sum/6)};
}
/** p.94: grasa-anghri square root, khagrasa-anghri = khagrasa + 1;30; null means no totality or absent input. */
export function eclipseGrasanghriKhemraj({grasaPratiAngula,khandaPratiAngula,khagrasaPratiAngula=0}={}){
  nonneg('grasaPratiAngula',grasaPratiAngula);nonneg('khagrasaPratiAngula',khagrasaPratiAngula);
  assertInteger('khandaPratiAngula',khandaPratiAngula,{min:1});
  if(grasaPratiAngula>khandaPratiAngula||khagrasaPratiAngula>grasaPratiAngula)throw new Error('invalid eclipse magnitudes');
  return {grasaAnghriPratiAngula:whole(60*Math.sqrt(60*grasaPratiAngula/khandaPratiAngula)),
    khagrasaAnghriPratiAngula:khagrasaPratiAngula>0?khagrasaPratiAngula+90:null};
}
/** pp.95–96: contact offsets relative to the diagram's middle marks, not sky azimuth. */
export function eclipseDiagramDirectionsKhemraj(kind='lunar'){
  if(!['lunar','solar'].includes(kind))throw new Error('kind must be lunar or solar');
  const lunar=kind==='lunar';
  return {sparsha:lunar?'east':'west',moksha:lunar?'west':'east',
    sammilana:lunar?'west':'east',unmilana:lunar?'east':'west'};
}
