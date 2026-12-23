// Khemraj 1925, printed pp.165–174, chapter11. Traditional local star dhruva table,
// not the 27 equal zodiac sectors and not modern stellar coordinates.
import {assertInteger} from '../core/validate.mjs';
const CIRCLE=1296000,DAY=3600;
const v=(r,d,k=0,w=0)=>r*108000+d*3600+k*60+w;
const mod=(n,m)=>((n%m)+m)%m,whole=Math.floor;
const signedWhole=n=>Math.sign(n)*whole(Math.abs(n)+1e-9)||0;
function star(dhruvaDeg,sharaDeg){return Object.freeze({dhruvaDeg,sharaDeg});}
// Read from verse/prose pp165–167, checked against derived Kashi table p168.
// Abhijit explicitly included; Bharani 12, Ardra66, Punarvasu94 are
// corroborated by the table's rise/set arithmetic despite misprinted cells.
export const NAKSHATRA_DHRUVA_KHEMRAJ=Object.freeze({
 ashvini:star(8,10),bharani:star(21,12),krittika:star(38,5),rohini:star(49,-5),
 mrigashira:star(62,-10),ardra:star(66,-11),punarvasu:star(94,6),pushya:star(106,0),
 ashlesha:star(107,-7),magha:star(129,0),purvaPhalguni:star(148,12),uttaraPhalguni:star(155,13),
 hasta:star(170,-11),chitra:star(183,-2),svati:star(198,27),vishakha:star(212,-1),
 anuradha:star(224,-2),jyeshtha:star(230,-3),mula:star(242,-8),purvaAshadha:star(255,-5),
 uttaraAshadha:star(261,-5),abhijit:star(258,62),shravana:star(275,30),dhanishtha:star(286,36),
 shatabhisha:star(320,0),purvaBhadrapada:star(325,24),uttaraBhadrapada:star(337,27),revati:star(0,0)
});
export const ADDITIONAL_STARS_KHEMRAJ=Object.freeze({
 prajapati:star(61,29),brahmahridaya:star(56,30),agni:star(53,8),agastya:star(80,-76),
 apamvatsa:star(183,3),lubdhaka:star(81,-40)
});
/** pp165–170: locally corrected rise/set dhruva at supplied signed equinoctial shadow. */
export function localStarDhruvaKhemraj({name,signedPalabhaPratiAngula}={}){
 const s=NAKSHATRA_DHRUVA_KHEMRAJ[name]??ADDITIONAL_STARS_KHEMRAJ[name];
 if(!s||typeof s.dhruvaDeg!=='number')throw new Error('unknown source star');
 assertInteger('signedPalabhaPratiAngula',signedPalabhaPratiAngula);
 const base=s.dhruvaDeg*3600,correctionVikala=signedWhole(s.sharaDeg*signedPalabhaPratiAngula*60/12);
 return {baseVikala:base,correctionVikala,riseDhruvaVikala:mod(base-correctionVikala,CIRCLE),setDhruvaVikala:mod(base+correctionVikala,CIRCLE)};
}
/** p170 commentator marginal method for star-graha conjunction interval.
 * Linear daily motion and locally nearest longitude difference; not attributed to original author.
 */
export function commentaryStarConjunctionKhemraj({starDhruvaVikala,grahaVikala,signedDailySpeedVikala}={}){
 assertInteger('starDhruvaVikala',starDhruvaVikala);assertInteger('grahaVikala',grahaVikala);assertInteger('signedDailySpeedVikala',signedDailySpeedVikala);
 if(signedDailySpeedVikala===0)throw new Error('nonzero graha speed required');
 const diff=mod(starDhruvaVikala-grahaVikala+CIRCLE/2,CIRCLE)-CIRCLE/2;
 const signedPala=signedWhole(diff*DAY/signedDailySpeedVikala);
 return {signedPala,state:signedPala>0?'future':signedPala<0?'past':'now'};
}
/** p171 traditional Rohini-shakata geometric flag only, not the omen claim. */
export function rohiniShakataGeometryKhemraj({grahaVikala,signedSharaPratiAngula}={}){
 assertInteger('grahaVikala',grahaVikala);assertInteger('signedSharaPratiAngula',signedSharaPratiAngula);
 // Exact prescribed Taurus 17-degree point; no arbitrary tolerance specified by source.
 return mod(grahaVikala,CIRCLE)===v(1,17)&&signedSharaPratiAngula<-(50*60);
}
/** pp172–173: half day, using signed whole chara of uncorrected star dhruva. */
export function starMeridianHalfDayKhemraj(signedCharaPala){
 assertInteger('signedCharaPala',signedCharaPala,{min:-900,max:900});return 900+signedCharaPala;
}
/** pp173–174: total elapsed night pala from bhogya/bhukta/full intermediate rising durations. */
export function starNightTimeKhemraj({bhogyaPala,bhuktaPala,intermediateUdayaPala=[]}={}){
 assertInteger('bhogyaPala',bhogyaPala,{min:0});assertInteger('bhuktaPala',bhuktaPala,{min:0});
 if(!Array.isArray(intermediateUdayaPala))throw new Error('intermediateUdayaPala must be array');
 return bhogyaPala+bhuktaPala+intermediateUdayaPala.reduce((a,x)=>a+assertInteger('udayaPala',x,{min:0}),0);
}
/** p174: rise lagna = local rise dhruva; set lagna = local set dhruva + 6 signs. */
export function starRiseSetLagnaKhemraj(args={}){
 if(args===null||typeof args!=='object'||Array.isArray(args))throw new Error('star rise/set arguments must be an object');
 const r=localStarDhruvaKhemraj(args);
 return {riseLagnaVikala:r.riseDhruvaVikala,setLagnaVikala:mod(r.setDhruvaVikala+CIRCLE/2,CIRCLE)};
}
/** p171 shloka8: textual lunar shakata rule, Rahu in eight stars from Punarvasu.
 * Index is 1-based canonical 27-star list (without Abhijit).
 */
export function lunarShakataSourceRuleKhemraj(rahuNakshatraIndex){
 assertInteger('rahuNakshatraIndex',rahuNakshatraIndex,{min:1,max:27});
 return rahuNakshatraIndex>=7&&rahuNakshatraIndex<=14;
}
