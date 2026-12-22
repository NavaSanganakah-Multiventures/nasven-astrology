// खेमराज 1925 मुद्रित पृ.83–91 (PDF 99–107), श्लोक 1–8।
// integer विकला, प्रत्यंगुल और पल अलग रखे जाते हैं।
import {assertFinite,assertInteger,normalizeDegrees} from '../core/validate.mjs';
const whole=n=>Math.floor(n+1e-9);
function posInt(k,v){assertInteger(k,v,{min:1});return v;}
function time(pala){return {totalPala:pala,ghati:Math.floor(pala/60),pala:((pala%60)+60)%60};}

/** पृ.83: गत समय ऋण, गम्य धन; दिनगति पूर्ण विकला/दिन। कुल पल/3600 या दिन सीधे। */
export function chalanaKhemraj({grahaDeg,signedSpeedVikala,signedDays=0,signedPala=0}={}){
  assertFinite('grahaDeg',grahaDeg);assertInteger('signedSpeedVikala',signedSpeedVikala);
  assertFinite('signedDays',signedDays);assertFinite('signedPala',signedPala);
  const move=signedSpeedVikala*(signedDays+signedPala/3600);
  const moveVikala=Math.sign(move)*whole(Math.abs(move))||0;
  return {moveVikala,deg:normalizeDegrees(grahaDeg+moveVikala/3600)};
}
/** पृ.84: पञ्चाङ्ग की पर्व घटी में भोग्य या भुक्त पल जोड़ें/घटाएँ। */
export function parvantaPalaKhemraj({basePala,elapsedTithis,bhuktaPala=0,bhogyaPala=0}={}){
  assertInteger('basePala',basePala,{min:0});assertInteger('elapsedTithis',elapsedTithis,{min:0,max:30});
  assertInteger('bhuktaPala',bhuktaPala,{min:0});assertInteger('bhogyaPala',bhogyaPala,{min:0});
  if(elapsedTithis===14||elapsedTithis===29)return time(basePala+bhogyaPala);
  // Negative totalPala represents previous sunrise interval; retain signed value.
  if(elapsedTithis===15||elapsedTithis===30||elapsedTithis===0)return time(basePala-bhuktaPala);
  throw new Error('पर्वान्त के निकट पूर्णिमा/अमावस्या या अगली प्रतिपदा चाहिये');
}
/** पृ.85: पर्वान्त रवि−राहु का भुज; 14 अंश से कम में सम्भावना। */
export function eclipseSharaKhemraj({sunDeg,nodeDeg}={}){
  assertFinite('sunDeg',sunDeg);assertFinite('nodeDeg',nodeDeg);
  const vyangya=normalizeDegrees(sunDeg-nodeDeg);
  const folded=Math.min(vyangya,360-vyangya);
  const bhuja=Math.min(folded,180-folded);
  const sharaPratiAngula=whole(bhuja*11/7*60);
  return {vyangya,bhuja,possible:bhuja<14,sharaPratiAngula,
    direction:sharaPratiAngula===0?'शून्य':vyangya<180?'उत्तर':'दक्षिण'};
}
/** पृ.86: गति विकला से बिम्ब पूर्ण प्रत्यंगुल में, हर भाग के पूर्णांक। */
export function eclipseBimbaKhemraj({sunSpeedVikala,moonSpeedVikala}={}){
  posInt('sunSpeedVikala',sunSpeedVikala);posInt('moonSpeedVikala',moonSpeedVikala);
  const surya=whole(2*sunSpeedVikala/11),chandra=whole(moonSpeedVikala/74);
  const bhu=whole((moonSpeedVikala-716*60)/22)+32*60-whole(sunSpeedVikala/7);
  if(Math.min(surya,chandra,bhu)<=0)throw new Error('बिम्ब धनात्मक चाहिए');
  return {suryaPratiAngula:surya,chandraPratiAngula:chandra,bhuPratiAngula:bhu};
}
/** पृ.87–90: पूर्ण प्रत्यंगुल ग्रहण, स्थिति/मर्द व संपर्क काल। */
export function eclipseContactsKhemraj({bhuPratiAngula,chandraPratiAngula,sharaPratiAngula,vyangya,midPala}={}){
  posInt('bhuPratiAngula',bhuPratiAngula);posInt('chandraPratiAngula',chandraPratiAngula);
  assertInteger('sharaPratiAngula',sharaPratiAngula,{min:0});assertInteger('midPala',midPala,{min:0});
  assertFinite('vyangya',vyangya);
  const k=normalizeDegrees(vyangya),folded=Math.min(k,360-k),bhuja=Math.min(folded,180-folded);
  const khanda=whole((bhuPratiAngula+chandraPratiAngula)/2);
  const grasa=khanda-sharaPratiAngula;
  if(bhuja>=14||grasa<=0)return {exists:false,khanda,grasa:0};
  const khagrasa=Math.max(0,grasa-chandraPratiAngula);
  const sthiti=whole(Math.sqrt(10*(khanda+sharaPratiAngula)*grasa)*5/6/chandraPratiAngula*60);
  const dalantara=whole(Math.abs(bhuPratiAngula-chandraPratiAngula)/2);
  const marda=khagrasa>0?whole(Math.sqrt(10*(dalantara+sharaPratiAngula)*khagrasa)*5/6/chandraPratiAngula*60):0;
  const inward=whole(2*bhuja);
  const correction=(k<90||k>=180&&k<270)?inward:-inward;
  if(Math.abs(correction)>sthiti||khagrasa>0&&Math.abs(correction)>marda)throw new Error('स्थिति-संस्कार मध्यस्थिति/मर्द से बड़ा');
  const sparshaPala=midPala-(sthiti+correction),mokshaPala=midPala+(sthiti-correction);
  const result={exists:true,khanda,grasa,khagrasa,sthiti:time(sthiti),marda:time(marda),correctionPala:correction,
    mid:time(midPala),sparsha:time(sparshaPala),moksha:time(mokshaPala),parvaDuration:time(mokshaPala-sparshaPala),sammilana:null,unmilana:null,totalityDuration:null};
  if(khagrasa>0){result.sammilana=time(midPala-marda-correction);result.unmilana=time(midPala+marda-correction);result.totalityDuration=time(2*marda);}
  return result;
}
/** पृ.91: स्पर्श से बीते अथवा मोक्ष तक शेष पल का तत्स्थिति से अनुपात × ग्रास +1;15। */
export function ishtaGrasaKhemraj({grasaPratiAngula,elapsedOrRemainingPala,sthitiPala}={}){
  assertInteger('grasaPratiAngula',grasaPratiAngula,{min:0});
  assertInteger('elapsedOrRemainingPala',elapsedOrRemainingPala,{min:0});posInt('sthitiPala',sthitiPala);
  if(elapsedOrRemainingPala>sthitiPala)throw new Error('इष्ट पल स्थिति से बड़ा');
  return whole(grasaPratiAngula*elapsedOrRemainingPala/sthitiPala)+75;
}
