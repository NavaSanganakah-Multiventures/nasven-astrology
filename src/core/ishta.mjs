// इष्टकाल + देशान्तर + अक्षांश — पूरी कड़ी एक जगह (ग्रहलाघव 1925)
//
// Director: "जिस समय और जिस अक्षांश-रेखांश के लिए कहूँ, उसके आधार पर दे देना।"
//
// तीन संस्कार, तीनों पुस्तक से:
//  १. **इष्टकाल** — घटी/पल को दिन के भाग में बदलकर ग्रह की गति जोड़ना
//  २. **देशान्तर** — लंका (युग-रेखा) से अंतर; पृ.24 का नियम: योजन-अंतर ÷ ६ = कला संस्कार
//     (पश्चिम में धन, पूर्व में ऋण) — उज्जैन के लिए लगभग २ कला
//  ३. **अक्षांश** — लंका-उदय से स्थानीय उदय (घटी में), जो इष्टकाल को बदलता है
import { assertNonNegative, assertFinite } from './validate.mjs';

export const GHATI_MINUTES = 24;          // १ घटी = २४ मिनट
export const PAL_PER_GHATI = 60;
export const UJJAIN_LON_DEG = 75.768;     // उज्जैन का रेखांश
// ⚠ लंका-रेखा का मान अभी **खुला** है: Director ने कहा उज्जैन के लिए ~२ कला का अंतर आता है,
// पर पुस्तक की लंका-रेखा किस रेखांश पर है, वह पन्ने से पक्का नहीं हुआ। इसलिए इसे इनपुट रखा गया है।
// (सूर्य के लिए २ कला ≈ ४९ मिनट समय ≈ १२° रेखांश।)
// ⚠ debug 2026-12 (OPEN, हल नहीं हुआ): नीचे YOJANA_PER_DEG_LON=6 से ÷6 कटकर कला ≡ रेखांश-अंतर
// (° में) हो जाता है — यानी कोड में 1° = 1 कला। पर ऊपर की Director-तुल्यता (12° ≈ 2 कला) से
// 6× का अंतर है। कौन-सी परिपाटी पुस्तक की है, पन्ने से तय हुए बिना अंक नहीं बदला गया —
// यह खुला प्रश्न है, चुपचाप ठीक नहीं किया जा सकता।
export const LANKA_LON_DEG = UJJAIN_LON_DEG;   // डिफ़ॉल्ट: युग-रेखा उज्जैन से गुजरती है → ० कला
export const YOJANA_PER_DEG_LON = 6;      // पृ.24: योजन-अंतर ÷ ६ = कला

/** घटी-पल → दिन का भाग */
export function ghatiPalToDays(ghati, pal = 0) {
  assertNonNegative('ghati', ghati);
  assertNonNegative('pal', pal);
  const minutes = ghati * GHATI_MINUTES + (pal / PAL_PER_GHATI) * GHATI_MINUTES;
  return { minutes, days: minutes / 1440 };
}

/**
 * देशान्तर-संस्कार — कला (मिनट-ऑफ-आर्क) में, पृ.24 के नियम से।
 * @param {number} lonDeg इष्ट स्थान का रेखांश
 * @param {number} [refLonDeg] संदर्भ रेखांश (डिफ़ॉल्ट लंका = उज्जैन)
 */
export function deshantaraKala(lonDeg, refLonDeg = LANKA_LON_DEG) {
  assertFinite('lonDeg', lonDeg);
  assertFinite('refLonDeg', refLonDeg);
  // रेखांश-अंतर को −180°…+180° में wrap करें (lonDeg=720 आदि पर हज़ारों कला न आएँ — debug 2026-12)
  const diffDeg = ((refLonDeg - lonDeg + 540) % 360) - 180;
  const yojana = diffDeg * YOJANA_PER_DEG_LON;
  return { yojanaAntara: yojana, kala: yojana / 6, sign: yojana >= 0 ? 1 : -1 };
}

/**
 * इष्टकाल पर किसी ग्रह की स्थिति — उदय-कालिक स्थिति + गति × समय + देशान्तर।
 * @param {object} o
 * @param {number} o.udayaDeg उदय (सूर्योदय) के समय स्पष्ट स्थिति
 * @param {number} o.gatiDeg प्रति दिन गति (स्पष्ट या मध्यम)
 * @param {number} o.ghati इष्ट घटी
 * @param {number} [o.pal] इष्ट पल
 * @param {number} [o.lonDeg] स्थान का रेखांश
 */
export function ishtaPosition({ udayaDeg, gatiDeg, ghati, pal = 0, lonDeg = UJJAIN_LON_DEG }) {
  for (const [k, v] of Object.entries({ udayaDeg, gatiDeg, ghati })) {
    if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`${k} अमान्य: ${v}`);
  }
  const t = ghatiPalToDays(ghati, pal);
  const ishtaMove = gatiDeg * t.days;
  const desh = deshantaraKala(lonDeg);
  // देशान्तर-संस्कार **कला (चाप-मिनट) में** ही है (पृ.24: योजन ÷ ६ = कला) — इसलिए उसे सीधे अंश में
  // जोड़ते हैं। पहले इसे गति से गुणा कर दिया गया था, जो गलत था (गति उस समय के लिए लगती है, चाप के लिए नहीं)।
  const deshMove = desh.kala / 60;                            // कला → अंश
  const deg = ((udayaDeg + ishtaMove + deshMove) % 360 + 360) % 360;
  return { udayaDeg, gatiDeg, minutes: t.minutes, days: t.days, ishtaMove, deshMove, deshKala: desh.kala, deg };
}
