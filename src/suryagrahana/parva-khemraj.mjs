// खेमराज 1925, printed pp.97–105 (PDF pp.113–121), सूर्यग्रहण shlokas 1–7.
// Public source-specific helpers; all positions integer vikala, time integer pala,
// apparent sizes integer pratiangula; north positive, south negative for nata/shara.
import {assertInteger} from '../core/validate.mjs';
const CIRCLE=360*3600, SIGN=30*3600;
const mod=(x,n)=>((x%n)+n)%n;
const whole=n=>Math.floor(n+1e-9);
const signedWhole=n=>Math.sign(n)*whole(Math.abs(n))||0;
const integer=(k,v,min)=>assertInteger(k,v,min===undefined?{}:{min});
const normalize=x=>mod(x,CIRCLE);
/** p.97: tribhona = lagna - three signs. */
export function tribhonaKhemraj(lagnaVikala){
  integer('lagnaVikala',lagnaVikala);return normalize(lagnaVikala-3*SIGN);
}
/** p.97: conditional extra half only when square > 2; retain whole vikala. */
export function solarHaarKhemraj(nataVikala){
  integer('nataVikala',nataVikala);
  const quotient=whole(Math.abs(nataVikala)/22);
  const square=whole(quotient**2/3600);
  const extra=whole(Math.max(0,square-2*3600)/2);
  return {quotientVikala:quotient,squareVikala:square,extraVikala:extra,haarVikala:12*3600+square+extra};
}
/** pp.97–99: signed lambana from tribhona relative to Sun, not contact label. */
export function solarLambanaKhemraj({nataVikala,tribhonaVikala,sunVikala}={}){
  integer('tribhonaVikala',tribhonaVikala);integer('sunVikala',sunVikala);
  const difference=mod(tribhonaVikala-sunVikala+CIRCLE/2,CIRCLE)-CIRCLE/2;
  const d=whole(Math.abs(difference)/10);
  if(d>=14*3600)throw new Error('विश्लेष outside source formula');
  const {haarVikala}=solarHaarKhemraj(nataVikala);
  const p=whole(d*(14*3600-d)/3600);
  return {differenceVikala:difference,dashamshaVikala:d,productVikala:p,haarVikala,
    signedLambanaPala:signedWhole(Math.sign(difference)*60*p/haarVikala)};
}
/** pp.99–100: lambana correction to vyangya (13 kala per ghati), tribhona (6 deg per ghati). */
export function solarLambanaCorrectionsKhemraj({lambanaPala,vyangyaVikala,tribhonaVikala,amantaPala}={}){
  for(const [k,v] of Object.entries({lambanaPala,vyangyaVikala,tribhonaVikala,amantaPala}))integer(k,v);
  return {midPala:amantaPala+lambanaPala,correctedVyangyaVikala:normalize(vyangyaVikala+lambanaPala*13),
    correctedTribhonaVikala:normalize(tribhonaVikala+lambanaPala*360)};
}
/** pp.100–101: source nati in angula, product/(6;18 degrees - product in kala). */
export function solarNatiKhemraj(nataVikala){
  integer('nataVikala',nataVikala);
  const d=Math.abs(nataVikala)/36000; // numerical kala for the source dashamsha
  const product=d*(18-d);
  if(product<0||product>=378)throw new Error('नतांश outside source nati formula');
  return {dashamsha:d,productKala:product,divisorKala:378-product,
    signedNatiPratiAngula:signedWhole(Math.sign(nataVikala)*3600*product/(378-product))};
}
/** pp.101–102: solar eclipse bimba and sthiti; nati and shara retain direction. */
export function solarEclipseMagnitudeKhemraj({sunSpeedVikala,moonSpeedVikala,sharaPratiAngula,natiPratiAngula}={}){
  integer('sunSpeedVikala',sunSpeedVikala,1);integer('moonSpeedVikala',moonSpeedVikala,1);
  integer('sharaPratiAngula',sharaPratiAngula);integer('natiPratiAngula',natiPratiAngula);
  const sun=whole(2*sunSpeedVikala/11),moon=whole(moonSpeedVikala/74);
  if(Math.min(sun,moon)<=0)throw new Error('positive bimba required');
  const correctedShara=sharaPratiAngula+natiPratiAngula;
  const khanda=whole((sun+moon)/2),grasa=Math.max(0,khanda-Math.abs(correctedShara));
  const sthitiPala=grasa>0?whole(Math.sqrt(10*(khanda+Math.abs(correctedShara))*grasa)*5/6/moon*60):0;
  return {sunPratiAngula:sun,moonPratiAngula:moon,correctedSharaPratiAngula:correctedShara,
    khandaPratiAngula:khanda,grasaPratiAngula:grasa,remainingSunPratiAngula:Math.max(0,sun-grasa),
    sthitiPala,reportable:grasa>=60};
}
/** pp.102–105: contact basis is uncorrected amanta, with separate signed contact lambanas. */
export function solarContactPalaKhemraj({amantaPala,sthitiPala,sparshaLambanaPala,mokshaLambanaPala}={}){
  integer('amantaPala',amantaPala);integer('sthitiPala',sthitiPala,1);
  integer('sparshaLambanaPala',sparshaLambanaPala);integer('mokshaLambanaPala',mokshaLambanaPala);
  const sparshaPala=amantaPala-sthitiPala+sparshaLambanaPala,mokshaPala=amantaPala+sthitiPala+mokshaLambanaPala;
  if(mokshaPala<=sparshaPala)throw new Error('contact times reversed');
  return {sparshaPala,mokshaPala,durationPala:mokshaPala-sparshaPala};
}
