// खेमराज मुद्रित पृ.63–67, श्लोक 8–10। संख्याएँ पूर्ण षष्ट्यंश में
// उसी चरण पर ली जाती हैं जहाँ पुस्तक अंश/कला अथवा अंगुल/प्रत्यंगुल में लिखती है।
import {assertNonNegative,assertBoolean,assertFinite} from '../core/validate.mjs';
const q60 = n => Math.floor(n*60+1e-9)/60;
const q3600 = n => Math.floor(n*3600+1e-9)/3600;
function positive(name,v){assertFinite(name,v);if(v<=0)throw new Error(`${name} धनात्मक चाहिए`);return v;}

/** p63–64 mean haar is independent of nata, including when final haar is zero. */
export function madhyamaHaarKhemraj({charaPala,uttaraGola=true}={}){
  assertNonNegative('charaPala',charaPala);assertBoolean('uttaraGola',uttaraGola);
  return 114+(uttaraGola?1:-1)*q60(charaPala/5);
}

/** पृ.63–64: चर का पंचम भाग ±114, फिर नतकाल-आधारित समाख्य। */
export function haarFromNataKhemraj({charaPala,nataGhati,akshaKarnaAngula,uttaraGola=true}={}){
  assertNonNegative('charaPala',charaPala);assertNonNegative('nataGhati',nataGhati);
  positive('akshaKarnaAngula',akshaKarnaAngula);assertBoolean('uttaraGola',uttaraGola);
  const madhyamaHaar=madhyamaHaarKhemraj({charaPala,uttaraGola});
  const samakhya=q60(q60((nataGhati+0.5)**2)/2);
  // पृ.66 का हल: 13;30 से अधिक नत में 4 × अधिकता समाख्य से घटती है।
  const correction=nataGhati>13.5?q60(4*(nataGhati-13.5)):0;
  const correctedSamakhya=q60(samakhya-correction);
  const difference=q60(madhyamaHaar-correctedSamakhya);
  const haar=q60(difference/akshaKarnaAngula);
  if(haar<=0)throw new Error('हार धनात्मक नहीं; छाया-गणना इस नतकाल पर परिभाषित नहीं');
  return {madhyamaHaar,samakhya,correction,correctedSamakhya,haar};
}

/** पृ.64–65: भाज्य =114 + 2 r² + (2 r²)/5, r=चर/(10×पलभा)। */
export function shadowDividendKhemraj({charaPala,palabhaAngula}={}){
  assertNonNegative('charaPala',charaPala);positive('palabhaAngula',palabhaAngula);
  const ratio=q60(charaPala/(10*palabhaAngula));
  const square=q60(ratio**2);
  const double=q60(2*square);
  const fifth=q60(double/5);
  return {ratio,square,double,fifth,dividend:114+double+fifth};
}

/** पृ.65: इष्टकर्ण=भाज्य/हार, इष्टछाया=वर्गमूल(इष्टकर्ण²−12²)। */
export function shadowFromHaarKhemraj({dividend,haar}={}){
  positive('dividend',dividend);positive('haar',haar);
  const karna=q60(dividend/haar);
  if(karna<12)throw new Error('इष्टकर्ण 12 अंगुल से कम नहीं होना चाहिए');
  const radicand=q60(karna**2)-144;
  const shadow=q3600(Math.sqrt(radicand));
  return {karna,radicand,shadow};
}

/** पृ.65–67: छाया से कर्ण, हार और नतकाल; मध्यवर्ती छपे षष्ट्यंश अलग। */
export function nataFromShadowKhemraj({shadowAngula,dividend,madhyamaHaar,akshaKarnaAngula}={}){
  assertNonNegative('shadowAngula',shadowAngula);positive('dividend',dividend);
  positive('madhyamaHaar',madhyamaHaar);positive('akshaKarnaAngula',akshaKarnaAngula);
  const karna=q60(Math.sqrt(144+q60(shadowAngula**2)));
  // उदाहरण में इष्टकर्ण को 14;25 में पुनः ग्रहण किया है; वर्गमूल में नजदीकी प्रत्यंगुल।
  const roundedKarna=Math.round(Math.sqrt(144+q60(shadowAngula**2))*60)/60;
  const haar=q3600(dividend/roundedKarna);
  const product=q60(haar*akshaKarnaAngula);
  const doubled=q60(2*q60(madhyamaHaar-product));
  if(doubled<0)throw new Error('इस छाया से नतकाल नहीं निकलता');
  const adjusted=doubled>194?q60(doubled+q60((doubled-194)/3)):doubled;
  const nataGhati=q60(Math.sqrt(adjusted)-0.5);
  if(nataGhati<0)throw new Error('नतकाल ऋणात्मक है');
  return {karna,roundedKarna,haar,product,doubled,adjusted,nataGhati};
}
