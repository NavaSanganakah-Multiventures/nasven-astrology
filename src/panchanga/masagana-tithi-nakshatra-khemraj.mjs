// Khemraj 1925 printed pp200–202 (PDF216–218), shlokas 6–8.
// Source inputs from pp197–200 masagana arithmetic; integer pala, not degrees.
import {assertInteger} from '../core/validate.mjs';
const UNIT=3600,GHATI=60;
// Shloka 8, p202: twice tithi in ghati minus one sixth of that product.
const TITHI_SANSKARA_PALA_PER_TITHI=2*GHATI-(2*GHATI)/6;
const mod=(n,m)=>((n%m)+m)%m;
const checked=n=>{if(!Number.isSafeInteger(n))throw new Error('source calculation exceeds safe integer range');return n;};
function input(label,n,max){assertInteger(label,n,{min:0,max});return checked(n);}
function signed(label,n){assertInteger(label,n);return checked(n);}
function parts(n,period){const totalPala=mod(checked(n),period*UNIT);return {totalPala,index:Math.floor(totalPala/UNIT),ghati:Math.floor(totalPala%UNIT/GHATI),pala:totalPala%GHATI};}
/** p201 shloka6 pinda correction table for first half-cycle; 0 is continuous cycle endpoint. */
export const PINDA_PHALA_GHATI=Object.freeze([0,5,10,15,19,22,24,25,24,22,19,15,10,5,0]);
function signedPindaPhala(i){const k=mod(i,28);return (k<=14?PINDA_PHALA_GHATI[k]:-PINDA_PHALA_GHATI[k-14])*GHATI;}
/** pp200–201: tithi added to pinda and normalized mod28; take whole pala magnitude of interpolation, then sign. */
export function masaganaPindaPhalaKhemraj({pindaDhruvaPala,tithi}={}){
  input('pindaDhruvaPala',pindaDhruvaPala,28*UNIT-1);input('tithi',tithi,30);
  const pinda=parts(pindaDhruvaPala+tithi*UNIT,28);
  const basePala=signedPindaPhala(pinda.index),nextPala=signedPindaPhala(pinda.index+1);
  const delta=nextPala-basePala;
  const interpolationPala=(Math.sign(delta)*Math.floor(Math.abs(delta)*(pinda.totalPala%UNIT)/UNIT))||0;
  return {pinda,basePala,nextPala,interpolationPala,correctionPala:basePala+interpolationPala};
}
/** pp201–202 shloka7: add tithi to vara, subtract tithi ghati, then signed solar/pinda corrections. */
export function masaganaSphutaTithiKhemraj({varadiPala,tithi,solarCorrectionPala,pindaCorrectionPala}={}){
  input('varadiPala',varadiPala,7*UNIT-1);input('tithi',tithi,30);
  signed('solarCorrectionPala',solarCorrectionPala);signed('pindaCorrectionPala',pindaCorrectionPala);
  const mean=parts(varadiPala+tithi*UNIT-tithi*GHATI,7);
  const solarCorrected=parts(checked(mean.totalPala+solarCorrectionPala),7);
  const corrected=parts(checked(solarCorrected.totalPala+pindaCorrectionPala),7);
  return {mean,solarCorrected,corrected};
}
/** p202 shloka8: source ordinal (1 Ashvini, 2 Bharani, ... 27 Revati); remaining time not elapsed.
 * Whole tithi fraction + (2 tithi - sixth of product) ghati - solar signed correction - dhruva fraction;
 * if remaining fraction >=1 day decrement ordinal; if negative increment ordinal. */
export function masaganaSphutaNakshatraKhemraj({nakshatraDhruvaPala,tithi,tithiVaradiPala,solarCorrectionPala}={}){
  input('nakshatraDhruvaPala',nakshatraDhruvaPala,27*UNIT-1);input('tithi',tithi,30);
  input('tithiVaradiPala',tithiVaradiPala,7*UNIT-1);signed('solarCorrectionPala',solarCorrectionPala);
  const baseIndex=mod(Math.floor(nakshatraDhruvaPala/UNIT)+tithi,27);
  const rawRemainingPala=checked((tithiVaradiPala%UNIT)+tithi*TITHI_SANSKARA_PALA_PER_TITHI-solarCorrectionPala-(nakshatraDhruvaPala%UNIT));
  const dayCarry=Math.floor(rawRemainingPala/UNIT);
  const ordinal=mod(baseIndex-dayCarry-1,27)+1;
  const remainingPala=mod(rawRemainingPala,UNIT);
  return {baseIndex,rawRemainingPala,dayCarry,ordinal,remainingPala,ghati:Math.floor(remainingPala/GHATI),pala:remainingPala%GHATI};
}
