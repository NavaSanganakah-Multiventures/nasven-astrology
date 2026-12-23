// Khemraj 1925, printed pp197–200 (PDF213–216), chapter Panchanga-chandragrahananayana, shlokas 1–5.
// Vara/nakshatra/pinda are counted in source units with 60 ghati per unit and 60 pala per ghati.
import {assertInteger} from '../core/validate.mjs';
const UNIT=3600,GHATI=60;
const mod=(n,m)=>((n%m)+m)%m;
function count(label,n){assertInteger(label,n,{min:0});if(!Number.isSafeInteger(n))throw new Error(`${label} must be safe integer`);return n;}
function checked(n){if(!Number.isSafeInteger(n))throw new Error('source calculation exceeds safe integer range');return n;}
function parts(n,period){const totalPala=mod(checked(n),period*UNIT);return {totalPala,index:Math.floor(totalPala/UNIT),ghati:Math.floor(totalPala%UNIT/GHATI),pala:totalPala%GHATI};}
/** p197 shloka1: one-and-half masagana in days and ghati, one-third as ghati; additive dhruva. */
export function masaganaTithiVaradiKhemraj({masagana,chakra,signedDeshantaraPala=0}={}){
 count('masagana',masagana);count('chakra',chakra);assertInteger('signedDeshantaraPala',signedDeshantaraPala);checked(signedDeshantaraPala);
 const raw=checked(checked(masagana*(5400+90+20))+2*UNIT+3*GHATI+checked(chakra*(5*UNIT+9*GHATI+36)));
 return {beforeDeshantara:parts(raw,7),afterDeshantara:parts(checked(raw+signedDeshantaraPala),7)};
}
/** p198 shloka2: 27 minus (chakra x 0|7|28 plus 48 ghati), plus masagana x 2|11|0. */
export function masaganaNakshatraDhruvaKhemraj({masagana,chakra}={}){
 count('masagana',masagana);count('chakra',chakra);
 const cycleTerm=checked(chakra*(7*GHATI+28));
 const monthTerm=checked(masagana*(2*UNIT+11*GHATI));
 return parts(checked(checked(27*UNIT-cycleTerm-48*GHATI)+monthTerm),27);
}
/** pp198–199 shloka3: chakra x 21|5|9; 2 masagana pinda + half masagana ghati + 14|9. */
export function masaganaPindaDhruvaKhemraj({masagana,chakra}={}){
 count('masagana',masagana);count('chakra',chakra);
 return parts(checked(checked(chakra*(21*UNIT+5*GHATI+9))+checked(masagana*(2*UNIT+30))+14*UNIT+9*GHATI),28);
}
/** p199 shloka4: 27 solar nakshatra correction values, ghati, Ashvini onwards. */
export const SURYA_NAKSHATRA_CORRECTION_GHATI=Object.freeze([11,10,8,6,4,2,0,-3,-5,-7,-9,-10,-11,-10,-10,-9,-8,-6,-3,0,2,4,6,8,9,10,11]);
/** pp199–200 shloka5: mean solar nakshatra dhruva plus tithi x 4 and one twelfth of product in ghati.
 * Source example interpolation is whole pala of the difference between adjacent signed corrections. */
export function masaganaSuryaNakshatraKhemraj({nakshatraDhruvaPala,tithi}={}){
 count('nakshatraDhruvaPala',nakshatraDhruvaPala);assertInteger('tithi',tithi,{min:0,max:30});
 if(nakshatraDhruvaPala>=27*UNIT)throw new Error('nakshatra dhruva must be normalized');
 const mean=parts(nakshatraDhruvaPala+tithi*260,27);
 const i=mean.index,base=SURYA_NAKSHATRA_CORRECTION_GHATI[i]*GHATI;
 const next=SURYA_NAKSHATRA_CORRECTION_GHATI[(i+1)%27]*GHATI;
 // Source p200 obtains the whole pala of the magnitude, then applies direction.
 const delta=next-base;
 const magnitudePala=Math.floor(Math.abs(delta)*(mean.totalPala%UNIT)/UNIT);
 const interpolated=Math.sign(delta)*magnitudePala;
 const correctionPala=base+interpolated;
 return {mean,correctionPala,corrected:parts(mean.totalPala+correctionPala,27)};
}
