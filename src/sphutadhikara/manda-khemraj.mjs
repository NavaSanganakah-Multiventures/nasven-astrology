// केवल खेमराज 1925 मुद्रित पृ.20–21, 26 (PDF 36–37,42)।
// पूर्ण-विकला के कार्य-चरण, पुराने निरन्तर दशमलव API से अलग।
import { assertFinite, normalizeDegrees } from '../core/validate.mjs';
import { degreesToDms } from '../core/units.mjs';
const V=3600, CIRCLE=360*V;
const cycle=x=>((x%CIRCLE)+CIRCLE)%CIRCLE;
const toVikala=deg=>cycle(Math.round(normalizeDegrees(deg)*V));

function stages(madhyaDeg,uchchaDeg,lunar){
  assertFinite('madhyaDeg',madhyaDeg);
  assertFinite('uchchaDeg',uchchaDeg);
  const mean=toVikala(madhyaDeg), uchcha=toVikala(uchchaDeg);
  // ग्रन्थ की केन्द्र-दिशा: उच्च − ग्रह; प्रथम छह राशियों में धन।
  const kendra=cycle(uchcha-mean);
  const folded=Math.min(kendra,CIRCLE-kendra);
  const bhuja=Math.min(folded,180*V-folded);
  const sign=kendra<180*V?1:-1;
  const quotientVikala=Math.floor(bhuja/(lunar?6:9));
  const complementVikala=(lunar?30:20)*V-quotientVikala;
  // पृ.26 के छपे मध्यवर्ती 207°20′54″ और 10°22′3″ निकटतम विकला से मिलते हैं।
  // पृ.20 का सूर्य उदाहरण उत्पाद तथा P/9 में पूर्ण भाग ग्रहण करता है।
  const mul=lunar?Math.round:Math.floor;
  const productVikala=mul(quotientVikala*complementVikala/V);
  const divisorPartVikala=mul(productVikala/(lunar?20:9));
  const divisorVikala=(lunar?56:57)*V-divisorPartVikala;
  const magnitudeVikala=Math.floor(productVikala*V/divisorVikala);
  const signedVikala=sign*magnitudeVikala||0;
  const totalVikala=cycle(mean+signedVikala);
  const totalDeg=totalVikala/V;
  return {meanVikala:mean,kendraVikala:kendra,kendraDeg:kendra/V,bhujaVikala:bhuja,sign,
    quotientVikala,complementVikala,productVikala,divisorPartVikala,divisorVikala,magnitudeVikala,signedVikala,
    phalaDeg:signedVikala/V,totalVikala,totalDeg,dms:degreesToDms(totalDeg)};
}
/** पृ.20–21: रवि का मन्दस्पष्ट, स्थानीय चर संस्कार अलग है। */
export function sphutaRaviKhemraj(madhyaDeg,mandoccaDeg=78){
  return stages(madhyaDeg,mandoccaDeg,false);
}
/** पृ.26: त्रिफल-संस्कृत चन्द्र और चन्द्रोच्च से स्पष्ट चन्द्र (पूर्ण विकला)। */
export function sphutaChandraKhemraj(triphalaDeg,chandrochchaDeg){
  return stages(triphalaDeg,chandrochchaDeg,true);
}
