// Khemraj 1925 printed pp.175–178: traditional crescent orientation.
import {assertInteger} from '../core/validate.mjs';
const circle=1296000,mod=n=>((n%circle)+circle)%circle;
// p175–176: tithi distance from new Moon, not an absolute paksha/30-tithi index.
// Shukla: elapsed since Pratipada; Krishna: remaining tithi up to Amavasya.
// The source observes the first/last quarter (up to 8 tithis). Zero is excluded
// because the valana formula divides by 2*t and the crescent is not visible.
function tithi(t){assertInteger('tithiPala',t,{min:1,max:28800});return t/3600;}
export function shringonnatiMoonKhemraj({sunVikala,tithiPala,paksha}={}){
 assertInteger('sunVikala',sunVikala);const t=tithi(tithiPala);
 if(!['shukla','krishna'].includes(paksha))throw new Error('paksha must be shukla or krishna');
 const elongationVikala=Math.floor(t*43200+1e-9);
 return {observation:paksha==='shukla'?'sunset':'sunrise',elongationVikala,moonVikala:mod(sunVikala+(paksha==='shukla'?elongationVikala:-elongationVikala))};
}
export function shringonnatiValanaKhemraj({tithiPala,palabhaPratiAngula,sunKrantiVikala,moonKrantiVikala}={}){
 const t=tithi(tithiPala);assertInteger('palabhaPratiAngula',palabhaPratiAngula,{min:0});
 assertInteger('sunKrantiVikala',sunKrantiVikala);assertInteger('moonKrantiVikala',moonKrantiVikala);
 const preliminaryVikala=Math.floor((16*t-t*t)*palabhaPratiAngula*60/15);
 const combinedVikala=preliminaryVikala+sunKrantiVikala-moonKrantiVikala;
 const signedValanaPratiAngula=Math.sign(combinedVikala)*Math.floor(Math.abs(combinedVikala)/(2*t*60))||0;
 return {preliminaryVikala,combinedVikala,signedValanaPratiAngula,sitaPratiAngula:Math.floor(4*t*60/5),
 raisedHorn:signedValanaPratiAngula>0?'north':signedValanaPratiAngula<0?'south':'equal'};
}
