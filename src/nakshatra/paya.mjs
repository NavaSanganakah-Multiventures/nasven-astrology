// फलित-ज्योतिष: आचार्य पं. धीरेन्द्र त्रिपाठी द्वारा निर्दिष्ट चन्द्र-नक्षत्र-पाया नियम।
// 23 दिसम्बर 2026: 27-नक्षत्र पद्धति। ग्रहलाघव गणित या उसके प्रमाणित सूत्र का दावा नहीं।
import { assertInteger } from '../core/validate.mjs';

const NAKSHATRAS=Object.freeze([
  'अश्विनी','भरणी','कृत्तिका','रोहिणी','मृगशिरा','आर्द्रा','पुनर्वसु','पुष्य','आश्लेषा','मघा',
  'पूर्वाफाल्गुनी','उत्तराफाल्गुनी','हस्त','चित्रा','स्वाती','विशाखा','अनुराधा','ज्येष्ठा','मूल',
  'पूर्वाषाढ़ा','उत्तराषाढ़ा','श्रवण','धनिष्ठा','शतभिषा','पूर्वाभाद्रपद','उत्तराभाद्रपद','रेवती'
]);
const PAYA=Object.freeze({
  silver:Object.freeze({metal:'silver',paya:'रजत (चाँदी)',quality:'शुभ'}),
  iron:Object.freeze({metal:'iron',paya:'लौह (लोहा)',quality:'अशुभ (नेष्ट)'}),
  copper:Object.freeze({metal:'copper',paya:'ताम्र (ताँबा)',quality:'श्रेष्ठ'}),
  gold:Object.freeze({metal:'gold',paya:'स्वर्ण (सोना)',quality:'मध्यम'})
});

/**
 * चन्द्रमा के जन्म नक्षत्र से पाया; अश्विनी=1, रेवती=27।
 * 28वाँ अभिजित या अन्य नक्षत्र-पाया पद्धति इस नियम में नहीं है।
 * यह पारम्परिक फलित वर्गीकरण है, वास्तविक जीवन की घटना की निश्चित भविष्यवाणी नहीं।
 */
export function chandraNakshatraPaya(nakshatraIndex){
  assertInteger('nakshatraIndex',nakshatraIndex,{min:1,max:27});
  const key=nakshatraIndex>=6&&nakshatraIndex<=15?'silver':
    nakshatraIndex>=16&&nakshatraIndex<=19?'iron':
    nakshatraIndex>=20&&nakshatraIndex<=26?'copper':'gold';
  return {nakshatraIndex,nakshatra:NAKSHATRAS[nakshatraIndex-1],...PAYA[key]};
}
