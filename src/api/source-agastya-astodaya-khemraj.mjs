// Khemraj 1925 pp155–156 shloka21 and printed example.
import {wholePalabhaPratiAngulaOrNull} from './local-time-khemraj.mjs';
import {agastyaAstodayaKhemraj} from '../astodaya/planet-khemraj.mjs';
import {degreesToDms} from '../core/units.mjs';

/** Printed nonnegative branch: eight times measured palabha subtracted from 78°, added to 98°. */
export function sourceAgastyaAstodayaKhemraj(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
 for(const k of Object.keys(input))if(k!=='measuredPalabha')throw new Error('Unsupported input: '+k);
 const {measuredPalabha}=input;
 const palabhaPratiAngula=wholePalabhaPratiAngulaOrNull(measuredPalabha);
 if(palabhaPratiAngula===null)throw new Error('measuredPalabha must correspond to whole pratiangula');
 if(8*palabhaPratiAngula>78*60)throw new Error('Agastya source nonnegative branch exceeded');
 const r=agastyaAstodayaKhemraj(palabhaPratiAngula);
 const point=vikala=>({vikala,deg:vikala/3600,dms:degreesToDms(vikala/3600)});
 return {source:'grahalaghava-khemraj-1925',scope:'traditional Sun-longitude thresholds, not date or actual visibility',
  measuredPalabha,palabhaPratiAngula,correctionVikala:8*palabhaPratiAngula*60,
  sunAtSet:point(r.sunAtSetVikala),sunAtRise:point(r.sunAtRiseVikala)};
}
