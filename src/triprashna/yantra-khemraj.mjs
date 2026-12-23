// खेमराज 1925, मुद्रित पृ.73–78, श्लोक 17–23।
import {assertFinite,assertNonNegative} from '../core/validate.mjs';
import {sthulaKrantiKhemraj,bhujaFromSthulaKrantiKhemraj} from './kranti-khemraj.mjs';
const q3600=n=>Math.floor(n*3600+1e-9)/3600;
const q60=n=>Math.floor(n*60+1e-9)/60;
function positive(name,v){assertFinite(name,v);if(v<=0)throw new Error(`${name} धनात्मक चाहिए`);return v;}
function validBounds(dinardhaGhati,parakhyaDeg){
  positive('dinardhaGhati',dinardhaGhati);positive('parakhyaDeg',parakhyaDeg);
  if(dinardhaGhati>30||parakhyaDeg>24)throw new Error('दिनार्ध या पराख्य परास से बाहर');
}
function angles(unnataGhati,dinardhaGhati,parakhyaDeg){
  assertNonNegative('unnataGhati',unnataGhati);validBounds(dinardhaGhati,parakhyaDeg);
  if(unnataGhati>dinardhaGhati||parakhyaDeg>24)throw new Error('उन्नतकाल या पराख्य परास से बाहर');
  const bhuja=q3600(unnataGhati*90/dinardhaGhati);
  const kranti=sthulaKrantiKhemraj(bhuja).magnitude;
  return {bhuja,kranti};
}
/** श्लोक 17, पृ.73: उन्नतकाल से इष्टकर्ण, भाज्य 6912। */
export function karnaFromUnnataKhemraj({unnataGhati,dinardhaGhati,parakhyaDeg}={}){
  const {bhuja,kranti}=angles(unnataGhati,dinardhaGhati,parakhyaDeg);
  const divisor=q3600(kranti*parakhyaDeg);
  if(!divisor)throw new Error('उदय/अस्त पर कर्ण परिमित नहीं');
  return {bhuja,kranti,divisor,karnaAngula:q60(6912/divisor)};
}
/** श्लोक 18, पृ.73–74: इष्टकर्ण से उन्नतकाल। */
export function unnataFromKarnaKhemraj({karnaAngula,dinardhaGhati,parakhyaDeg}={}){
  positive('karnaAngula',karnaAngula);validBounds(dinardhaGhati,parakhyaDeg);
  const kranti=q3600(q3600(6912/karnaAngula)/parakhyaDeg);
  const bhuja=bhujaFromSthulaKrantiKhemraj(kranti);
  return {kranti,bhuja,unnataGhati:q3600(bhuja*dinardhaGhati/90)};
}
/** श्लोक 19, पृ.74: उन्नतकाल से यन्त्रजोन्नतांश। */
export function yantraFromUnnataKhemraj({unnataGhati,dinardhaGhati,parakhyaDeg}={}){
  const {bhuja,kranti}=angles(unnataGhati,dinardhaGhati,parakhyaDeg);
  const yantraKranti=q3600(q3600(kranti*parakhyaDeg)/24);
  return {bhuja,kranti,yantraKranti,yantraDeg:bhujaFromSthulaKrantiKhemraj(yantraKranti)};
}
/** श्लोक 20, पृ.75: यन्त्रजोन्नतांश से उन्नतकाल; पूर्व/पश्चिम कपाल अलग। */
export function unnataFromYantraKhemraj({yantraDeg,dinardhaGhati,parakhyaDeg}={}){
  assertNonNegative('yantraDeg',yantraDeg);validBounds(dinardhaGhati,parakhyaDeg);
  if(yantraDeg>90)throw new Error('यन्त्रजोन्नतांश अधिकतम 90 अंश');
  const yantraKranti=sthulaKrantiKhemraj(yantraDeg).magnitude;
  const kranti=q3600(q3600(yantraKranti*24)/parakhyaDeg);
  const bhuja=bhujaFromSthulaKrantiKhemraj(kranti);
  return {yantraKranti,kranti,bhuja,unnataGhati:q3600(bhuja*dinardhaGhati/90)};
}
/** श्लोक 20 पश्चात् पृ.75 और श्लोक 21 पृ.76: कर्ण और यन्त्रजोन्नतांश रूपांतरण। */
export function karnaFromYantraKhemraj(yantraDeg){
  assertNonNegative('yantraDeg',yantraDeg);
  if(yantraDeg<=0||yantraDeg>90)throw new Error('यन्त्रजोन्नतांश 0 से अधिक और 90 तक');
  const kranti=sthulaKrantiKhemraj(yantraDeg).magnitude;
  if(!kranti)throw new Error('यन्त्रजोन्नतांश से क्रान्ति शून्य; कर्ण परिमित नहीं');
  return {kranti,karnaAngula:q3600(288/kranti)};
}
export function yantraFromKarnaKhemraj(karnaAngula){
  positive('karnaAngula',karnaAngula);
  if(karnaAngula<12)throw new Error('कर्ण 12 अंगुल से कम नहीं');
  const kranti=q3600(288/karnaAngula);
  return {kranti,yantraDeg:bhujaFromSthulaKrantiKhemraj(kranti)};
}
/** श्लोक 23, पृ.77–78: दिग्भुज; उत्तर धन, दक्षिण ऋण। */
export function digBhujaKhemraj({krantiDeg,akshaKarnaAngula,shadowKarnaAngula,palabhaAngula}={}){
  assertFinite('krantiDeg',krantiDeg);positive('akshaKarnaAngula',akshaKarnaAngula);positive('shadowKarnaAngula',shadowKarnaAngula);assertNonNegative('palabhaAngula',palabhaAngula);
  if(Math.abs(krantiDeg)>24)throw new Error('क्रान्ति परास से बाहर');
  const magnitude=q60(Math.abs(krantiDeg)*akshaKarnaAngula*shadowKarnaAngula/350);
  const madhyamaBhuja=Math.sign(krantiDeg)*magnitude;
  const signedAngula=madhyamaBhuja-2*palabhaAngula;
  return {madhyamaBhuja,signedAngula,magnitude:Math.abs(signedAngula),direction:signedAngula===0?'शून्य':signedAngula>0?'उत्तर':'दक्षिण'};
}
