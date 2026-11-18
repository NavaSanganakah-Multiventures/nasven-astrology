// ताराओं के मन्दोच्च और मन्दांक — ग्रहलाघव 1925, मुद्रित पृ.38 (श्लोक ७–९) व पृ.52
//
// पृ.38 (शब्दश:): "अतिध कहिये चार ४ राशि भौमका मन्दोच्च होता है, अद्रि कहिये सात ७ राशि बुधका
// मन्दोच्च होता है, छः ६ राशि गुरुका मन्दोच्च होता है, अग्नि कहिये तीन राशि ३ शुक्रका मन्दोच्च होता है,
// और नाग कहिये आठ ८ राशि शनिका मन्दोच्च होता है।"
//
// और क्रम: "शीघ्रफल दल स्पष्ट ग्रहमें घटा देय तब जो शेष रहे वह उसी ग्रहका मन्दकेन्द्र होता है" —
// यानी मन्दकेन्द्र = मन्दोच्च − (ग्रह − आधा शीघ्र)। श्लोक ९ = १५° चरण वाली सारणी की विधि (anka-table.mjs)।
//
// ⚠ ये सब पुस्तक के मान हैं — आकाश से मिलाकर नहीं निकाले गए (Director का निर्देश)।
import { normalizeDegrees } from '../core/validate.mjs';
import { phalaFromAnkaTable } from './anka-table.mjs';

/** मन्दोच्च — पृ.38 से, राशियों में (१ राशि = ३०°) */
export const TARA_MANDOCHCHA = {
  mangala: 4 * 30,   // ४ राशि = १२०°
  budha: 7 * 30,     // ७ राशि = २१०°
  guru: 6 * 30,      // ६ राशि = १८०°
  shukra: 3 * 30,    // ३ राशि = ९०°
  shani: 8 * 30,     // ८ राशि = २४०°
};

/** मन्दांक सारणियाँ — १५° चरण, दसवें अंश में (पृ.38 व पृ.52) */
export const TARA_MANDA_ANKA = {
  mangala: [0, 29, 57, 85, 109, 124, 130],   // पृ.52: "यह भौमके मन्दांक हैं"
  budha:   [0, 12, 21, 28, 33, 35, 36],      // पृ.52 (Director से पुष्ट) — शिखर ३.६°
  guru:    [0, 14, 27, 39, 48, 55, 57],      // पृ.38 कोष्ठक
  shukra:  [0, 6, 11, 13, 14, 15, 15],       // पृ.38 कोष्ठक
  shani:   [0, 19, 40, 60, 77, 89, 93],      // पृ.38 कोष्ठक
};

/**
 * मन्दफल (सचिह्न) — पुस्तक के क्रम से।
 * @param {string} planet
 * @param {number} spashtaDeg शीघ्र-संस्कृत (आधे शीघ्र सहित) स्थिति
 */
export function taraMandaPhala(planet, spashtaDeg) {
  const ochcha = TARA_MANDOCHCHA[planet];
  const anka = TARA_MANDA_ANKA[planet];
  if (ochcha === undefined) throw new Error(`इस ग्रह का मन्दोच्च नहीं जुड़ा: ${planet} (जुड़े: ${Object.keys(TARA_MANDOCHCHA).join(', ')})`);
  if (!anka) throw new Error(`इस ग्रह की मन्दांक सारणी नहीं जुड़ी: ${planet} (जुड़ी: ${Object.keys(TARA_MANDA_ANKA).join(', ')})`);
  if (typeof spashtaDeg !== 'number' || !Number.isFinite(spashtaDeg)) {
    throw new Error(`अमान्य स्थिति: ${spashtaDeg}`);
  }
  // **केन्द्र = ग्रह − मन्दोच्च** (पृ.38 पाठ, पृ.53 का हल किया उदाहरण: ९/१३/१५/२० − ४ राशि = ५/१३/१५/२०)
  const kendra = normalizeDegrees(spashtaDeg - ochcha);
  const r = phalaFromAnkaTable(kendra, anka);
  // चिह्न-परिपाठी: केन्द्र (ग्रह − मन्दोच्च) पहली छह राशि में → **ऋण**, आखिरी छह में → धन
  // (सूर्य के पंचांग-मिलान से पुष्ट; देखें manda.mjs का वही नियम)
  const phala = r.phala * -r.sign;
  return { kendra, bhuja: r.bhuja, phala, phalaMagnitude: Math.abs(phala), ochcha };
}

export const MANDA_PLANETS = Object.keys(TARA_MANDA_ANKA);
export const STATUS = 'IMPLEMENTED';   // पाँचों मन्दांक सारणियाँ पूरी
