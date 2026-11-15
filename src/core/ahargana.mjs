// अहर्गण — अधिकार 1 (मध्यमाधिकार) और अधिकार 15 (उपसंहार)
// पुस्तक: ग्रहलाघव; नियम मुद्रित पन्ना 16, 24, 343
// स्थिति: PLANNED — किसी भी फंक्शन का आउटपुट पुस्तक के उदाहरण से नहीं मिलाया गया है।

export const KALPA_DAYS = 1579178280;      // भूमिका, पृ.16 (मूल सिद्धान्त से)
export const KALPA_SOLAR_REV = 4320000000; // भूमिका, पृ.16

/** क्षेपक: कल्पारम्भ से शक 1442 कार्तिक कृष्ण अमावस्या तक — पृ.16, 24, 343 */
export function kshepaka() { throw new Error('TODO: rule on printed p.16/24/343 (PLANNED)'); }

/** (शक − 1442) ÷ 11 → {chakra, shesha} — पृ.16, 343 */
export function chakraShesha(shaka) { throw new Error('TODO: printed p.343 (PLANNED)'); }

/** ध्रुव-विधि: (शक − 1442) ÷ 10 → चक्र; शेष × 12 → चैत्रादि चान्द्रमास — पृ.343 */
export function dhruvaChakra(shaka) { throw new Error('TODO: printed p.343 (PLANNED)'); }

/** अहर्गण = क्षेपक + चक्र×12 + अहर्गण-खण्ड — पृ.24, 343 */
export function ahargana(shaka, gataMasa, gataTithi) { throw new Error('TODO: printed p.24/343 (PLANNED)'); }

/** अधिमास — पृ.12 (शक 1555 उदाहरण), पृ.343 */
export function adhimasa(masa) { throw new Error('TODO: printed p.12/343 (PLANNED)'); }

/** क्षय दिन — पृ.343 (६४ से भाग देकर लब्ध) */
export function kshayaDina(masa, tithi) { throw new Error('TODO: printed p.343 (PLANNED)'); }

/** (सप्तगुणित चक्र + अहर्गण) ÷ 7 → वार — पृ.343 */
export function varaFromAhargana(chakra, ahargana) { throw new Error('TODO: printed p.343 (PLANNED)'); }

/** अहर्गण → शक/मास/तिथि (विलोम) — पृ.343 */
export function vilomaAhargana(ahargana) { throw new Error('TODO: printed p.343 (PLANNED)'); }
