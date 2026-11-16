// अक्षांश-संस्कार — लंका (भूमध्यरेखा) के उदय से इष्ट स्थान के उदय का अंतर
//
// Director: "लंका और उज्जैन एक ही रेखांश पर हैं, पर **अक्षांश** का अंतर है — इसलिए उज्जैन का
// निकालने के लिए अक्षांश-संस्कार करना होगा। जो डिफ़ॉल्ट निकलता है वह लंका का है।"
//
// नियम (सिद्धान्त): चर = ascensional difference
//   sin(चर) = tan(अक्षांश) × tan(क्रान्ति)
//   क्रान्ति: sin(δ) = sin(सूर्य का देशांतर) × sin(अयनांश-कोण)
//   १° चर = १/६ घटी (३६०° = ६० घटी)
//
// लंका अक्षांश ० → चर ० → उदय ठीक ६ घटी पर। उज्जैन २३.१८° उ → चर ~१–२ घटी।
import { assertNonNegative } from './validate.mjs';

export const LANKA_LAT_DEG = 0;             // लंका — भूमध्यरेखा पर
export const UJJAIN_LAT_DEG = 23.176;       // उज्जैन का अक्षांश
export const OBLIQUITY_DEG = 24;            // पुस्तक (सूर्य सिद्धान्त) का अयनांश-कोण
export const DEG_PER_GHATI = 6;             // ३६०° ÷ ६० घटी

/** सूर्य की क्रान्ति (declination) — उसके निरयण देशांतर से */
export function suryaKranti(suryaTropicalDeg) {
  if (typeof suryaTropicalDeg !== 'number' || !Number.isFinite(suryaTropicalDeg)) {
    throw new Error(`अमान्य सूर्य-देशांतर: ${suryaTropicalDeg}`);
  }
  const rad = Math.PI / 180;
  const sinDec = Math.sin(suryaTropicalDeg * rad) * Math.sin(OBLIQUITY_DEG * rad);
  return Math.asin(Math.max(-1, Math.min(1, sinDec))) / rad;
}

/**
 * चर (घटी में) — अक्षांश के कारण उदय का अंतर।
 * @param {number} latDeg अक्षांश
 * @param {number} krantiDeg सूर्य की क्रान्ति
 */
export function charaGhati(latDeg, krantiDeg) {
  if (typeof latDeg !== 'number' || !Number.isFinite(latDeg)) throw new Error(`अमान्य अक्षांश: ${latDeg}`);
  if (typeof krantiDeg !== 'number' || !Number.isFinite(krantiDeg)) throw new Error(`अमान्य क्रान्ति: ${krantiDeg}`);
  const rad = Math.PI / 180;
  const sinChara = Math.tan(latDeg * rad) * Math.tan(krantiDeg * rad);
  const chara = Math.asin(Math.max(-1, Math.min(1, sinChara))) / rad;   // अंश में
  return { charaDeg: chara, ghati: chara / DEG_PER_GHATI };
}

/** उदय-अंतर (घटी): इष्ट स्थान − लंका */
export function udayaAntaraGhati(latDeg, krantiDeg) {
  const c = charaGhati(latDeg, krantiDeg);
  const lanka = charaGhati(LANKA_LAT_DEG, krantiDeg);
  return { ishtaGhati: c.ghati, lankaGhati: lanka.ghati, antaraGhati: c.ghati - lanka.ghati };
}
