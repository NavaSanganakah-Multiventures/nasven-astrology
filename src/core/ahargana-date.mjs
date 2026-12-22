// तारीख़ → अहर्गण — Director का अनुमोदित कार्य-आधार (2026-12-22).
// 1 जनवरी 2000: चक्र 43, अहर्गण 2541, वार शनिवार। 4016 दिन प्रति चक्र।
// यह अंग्रेज़ी कैलेंडर का प्रयोगात्मक मार्ग है; मूल ग्रहलाघव अहर्गण (ahargana.mjs) अलग है।
// पूर्ववत UTC दिन का अनुबंध; सूर्योदय-आधारित दिन और ऐतिहासिक उदाहरणों का पूर्ण सत्यापन बाकी।
export const YUGA_DATE_UTC = Date.UTC(1520, 2, 30);
export const DAYS_PER_CHAKRA = 4016;
export const BASE_DATE_UTC = Date.UTC(2000, 0, 1);
export const BASE_CHAKRA = 43;
export const BASE_AHARGANA = 2541;

const MS_PER_DAY = 86400000;
const WEEKDAYS = ['सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार', 'रविवार'];

function splitDays(days) {
  const chakra = Math.floor(days / DAYS_PER_CHAKRA);
  return { chakra, ahargana: days - chakra * DAYS_PER_CHAKRA };
}

/** मूल वार-साधन (खेमराज मुद्रित पृ.4–5): शेष 0 = सोमवार। */
function weekdayIndex(chakra, ahargana) {
  return (ahargana + 5 * chakra) % 7;
}

/**
 * तारीख़ को UTC कैलेंडर-दिन मानकर चक्र/अहर्गण निकालें।
 * 2000 से पहले का परिणाम इसी अनुमोदित आधार का प्रतिगणन है, स्वतंत्र ऐतिहासिक सत्यापन नहीं।
 * @returns {{days:number, chakra:number, ahargana:number, weekday:string, weekdayCorrection:number}}
 */
export function aharganaFromDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new Error(`अमान्य तारीख़: ${date} (Date अपेक्षित)`);
  }
  const dayStart = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  if (dayStart < YUGA_DATE_UTC) throw new Error(`युग (1520-03-30) से पहले की तारीख़: ${date.toISOString()}`);

  const elapsed = Math.round((dayStart - BASE_DATE_UTC) / MS_PER_DAY);
  const days = BASE_CHAKRA * DAYS_PER_CHAKRA + BASE_AHARGANA + elapsed;
  let result = splitDays(days);
  const actual = (date.getUTCDay() + 6) % 7;
  const computed = weekdayIndex(result.chakra, result.ahargana);
  const offset = (actual - computed + 7) % 7;
  // वार एक दिन पीछे/आगे: +1 / -1। अन्य अंतर अनुमान से न ठीक करें।
  const weekdayCorrection = offset === 6 ? -1 : offset;
  if (offset !== 0 && offset !== 1 && offset !== 6) {
    throw new Error('वार का अंतर एक दिन से अधिक है; आधार अथवा तारीख़ की जाँच करें');
  }
  const correctedDays = days + weekdayCorrection;
  result = splitDays(correctedDays);
  return {
    days: correctedDays,
    ...result,
    weekday: WEEKDAYS[actual],
    weekdayCorrection,
  };
}

export const STATUS = 'PARTIAL'; // एक वार-चक्र का मेल ग्रंथ के हर उदाहरण की शुद्धता का प्रमाण नहीं।
