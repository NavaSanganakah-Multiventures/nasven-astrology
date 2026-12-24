// Original 1925 Khemraj pp172–174: known star dhruva to source meridian lagna and night pala.
import {assertInteger} from '../core/validate.mjs';
import {localStarDhruvaKhemraj,starMeridianHalfDayKhemraj,starNightTimeKhemraj,starRiseSetLagnaKhemraj} from '../nakshatra/chhaya-khemraj.mjs';
import {charaKhanda} from '../core/akshansha.mjs';
import {udayaFromCharaKhandas} from '../triprashna/udaya.mjs';
const C=1296000,S=108000,H=C/2,DAY=3600;
const mod=x=>((x%C)+C)%C,sign=x=>Math.floor(x/S);
function keys(input,required,optional=[]){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 for(const k of Object.keys(input))if(!required.includes(k)&&!optional.includes(k))throw new Error('Unsupported input: '+k);
 for(const k of required)if(!Object.hasOwn(input,k))throw new Error('Missing required input: '+k);
}
function sourceLocation({name,palabhaPratiAngula,ayanamshaVikala}){
 // Northern source rising table verified at Kashi; no guessed southern geometry.
 assertInteger('palabhaPratiAngula',palabhaPratiAngula,{min:0,max:Math.floor(Number.MAX_SAFE_INTEGER/(76*60))});
 assertInteger('ayanamshaVikala',ayanamshaVikala,{min:0,max:C-1});
 const localDhruva=localStarDhruvaKhemraj({name,signedPalabhaPratiAngula:palabhaPratiAngula});
 const charaKhandas=charaKhanda(palabhaPratiAngula/60).map(x=>Math.floor(x.angula+x.vikala/60));
 const udaya=udayaFromCharaKhandas(charaKhandas);
 return {localDhruva,charaKhandas,udaya,ayanamshaVikala};
}
/** p172 chara uses base dhruva + ayanamsha without shara correction;
 * whole chara khanda and pala preserve printed convention. */
export function starMeridianLagnaKhemraj(input){
 keys(input,['name','palabhaPratiAngula','ayanamshaVikala']);
 const loc=sourceLocation(input);
 const baseSayanaVikala=mod(loc.localDhruva.baseVikala+loc.ayanamshaVikala);
 const arc=Math.min(baseSayanaVikala,C-baseSayanaVikala),bhuja=Math.min(arc,H-arc);
 const k=Math.min(2,Math.floor(bhuja/S));
 const wholeCharaPala=loc.charaKhandas.slice(0,k).reduce((a,x)=>a+x,0)+Math.floor(loc.charaKhandas[k]*(bhuja-k*S)/S);
 const signedCharaPala=baseSayanaVikala<H?wholeCharaPala:-wholeCharaPala||0;
 const halfDayPala=starMeridianHalfDayKhemraj(signedCharaPala);
 if(halfDayPala<=0||halfDayPala>=DAY/2)throw new Error('Source meridian requires finite day and night');
 let r=sign(baseSayanaVikala), bhogyaPala=Math.floor((S-baseSayanaVikala%S)*loc.udaya[r]/S);
 let lagnaSayanaVikalaExact;
 if(halfDayPala<bhogyaPala){
  lagnaSayanaVikalaExact=mod(baseSayanaVikala+halfDayPala*S/loc.udaya[r]);
 }else{
  let remaining=halfDayPala-bhogyaPala;
  r=(r+1)%12;
  while(remaining>=loc.udaya[r]){remaining-=loc.udaya[r];r=(r+1)%12;}
  lagnaSayanaVikalaExact=r*S+remaining*S/loc.udaya[r];
 }
 const lagnaSayanaVikala=Math.floor(lagnaSayanaVikalaExact+1e-8);
 return {...loc,baseSayanaVikala,signedCharaPala,halfDayPala,bhogyaPala,lagnaSayanaVikalaExact,lagnaSayanaVikala,
  lagnaNirayanaVikala:mod(lagnaSayanaVikala-loc.ayanamshaVikala)};
}
function nightParts(anchor,lagna,udaya){
 const first=sign(anchor),last=sign(lagna);
 if(first===last){
  const delta=lagna-anchor;
  const exact=Math.abs(delta)*udaya[first]/S;
  // A backwards fractional segment is rounded up before subtracting from a full day.
  return {sameSign:true,elapsedPala:delta<0?DAY-Math.ceil(exact-1e-8):Math.floor(exact+1e-8)};
 }
 const bhogyaPala=Math.floor((S-anchor%S)*udaya[first]/S);
 const bhuktaPala=Math.floor((lagna%S)*udaya[last]/S+1e-8);
 const intermediateUdayaPala=[];
 for(let i=(first+1)%12;i!==last;i=(i+1)%12)intermediateUdayaPala.push(udaya[i]);
 return {bhogyaPala,bhuktaPala,intermediateUdayaPala,elapsedPala:starNightTimeKhemraj({bhogyaPala,bhuktaPala,intermediateUdayaPala})};
}
/** pp173–174 night elapsed from supplied true Sun and known star position.
 * Not a modern star coordinate, observed visibility, or civil-time prediction. */
export function starNightFromDhruvaKhemraj(input){
 keys(input,['name','palabhaPratiAngula','ayanamshaVikala','sunVikala','event'],['nightLengthPala']);
 const {name,palabhaPratiAngula,ayanamshaVikala,sunVikala,event,nightLengthPala}=input;
 if(Object.hasOwn(input,'nightLengthPala'))assertInteger('nightLengthPala',nightLengthPala,{min:1,max:DAY-1});
 assertInteger('sunVikala',sunVikala,{min:0,max:C-1});
 if(!['rise','meridian','set'].includes(event))throw new Error('event must be rise, meridian or set');
 const loc=sourceLocation({name,palabhaPratiAngula,ayanamshaVikala});
 const riseSet=starRiseSetLagnaKhemraj({name,signedPalabhaPratiAngula:palabhaPratiAngula});
 const meridian=event==='meridian'?starMeridianLagnaKhemraj({name,palabhaPratiAngula,ayanamshaVikala}):null;
 const lagnaNirayanaVikala=meridian?.lagnaNirayanaVikala??(event==='rise'?riseSet.riseLagnaVikala:riseSet.setLagnaVikala);
 const lagnaSayanaVikala=mod(lagnaNirayanaVikala+ayanamshaVikala);
 const anchorSayanaVikala=mod(sunVikala+ayanamshaVikala+H);
 const elapsedCandidate=nightParts(anchorSayanaVikala,meridian?.lagnaSayanaVikalaExact??lagnaSayanaVikala,loc.udaya);
 const roundedLagnaNight=meridian?nightParts(anchorSayanaVikala,lagnaSayanaVikala,loc.udaya):null;
 return {source:'grahalaghava-khemraj-1925',scope:'source star dhruva and true Sun; historical night elapsed, not sky visibility or civil time',
  event,...loc,riseSet,meridian,anchorSayanaVikala,lagnaNirayanaVikala,lagnaSayanaVikala,elapsedCandidate,roundedLagnaNight,
  nightLengthPala:nightLengthPala??null,withinSuppliedNight:nightLengthPala===undefined?null:elapsedCandidate.elapsedPala<nightLengthPala};
}
