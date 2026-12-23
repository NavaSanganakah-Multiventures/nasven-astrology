// ग्रहलाघव 1925, मुद्रित पृ.67–72, श्लोक 11–16।
import {assertFinite,assertNonNegative,normalizeDegrees} from '../core/validate.mjs';
const whole = n=>Math.floor(n*3600+1e-9)/3600;
export const KRANTI_ANKA=Object.freeze([0,40,80,117,151,181,206,224,236,240]);
export const KRANTI_KHANDA=Object.freeze([40,40,37,34,30,25,18,12,4]);
export const STHULA_KRANTI_KHANDA=Object.freeze([6,6,5,4,2,1]);
function bhujaAndSign(sayana) {
  const k=normalizeDegrees(sayana), reduced=Math.min(k,360-k);
  return {bhuja:Math.min(reduced,180-reduced),sign:k<180?1:-1};
}
function result(bhuja,sign,magnitude) {
  return {bhuja, magnitude, deg:magnitude===0?0:sign*magnitude, direction:magnitude===0?'शून्य':sign>0?'उत्तर':'दक्षिण'};
}
function interpolate(bhuja,parts,width,scale=1){
  const i=Math.min(Math.floor(bhuja/width),parts.length-1);
  const sum=parts.slice(0,i).reduce((a,b)=>a+b,0);
  const partial=whole(parts[i]*(bhuja-i*width)/width);
  return whole((sum+partial)/scale);
}
/** श्लोक 11, पृ.67–68: 10 अंश के खंड, दो क्रमागत क्रान्ति अङ्क में अन्तर्वेशन। */
export function krantiKhemraj(sunSayanaDeg){
  const {bhuja,sign}=bhujaAndSign(sunSayanaDeg);
  const i=Math.min(Math.floor(bhuja/10),8);
  const partial=whole((KRANTI_ANKA[i+1]-KRANTI_ANKA[i])*(bhuja-i*10)/10);
  return result(bhuja,sign,whole((KRANTI_ANKA[i]+partial)/10));
}
/** श्लोक 12, पृ.68–69: संचयी अङ्क की जगह खंडों का योग। */
export function krantiFromKhandasKhemraj(sunSayanaDeg){
  const {bhuja,sign}=bhujaAndSign(sunSayanaDeg);
  return result(bhuja,sign,interpolate(bhuja,KRANTI_KHANDA,10,10));
}
/** श्लोक 13, पृ.70: स्थूल क्रान्ति, 15 अंश के खंड। */
export function sthulaKrantiKhemraj(sunSayanaDeg){
  const {bhuja,sign}=bhujaAndSign(sunSayanaDeg);
  return result(bhuja,sign,interpolate(bhuja,STHULA_KRANTI_KHANDA,15));
}
/** श्लोक 14, पृ.70–71: स्थूल क्रान्ति से भुज अंश, कक्ष/गोल अलग से चाहिए। */
export function bhujaFromSthulaKrantiKhemraj(krantiDeg){
  assertFinite('krantiDeg',krantiDeg);
  let remaining=Math.abs(krantiDeg),i=0;
  if(remaining>24)throw new Error('स्थूल क्रान्ति 24 अंश से अधिक नहीं');
  while(i<STHULA_KRANTI_KHANDA.length&&remaining>=STHULA_KRANTI_KHANDA[i]){
    remaining-=STHULA_KRANTI_KHANDA[i++];
  }
  return i===6?90:whole(i*15+remaining*15/STHULA_KRANTI_KHANDA[i]);
}
/** श्लोक 15, पृ.71–72: दिनार्ध से स्थूल सूर्य क्रान्ति। */
export function krantiFromDinardhaKhemraj({dinardhaGhati,palabhaAngula}={}){
  assertNonNegative('dinardhaGhati',dinardhaGhati);assertNonNegative('palabhaAngula',palabhaAngula);
  if(palabhaAngula===0||dinardhaGhati>30)throw new Error('पलभा धनात्मक तथा दिनार्ध 0–30 घटी में चाहिए');
  const chara=(dinardhaGhati-15)*60;
  if(Math.abs(chara)<1e-9)return {charaPala:0,deg:0,direction:'शून्य'};
  const magnitude=whole(whole(Math.abs(chara)*9/8/palabhaAngula)+25/60);
  return {charaPala:chara,deg:Math.sign(chara)*magnitude,direction:chara>0?'उत्तर':'दक्षिण'};
}
/** श्लोक 16, पृ.72: मध्याह्न नतांश, उन्नतांश और पराख्य। उत्तर अक्षांश/क्रान्ति धनात्मक। */
export function noonAnglesKhemraj({latitudeDeg,krantiDeg}={}){
  assertFinite('latitudeDeg',latitudeDeg);assertFinite('krantiDeg',krantiDeg);
  if(Math.abs(latitudeDeg)>=90||Math.abs(krantiDeg)>24)throw new Error('अक्षांश/क्रान्ति परास से बाहर');
  const nata=latitudeDeg-krantiDeg;
  const unnata=90-Math.abs(nata);
  if(unnata<0)throw new Error('मध्याह्न उन्नतांश ऋणात्मक');
  return {nataDeg:nata,nataDirection:nata===0?'शून्य':nata>0?'दक्षिण':'उत्तर',unnataDeg:unnata,parakhyaDeg:sthulaKrantiKhemraj(unnata).magnitude};
}
