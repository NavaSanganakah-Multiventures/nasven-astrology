// Grahalaghava Khemraj 1925 pp.133–144, chapter 9, first twelve shlokas.
// Historical arithmetic only; no claim of observed crescent visibility.
import {assertInteger,assertFinite} from '../core/validate.mjs';
const CIRCLE=1296000,SIGN=108000,MONTH=108000,DAY=3600;
const mod=(n,m)=>((n%m)+m)%m,whole=Math.floor;
const v=(r,d,k=0,w=0)=>r*SIGN+d*3600+k*60+w;
const fold=x=>{const h=mod(x,CIRCLE/2);return Math.min(h,CIRCLE/2-h);};
const signedWhole=n=>Math.sign(n)*whole(Math.abs(n)+1e-9)||0;
/** pp134–136: four phala, with source chara and rising-duration intermediates supplied. */
export function pratipadaCrescentKhemraj({vyangyaChara,sunQuarterChara,palabhaPratiAngula,oppositeSunUdayaPala,pratipadaEndPala,dayLengthPala,vyangyaNorth,sunQuarterSameHemisphere}={}){
  for(const [key,n] of Object.entries({vyangyaChara,sunQuarterChara,palabhaPratiAngula,oppositeSunUdayaPala,pratipadaEndPala,dayLengthPala}))assertInteger(key,n,{min:0});
  if(palabhaPratiAngula===0)throw new Error('palabha must be positive');
  if(typeof vyangyaNorth!=='boolean'||typeof sunQuarterSameHemisphere!=='boolean')throw new Error('explicit source directions required');
  const first=whole(vyangyaChara*3600/56);
  const second=whole(first*sunQuarterChara/(2*palabhaPratiAngula/60)**2);
  const third=signedWhole((oppositeSunUdayaPala-300)*3600/25);
  const fourth=signedWhole((dayLengthPala-pratipadaEndPala)*60/5);
  const signed=[vyangyaNorth?first:-first,sunQuarterSameHemisphere?-second:second,third,fourth];
  const totalVikala=signed.reduce((a,b)=>a+b,0);
  return {phalaVikala:signed,totalVikala,sourceVisible:totalVikala>0};
}
/** pp136–138: Jupiter month-count approximate conjunction, offsets +/- 15 days. */
export function guruMonthAstodayaKhemraj({masagana,cycle}={}){
  assertInteger('masagana',masagana,{min:0});assertInteger('cycle',cycle,{min:0});
  const m=(masagana+cycle)*MONTH-whole(cycle*MONTH/13);
  const residue=mod(2*m+10*MONTH+11*DAY,27*MONTH);
  const base=whole((27*MONTH-residue)/2);
  const correctedAngle=base-v(0,15);
  const correction=whole(fold(correctedAngle)/12);
  const center=base+(mod(correctedAngle,CIRCLE)<CIRCLE/2?correction:-correction);
  return {basePala:base,correctionPala:center-base,centerPala:center,
    westSetPala:center-15*DAY,eastRisePala:center+15*DAY};
}
/** pp138–140: Venus two conjunction intervals. Source prose and example disagree on direction
 * of first pair, so return offsets without claiming its direction; second pair documented.
 */
export function shukraMonthAstodayaKhemraj({masagana,cycle}={}){
  assertInteger('masagana',masagana,{min:0});assertInteger('cycle',cycle,{min:0});
  const c=17*cycle*MONTH;
  const residue=mod(5*(c+whole(c/45)+masagana*MONTH)+64*MONTH,99*MONTH);
  const base=whole((99*MONTH-residue)/5),gap=9*MONTH+27*DAY;
  const next=base<gap?base+gap:base-gap;
  return {basePala:base,firstPair:{earlierPala:base-36*DAY,laterPala:base+36*DAY},
    secondPair:{westSetPala:next-4*DAY,eastRisePala:next+4*DAY}};
}
/** p140–141: traditional recurrence expressed in schematic 30-day months. */
export function astodayaRecurrenceKhemraj({planet,basePala,steps=1}={}){
  assertInteger('basePala',basePala);assertInteger('steps',steps);
  const n=planet==='shukra'?19*MONTH+24*DAY:planet==='guru'?13*MONTH+15*DAY:null;
  if(n===null)throw new Error('planet must be guru or shukra');
  return basePala+steps*n;
}
/** p141: relative speed and relative longitude determine east/west rise/set. */
export function astodayaDirectionKhemraj({planetSpeed,sunSpeed,planetVikala,sunVikala}={}){
  assertFinite('planetSpeed',planetSpeed);assertFinite('sunSpeed',sunSpeed);
  assertInteger('planetVikala',planetVikala);assertInteger('sunVikala',sunVikala);
  const delta=mod(planetVikala-sunVikala+CIRCLE/2,CIRCLE)-CIRCLE/2;
  const relative=planetSpeed-sunSpeed;
  if(relative===0||delta===0||Math.abs(delta)===CIRCLE/2)return null;
  if(relative<0)return delta<0?{event:'rise',direction:'east'}:{event:'set',direction:'west'};
  return delta>0?{event:'rise',direction:'west'}:{event:'set',direction:'east'};
}
/** pp142–143: coarse or 10-degree interpolated lunar shara in pratiangula. */
export function moonSharaAstodayaKhemraj({moonVikala,nodeVikala,method='fine'}={}){
  assertInteger('moonVikala',moonVikala);assertInteger('nodeVikala',nodeVikala);
  const k=mod(moonVikala-nodeVikala,CIRCLE),bhuja=fold(k),sign=k<CIRCLE/2?1:-1;
  let a;
  if(method==='coarse'){
    const index=Math.min(2,whole(bhuja/SIGN)),rem=bhuja-index*SIGN;
    a=index===0?rem*3/2:index===1?47*3600+rem:77*3600+rem/2;
  }else if(method==='fine'){
    const parts=[16,15,14,13,11,9,7,4,1],idx=Math.min(9,whole(bhuja/v(0,10)));
    a=parts.slice(0,idx).reduce((x,y)=>x+y,0)*3600+(idx===9?0:parts[idx]*(bhuja%v(0,10))/10);
  }else throw new Error('method must be coarse or fine');
  return {vyangyaVikala:k,bhujaVikala:bhuja,signedSharaPratiAngula:signedWhole(sign*a/60)};
}
/** p144 source kalamsha table and planet node constants. */
export const ASTODAYA_KALAMSHA=Object.freeze({chandra:12,mangala:17,budha:13,guru:11,shukra:9,shani:15});
export const ASTODAYA_PATA_DEG=Object.freeze({mangala:40,budha:20,guru:80,shukra:60,shani:100});
export function astodayaKalamshaKhemraj(planet,{retrograde=false}={}){
  if(!Object.hasOwn(ASTODAYA_KALAMSHA,planet))throw new Error('unknown graha');
  return ASTODAYA_KALAMSHA[planet]-(retrograde&&['budha','shukra'].includes(planet)?1:0);
}
export function astodayaPataKhemraj(planet,{shighraCenterVikala}={}){
  if(!Object.hasOwn(ASTODAYA_PATA_DEG,planet))throw new Error('unknown graha');
  const inner=['budha','shukra'].includes(planet);
  if(inner)assertInteger('shighraCenterVikala',shighraCenterVikala);
  return mod(ASTODAYA_PATA_DEG[planet]*3600-(inner?shighraCenterVikala:0),CIRCLE);
}
