// Arithmetic conversion only: one pala = 24 civil seconds, no calendar inference.
import {assertNonNegative} from '../core/validate.mjs';
export function sourceClockFromSerialPala(serialPala){
 assertNonNegative('serialPala',serialPala);
 if(serialPala>=7200)throw new Error('source clock requires current or following day');
 const dayOffset=Math.floor(serialPala/3600);
 return {dayOffset,secondsFromMidnight:(serialPala-dayOffset*3600)*24};
}
