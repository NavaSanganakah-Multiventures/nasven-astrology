// खेमराज 1925 मुद्रित पृ.22–23 (PDF 38–39), श्लोक 21।
// सार्वजनिक JS प्रवेश-बिंदु; पुष्ट शक वर्ष स्पष्ट रूप से caller देता है।
import {ayanamshaFromShaka} from '../core/ayanamsha.mjs';
import {degreesToDms} from '../core/units.mjs';
import {sayanaFromNirayana,nirayanaFromSayana} from '../triprashna/udaya.mjs';

/** शक − 444 = कला; 60 से भाग देकर अंश व शेष कला। */
export function calculateAyanamshaKhemraj({shaka}={}) {
  if(!Number.isSafeInteger(shaka)) throw new Error('शक वर्ष सुरक्षित पूर्णांक होना चाहिए');
  const r=ayanamshaFromShaka(shaka);
  return {shaka,...r,vikala:0,source:{edition:'Khemraj 1925',printedPages:[22,23],shloka:21}};
}

/** पुष्ट शक से निरयण↔सायन रूपांतरण; caller को अयनांश अलग से नहीं निकालना पड़ता। */
export function convertLongitudeKhemraj({shaka,longitudeDeg,from}={}) {
  if(from!=='nirayana'&&from!=='sayana') throw new Error('from निरयण (nirayana) या सायन (sayana) होना चाहिए');
  const ayanamsha=calculateAyanamshaKhemraj({shaka});
  const targetDeg=from==='nirayana'
    ? sayanaFromNirayana(longitudeDeg,ayanamsha.degrees)
    : nirayanaFromSayana(longitudeDeg,ayanamsha.degrees);
  return {from,to:from==='nirayana'?'sayana':'nirayana',ayanamsha,targetDeg,dms:degreesToDms(targetDeg)};
}
