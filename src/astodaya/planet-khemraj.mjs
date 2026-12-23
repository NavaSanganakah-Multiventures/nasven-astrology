// Khemraj 1925 printed pp.145–156, chapter9 shlokas13–22.
// Historical shighra-karna, shara, drikkarma, and timing; integer vikala / pala.
import {assertInteger} from '../core/validate.mjs';
const CIRCLE=1296000,SIGN=108000;
const mod=(n,m)=>((n%m)+m)%m,whole=Math.floor;
const v=(r,d,k=0,w=0)=>r*SIGN+d*3600+k*60+w;
const signedWhole=n=>Math.sign(n)*whole(Math.abs(n)+1e-9)||0;
const K=Object.freeze({mangala:[1,18],budha:[2,15],guru:[4,13],shukra:[1,19],shani:[7,12]});
/** pp145–146: second shighra-kendra folded into 0..180, 30-degree table. */
export function taraShighraKarnaKhemraj({planet,secondCenterVikala}={}){
  if(!Object.hasOwn(K,planet))throw new Error('unknown tara');
  assertInteger('secondCenterVikala',secondCenterVikala);
  const q=mod(secondCenterVikala,CIRCLE),bhuja=Math.min(q,CIRCLE-q),idx=whole(bhuja/SIGN);
  const parts=[1,2,3,4,4,2],sum=parts.slice(0,idx).reduce((a,b)=>a+b,0)*3600;
  const phala=sum+(idx===6?0:whole(parts[idx]*(bhuja%SIGN)/30));
  const karnaVikala=K[planet][1]*3600-whole(phala/K[planet][0]);
  if(karnaVikala<=0)throw new Error('positive shighra karna required');
  return {phalaVikala:phala,karnaVikala};
}
/** pp147–149: signed node-reduced bare kranti supplied; shara direction follows it. */
export function taraSharaKhemraj({planet,nodeReducedKrantiVikala,karnaVikala}={}){
  if(!Object.hasOwn(K,planet))throw new Error('unknown tara');
  assertInteger('nodeReducedKrantiVikala',nodeReducedKrantiVikala);assertInteger('karnaVikala',karnaVikala,{min:1});
  let prati=whole(Math.abs(nodeReducedKrantiVikala)*23*60/karnaVikala);
  if(planet==='guru')prati=whole(prati/2);
  if(planet==='mangala'){prati=whole(prati*3/4);if(karnaVikala<v(0,11))prati=whole(prati/2);}
  return Math.sign(nodeReducedKrantiVikala)*prati||0;
}
/** pp148–149: actual kranti = sayana kranti + 3 times signed shara interpreted as kala. */
export function taraTrueKrantiKhemraj({sayanaKrantiVikala,signedSharaPratiAngula}={}){
  assertInteger('sayanaKrantiVikala',sayanaKrantiVikala);assertInteger('signedSharaPratiAngula',signedSharaPratiAngula);
  return sayanaKrantiVikala+3*signedSharaPratiAngula;
}
/** pp150–152: 10-degree drikkarma table, shara and nata directional correction. */
export function astodayaDrikkarmaKhemraj({planetVikala,nataVikala,sharaPratiAngula,afterSunset=false}={}){
  for(const [k,n] of Object.entries({planetVikala,nataVikala,sharaPratiAngula}))assertInteger(k,n);
  assertInteger('absolute nata',Math.abs(nataVikala),{max:v(0,70)});
  const a=Math.abs(nataVikala),idx=whole(a/v(0,10)),rem=a%v(0,10),parts=[6,7,8,9,12,18,33];
  const tableVikala=parts.slice(0,idx).reduce((x,y)=>x+y,0)*3600+(idx===7?0:whole(parts[idx]*rem/10));
  const magnitudeVikala=whole(tableVikala*Math.abs(sharaPratiAngula)/(12*3600));
  const signedDrikkarmaVikala=(afterSunset?-1:1)*Math.sign(nataVikala*sharaPratiAngula)*magnitudeVikala||0;
  return {tableVikala,signedDrikkarmaVikala,correctedPlanetVikala:mod(planetVikala+signedDrikkarmaVikala,CIRCLE)};
}
/** pp153–155: desired kalamsha from supplied ishta pala (triprashna), event state. */
export function astodayaEventKalamshaKhemraj({ishtaPala,thresholdVikala,event}={}){
  assertInteger('ishtaPala',ishtaPala,{min:0});assertInteger('thresholdVikala',thresholdVikala,{min:0});
  if(!['rise','set'].includes(event))throw new Error('event must be rise or set');
  const desiredVikala=ishtaPala*360,delta=desiredVikala-thresholdVikala;
  return {desiredVikala,deltaVikala:delta,state:delta===0?'now':(event==='set'?delta>0:delta<0)?'future':'past'};
}
/** p154: interval from calamsa difference, rising sign pala, and signed daily speeds. */
export function astodayaEventIntervalKhemraj({differenceVikala,udayaPala,planetSpeedVikala,sunSpeedVikala}={}){
  assertInteger('differenceVikala',differenceVikala);assertInteger('udayaPala',udayaPala,{min:1});
  assertInteger('planetSpeedVikala',planetSpeedVikala);assertInteger('sunSpeedVikala',sunSpeedVikala,{min:1});
  const relative=Math.abs(planetSpeedVikala-sunSpeedVikala);if(relative===0)throw new Error('relative motion is zero');
  const motionVikala=whole(Math.abs(differenceVikala)*300/udayaPala);
  return {motionVikala,intervalPala:whole(motionVikala*3600/relative)};
}
/** p155: corrected Moon/Venus kalamsha, rounding to nearest kala in printed example.
 * For Venus subtract two degrees from the corrected Moon-style threshold.
 */
export function correctedAstodayaThresholdKhemraj({planet,baseKalamshaVikala,udayaPala,signedDrikkarmaVikala}={}){
  if(!['chandra','shukra'].includes(planet))throw new Error('planet must be Moon or Venus');
  assertInteger('baseKalamshaVikala',baseKalamshaVikala,{min:0});assertInteger('udayaPala',udayaPala,{min:1});assertInteger('signedDrikkarmaVikala',signedDrikkarmaVikala);
  const udayaCorrection=signedWhole((udayaPala-300)*3600/27);
  const correctionVikala=signedWhole((udayaCorrection+signedDrikkarmaVikala)/5);
  const exactVikala=baseKalamshaVikala+correctionVikala-(planet==='shukra'?7200:0);
  return {correctionVikala,exactVikala,wholeKalaVikala:Math.round(exactVikala/60)*60};
}
/** pp155–156 Agastya traditional Sun longitudes from equinoctial shadow. */
export function agastyaAstodayaKhemraj(palabhaPratiAngula){
  assertInteger('palabhaPratiAngula',palabhaPratiAngula,{min:0});
  const diff=8*palabhaPratiAngula*60;
  return {sunAtSetVikala:mod(v(0,78)-diff,CIRCLE),sunAtRiseVikala:mod(v(0,98)+diff,CIRCLE)};
}
/** p156: sunset-relative half of ecliptic, historical night rise/set classification. */
export function nightlyPlanetEventKhemraj({sunVikala,planetVikala}={}){
  assertInteger('sunVikala',sunVikala);assertInteger('planetVikala',planetVikala);
  const delta=mod(planetVikala-sunVikala,CIRCLE);
  if(delta===0||delta===CIRCLE/2)return null;
  return delta>CIRCLE/2?{event:'rise',direction:'east'}:{event:'set',direction:'west'};
}
/** pp149–150: from a panchanga event day, move both graha and second center;
 * reverse the supplied second shighra phala to reconstruct manda-sphuta.
 */
export function astodayaMandaFromEventKhemraj({eventTrueVikala,eventSecondCenterVikala,signedGrahaSpeedVikala,signedCenterSpeedVikala,signedDays,signedSecondShighraPhalaVikala}={}){
  for(const [k,n] of Object.entries({eventTrueVikala,eventSecondCenterVikala,signedGrahaSpeedVikala,signedCenterSpeedVikala,signedDays,signedSecondShighraPhalaVikala}))assertInteger(k,n);
  const trueVikala=mod(eventTrueVikala+signedGrahaSpeedVikala*signedDays,CIRCLE);
  return {trueVikala,secondCenterVikala:mod(eventSecondCenterVikala+signedCenterSpeedVikala*signedDays,CIRCLE),
    mandaVikala:mod(trueVikala-signedSecondShighraPhalaVikala,CIRCLE)};
}
