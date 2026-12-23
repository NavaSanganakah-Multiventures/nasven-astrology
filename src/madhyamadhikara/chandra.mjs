// अहर्गणोत्पन्न चन्द्र — ग्रहलाघव, रामस्वरूप भारद्वाज, खेमराज 1925,
// प्रमाणित 232-पृष्ठ प्रति, मुद्रित पृ.11–12 (PDF पृ.27–28)।
//
// 14×अहर्गण में से अपने 17वें भाग को अंश-कला-विकला में घटाएँ,
// फिर अहर्गण/140 का कला-विकला भाग घटाएँ। प्रत्येक भाग की पूर्ण विकला लें।
// उदाहरण 1521: 21294 - 1252।35।17 = 20041।24।43;
// 10।51 घटाने पर 20041।13।52 = 8।1।13।52। ध्रुव और क्षेपक संस्कार बाद में।
// पुराना दैनिक गति मान (नीचे) अलग गति-आधारित अनुमान है; इन पृष्ठों से स्वतंत्र पुष्टि शेष।
import { degreesToDms } from '../core/units.mjs';
import { assertNonNegative } from '../core/validate.mjs';

/** पुराना दैनिक गति मान; इस प्रमाणित प्रति में पुष्टि शेष। */
export const CHANDRA_GATI_DEG = 13 + 10 / 60 + 34 / 3600 + 51 / 216000;

/** मध्यम चन्द्र (दशमलव अंश, असंक्षिप्त) — मुद्रित पृ.11–12 की भाग-विधि, पूर्ण विकला */
export function madhyamaChandra(ahargana) {
  assertNonNegative('ahargana', ahargana);       // अमान्य इनपुट पर स्पष्ट त्रुटि
  const base = 14 * ahargana;                 // 'गणमनुगुहति' = १४ से गुणा
  const minusSaptadashaVikala = Math.floor(base * 3600 / 17);
  const minusKalaVikala = Math.floor(ahargana * 60 / 140);
  const totalDeg = (base * 3600 - minusSaptadashaVikala - minusKalaVikala) / 3600;
  const rashis = Math.floor(totalDeg / 30);
  return {
    totalDeg,
    dms: degreesToDms(totalDeg),
    rashis,
    rashi: ((rashis % 12) + 12) % 12,            // ऋणात्मक मान पर भी 0–11
  };
}

/** इस नियम से निकली प्रति-दिन गति (जाँच के लिए) */
export function chandraGatiFromRule() {
  return 14 - 14 / 17 - 1 / (140 * 60);
}

export const STATUS = 'IMPLEMENTED';
