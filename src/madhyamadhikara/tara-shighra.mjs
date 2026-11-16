// ताराओं का शीघ्रफल — ग्रहलाघव, 1925 पृ.50 (श्लोक ६ व ८) + पृ.51 की विधि
//
// श्लोक ६ (पृ.50): "भौमार्कीज्यविहीनमध्यमरविः स्यात्स्वाशकेन्द्रं..." — शीघ्र-केन्द्र = मध्यम रवि में से
// (मन्द-संस्कृत ग्रह) घटाकर; फिर सारणी से शीघ्रफल; मेषादि धन, तुलादि ऋण।
//
// सारणियाँ पृ.50 के कोष्ठक से (anka-table.mjs का SHIGHRA_ANKA), १३ खाने, चरण १५°, अङ्क दसवें अंश में।
//
// ⚠ स्थिति: PARTIAL — विधि व सारणियाँ पुस्तक से लग गईं; पर पुस्तक का अपना **क्रम** (कौन-सा ग्रह किस
// सारणी से, और शीघ्र-केन्द्र में मन्द-संस्कृत या मध्यम) अभी पूरा नहीं पढ़ा गया। इसलिए यह फंक्शन
// केवल "दिया हुए केन्द्र पर दिए ग्रह का फल" निकालता है — पूरी स्पष्ट स्थिति नहीं।
import { phalaFromTable180, SHIGHRA_ANKA } from './anka-table.mjs';
import { assertNonNegative, normalizeDegrees } from '../core/validate.mjs';
import { degreesToDms } from '../core/units.mjs';

/**
 * किसी ग्रह का शीघ्रफल (सचिह्न) — केन्द्र देकर।
 * @param {string} planet 'mangala' | 'budha' | 'guru' | 'shukra' | 'shani'
 * @param {number} kendraDeg शीघ्र-केन्द्र (मध्यम रवि − मन्द-संस्कृत ग्रह)
 */
export function taraShighraPhala(planet, kendraDeg) {
  const tbl = SHIGHRA_ANKA[planet];
  if (!tbl) throw new Error(`अज्ञात ग्रह: ${planet} (मान्य: ${Object.keys(SHIGHRA_ANKA).join(', ')})`);
  assertNonNegative('kendraDeg', Math.abs(kendraDeg));
  const r = phalaFromTable180(kendraDeg, tbl);
  const phala = r.phala * r.sign;
  return { kendra: normalizeDegrees(kendraDeg), phala, phalaMagnitude: Math.abs(phala),
           bhuja: r.pos, dms: degreesToDms(Math.abs(phala)) };
}

export const SHIGHRA_TABLES = Object.keys(SHIGHRA_ANKA);
export const STATUS = 'PARTIAL';
