// खेमराज 1925 मुद्रित पृ.78–83, श्लोक 24–27।
// ये ग्रन्थ के ज्योतिषीय दिशा-गणित के नियम हैं, आधुनिक आकाशीय अज़िमुथ का दावा नहीं।
import {assertFinite,assertNonNegative} from '../core/validate.mjs';
import {sthulaKrantiKhemraj,bhujaFromSthulaKrantiKhemraj} from './kranti-khemraj.mjs';
const q60=n=>Math.floor(n*60+1e-9)/60;
const q3600=n=>Math.floor(n*3600+1e-9)/3600;
function dir(n){return n===0?'शून्य':n>0?'उत्तर':'दक्षिण';}
/** श्लोक 24, पृ.78–79: दिनमान और यन्त्रजोन्नतांश से दिगंश। */
export function digamshaKhemraj({dinamanaGhati,yantraDeg}={}){
  assertNonNegative('dinamanaGhati',dinamanaGhati);assertNonNegative('yantraDeg',yantraDeg);
  if(dinamanaGhati>60||yantraDeg>=90)throw new Error('दिनमान 0–60 और यन्त्रजोन्नतांश 0–90 (90 से कम) होना चाहिए');
  const dayTerm=(dinamanaGhati-30)*11;
  const yantraKranti=sthulaKrantiKhemraj(yantraDeg).magnitude;
  const difference=dayTerm-yantraKranti;
  const kotiKranti=sthulaKrantiKhemraj(90-yantraDeg).magnitude;
  if(kotiKranti<=0)throw new Error('कोटि की क्रान्ति शून्य');
  const apama=q3600(Math.abs(difference)*8/kotiKranti);
  const magnitude=bhujaFromSthulaKrantiKhemraj(apama);
  const signedDeg=Math.sign(difference)*magnitude||0;
  return {dayTerm,yantraKranti,difference,kotiKranti,apama,magnitude,signedDeg,direction:dir(signedDeg)};
}

/**
 * श्लोक 26, पृ.79–82: नलिकाबन्धन हेतु भुज-कोटि के संख्यात्मक घटक।
 * ग्रह की अक्षांश/शर और दृक्-संस्कृत स्पष्ट क्रान्ति पहले से साधित input है।
 * signedKrantiDeg उत्तर धन, दक्षिण ऋण। शंकु की मानक लम्बाई 12 अंगुल।
 */
export function nalikaBhujaKotiKhemraj({signedKrantiDeg,karnaAngula,akshaKarnaAngula,palabhaAngula}={}){
  assertFinite('signedKrantiDeg',signedKrantiDeg);
  for(const [k,val] of Object.entries({karnaAngula,akshaKarnaAngula,palabhaAngula}))assertNonNegative(k,val);
  if(karnaAngula<12||akshaKarnaAngula<12)throw new Error('कर्ण/अक्षकर्ण 12 अंगुल से कम नहीं');
  // मध्य भुज = स्पष्ट क्रान्ति × इष्टकर्ण × अक्षकर्ण /700।
  const madhyamaBhuja=Math.sign(signedKrantiDeg)*q60(Math.abs(signedKrantiDeg)*karnaAngula*akshaKarnaAngula/700)||0;
  // पलभा दक्षिण मानी गयी है।
  const signedBhuja=madhyamaBhuja-palabhaAngula;
  const bhujaAngula=Math.abs(signedBhuja);
  const shadowSquare=q60(karnaAngula**2)-144;
  if(shadowSquare<0)throw new Error('छाया का वर्ग ऋणात्मक');
  const shadowAngula=q60(Math.sqrt(shadowSquare));
  const kotiSquare=q60(shadowAngula**2)-q60(bhujaAngula**2);
  if(kotiSquare<0)throw new Error('भुज छाया से बड़ा; input असंगत');
  const kotiAngula=q60(Math.sqrt(kotiSquare));
  return {madhyamaBhuja,signedBhuja,bhujaAngula,direction:dir(signedBhuja),shadowAngula,kotiAngula};
}
