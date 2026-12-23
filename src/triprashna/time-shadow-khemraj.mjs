// खेमराज मुद्रित पृ.62–63, नतकाल/उन्नतकाल और अक्ष-कर्ण (श्लोक 6–7)।
import {assertNonNegative} from '../core/validate.mjs';
/** इष्टकाल सूर्योदय से बीता पल, दिनार्ध पल में। सूर्योदय से सूर्यास्त के बीच। */
export function nataUnnataKhemraj({elapsedPala,dinardhaPala}={}){
  assertNonNegative('elapsedPala',elapsedPala);assertNonNegative('dinardhaPala',dinardhaPala);
  if(dinardhaPala<=0||dinardhaPala>1800||elapsedPala>2*dinardhaPala)throw new Error('इष्टकाल दिनमान के भीतर और दिनार्ध 0–1800 में होना चाहिए');
  const beforeNoon=elapsedPala<=dinardhaPala;
  const unnataPala=beforeNoon?elapsedPala:2*dinardhaPala-elapsedPala;
  return {beforeNoon,unnataPala,nataPala:dinardhaPala-unnataPala};
}
/** पृ.63: बारह अंगुल शंकु के लिये अक्ष-कर्ण = 12 + पलभा²/25। */
export function akshaKarnaKhemraj(palabha){
  assertNonNegative('पलभा',palabha);
  const angula=12+palabha*palabha/25;
  const full=Math.floor(angula*60+1e-9);
  return {angula,wholeAngula:Math.floor(full/60),pratiAngula:full%60};
}
