// ग्रहलाघव 1925 खेमराज, मुद्रित पृ.28–31, श्लोक 25–26।
// चार अंग स्पष्ट रवि/चन्द्र और उनकी स्पष्ट दिनगति से; वार बाहरी अहर्गण-विधि से।
import { assertFinite, normalizeDegrees } from '../core/validate.mjs';
import { TITHI_NAMES } from './tithi.mjs';

const CIRCLE = 360 * 3600;
const mod = (a,n) => ((a%n)+n)%n;
const asVikala = x => mod(Math.round(normalizeDegrees(x)*3600), CIRCLE);
const NAKSHATRA = ['अश्विनी','भरणी','कृत्तिका','रोहिणी','मृगशिरा','आर्द्रा','पुनर्वसु','पुष्य','आश्लेषा','मघा','पूर्वाफाल्गुनी','उत्तराफाल्गुनी','हस्त','चित्रा','स्वाती','विशाखा','अनुराधा','ज्येष्ठा','मूल','पूर्वाषाढ़ा','उत्तराषाढ़ा','श्रवण','धनिष्ठा','शतभिषा','पूर्वाभाद्रपदा','उत्तराभाद्रपदा','रेवती'];
const YOGA = ['विष्कम्भ','प्रीति','आयुष्मान्','सौभाग्य','शोभन','अतिगण्ड','सुकर्मा','धृति','शूल','गण्ड','वृद्धि','ध्रुव','व्याघात','हर्षण','वज्र','सिद्धि','व्यतीपात','वरीयान्','परिघ','शिव','सिद्ध','साध्य','शुभ','शुक्ल','ब्रह्म','इन्द्र','वैधृति'];
const CHARA_KARANA = ['बव','बालव','कौलव','तैतिल','गर','वणिज','भद्रा'];
function karanaName(slot) {
  if (slot===0) return 'किंस्तुघ्न';
  if(slot===57) return 'शकुनि';
  if(slot===58) return 'चतुष्पद';
  if(slot===59) return 'नाग';
  return CHARA_KARANA[(slot-1)%7];
}
function time(angleVikala, speedVikala) {
  // पृ.29: कोण-विकला ×3600 / दिनगति-विकला → कुल पल; घटी = पूर्ण भाग /60, शेष पल।
  const totalPala = Math.floor(angleVikala * 3600 / speedVikala);
  return { ghati:Math.floor(totalPala/60), pala:totalPala%60, totalPala };
}
function limb(angle, width, speed, name) {
  const elapsed = Math.floor(angle/width);
  const bhuktaVikala = angle%width;
  const bhogyaVikala = width-bhuktaVikala;
  return { elapsed, index:elapsed+1, name:name(elapsed), bhuktaVikala, bhogyaVikala,
    bhukta:time(bhuktaVikala,speed), bhogya:time(bhogyaVikala,speed) };
}
/** स्पष्ट रेखांश अंश में और स्पष्ट दिनगति पूर्ण विकला/दिन में। */
export function panchangaLimbsKhemraj({ sunDeg, moonDeg, sunSpeedVikala, moonSpeedVikala }) {
  for(const [name,v] of Object.entries({sunDeg,moonDeg,sunSpeedVikala,moonSpeedVikala})) assertFinite(name,v);
  if(!Number.isSafeInteger(sunSpeedVikala)||!Number.isSafeInteger(moonSpeedVikala)||sunSpeedVikala<=0||moonSpeedVikala<=sunSpeedVikala) {
    throw new Error('स्पष्ट गति पूर्ण विकला में धनात्मक हो तथा चन्द्र गति रवि से अधिक हो');
  }
  const sun = asVikala(sunDeg), moon = asVikala(moonDeg);
  const diff=mod(moon-sun,CIRCLE), relative=moonSpeedVikala-sunSpeedVikala;
  const tithi=limb(diff,12*3600,relative,i=>TITHI_NAMES[i]);
  tithi.paksha=tithi.index<=15?'शुक्ल':'कृष्ण';
  const karana=limb(diff,6*3600,relative,karanaName);
  const nakshatra=limb(moon,800*60,moonSpeedVikala,i=>NAKSHATRA[i]);
  const yoga=limb(mod(sun+moon,CIRCLE),800*60,sunSpeedVikala+moonSpeedVikala,i=>YOGA[i]);
  return {tithi,karana,nakshatra,yoga};
}
