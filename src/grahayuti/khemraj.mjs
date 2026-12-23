// Khemraj 1925 printed pp.178–183. Table uses Guru divisor 16, prose 6; no Guru example.
import {assertInteger} from '../core/validate.mjs';
const C=1296000,mod=n=>((n%C)+C)%C,sw=n=>Math.sign(n)*Math.floor(Math.abs(n))||0;
const BIMBA=Object.freeze({mangala:[5,21],budha:[6,12],guru:[7,16],shukra:[9,24],shani:[5,3]});
export function grahaYutiBimbaKhemraj({planet,shighraKarnaVikala}={}){
 if(!Object.prototype.hasOwnProperty.call(BIMBA,planet))throw new Error('unknown tara');
 assertInteger('shighraKarnaVikala',shighraKarnaVikala,{min:1});
 const [factor,divisor]=BIMBA[planet],correctionKala=sw((39600-shighraKarnaVikala)*factor/(divisor*60));
 const bimbaPratiAngula=Math.floor((factor*60+correctionKala)/3);
 if(bimbaPratiAngula<0)throw new Error('negative bimba outside source domain');
 return {correctionKala,bimbaPratiAngula};
}
export function grahaYutiTimeKhemraj({firstVikala,secondVikala,firstSpeedVikala,secondSpeedVikala}={}){
 for(const [k,n] of Object.entries({firstVikala,secondVikala,firstSpeedVikala,secondSpeedVikala}))assertInteger(k,n);
 const diff=mod(secondVikala-firstVikala+C/2)-C/2,relative=firstSpeedVikala-secondSpeedVikala;
 if(relative===0)return {signedIntervalPala:null,state:diff===0?'coincident':'undefined',firstAtYutiVikala:null,secondAtYutiVikala:null};
 // The source outputs whole pala with position displacements in whole vikala.
 // Keep the time direction from the exact quotient even when under one pala;
 // 'now' means exact coincidence in longitude, not a truncated nonzero interval.
 const exactIntervalPala=diff*3600/relative;
 const signedIntervalPala=sw(exactIntervalPala);
 return {signedIntervalPala,state:exactIntervalPala>0?'future':exactIntervalPala<0?'past':'now',
 firstAtYutiVikala:mod(firstVikala+sw(firstSpeedVikala*signedIntervalPala/3600)),secondAtYutiVikala:mod(secondVikala+sw(secondSpeedVikala*signedIntervalPala/3600))};
}
export function grahaYutiSeparationKhemraj({firstSharaPratiAngula,secondSharaPratiAngula,firstBimbaPratiAngula,secondBimbaPratiAngula}={}){
 assertInteger('firstSharaPratiAngula',firstSharaPratiAngula);assertInteger('secondSharaPratiAngula',secondSharaPratiAngula);
 assertInteger('firstBimbaPratiAngula',firstBimbaPratiAngula,{min:1});assertInteger('secondBimbaPratiAngula',secondBimbaPratiAngula,{min:1});
 const d=firstSharaPratiAngula-secondSharaPratiAngula,separationPratiAngula=Math.abs(d),halfSumPratiAngula=(firstBimbaPratiAngula+secondBimbaPratiAngula)/2;
 return {separationPratiAngula,halfSumPratiAngula,disksOverlap:separationPratiAngula<halfSumPratiAngula,firstRelativeDirection:d>0?'north':d<0?'south':'equal'};
}
