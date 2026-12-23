// ग्रहलाघव 1925 खेमराज, मुद्रित पृ.17–18 (PDF पृ.33–34), श्लोक 14–15.
// ये छपी हुई मध्यम दैनिक भुक्तियाँ हैं; अहर्गणोत्पन्न दीर्घकालिक भाग-विधि के
// गुणांक या स्पष्ट दैनिक गति नहीं। बुध और शुक्र के मान केन्द्र की गति हैं।
export const DAILY_GATI_VIKALA = Object.freeze({
  surya: 59 * 60 + 8,
  chandra: 790 * 60 + 35,
  chandraUchcha: 6 * 60 + 41,
  rahu: -(3 * 60 + 11),
  mangala: 31 * 60 + 26,
  budha: 186 * 60 + 24,
  guru: 5 * 60,
  shukra: 37 * 60,
  shani: 2 * 60,
});
export const DAILY_GATI_DEG = Object.freeze(Object.fromEntries(
  Object.entries(DAILY_GATI_VIKALA).map(([planet, vikala]) => [planet, vikala / 3600])
));
