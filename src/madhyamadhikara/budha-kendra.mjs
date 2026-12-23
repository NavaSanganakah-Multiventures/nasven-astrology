// बुधकेन्द्र — खेमराज 1925, रामस्वरूप भारद्वाज, मुद्रित पृ.14–15 (PDF 30–31)。
// 1521 × 3 = 4563; 4563/28 = 162।57।51; 1521/38 = 40 कला 1 विकला।
// अहर्गणोत्पन्न बुधकेन्द्र 1।15।17।50; अंतिम कला-पद में मूल अहर्गण ही लगता है।
// एक ही मूल गणना taraJanya में है; यह पुराने API का संगत wrapper है।
import { taraJanya } from './tara-janya.mjs';

export const BUDHA_KENDRA_GUNAK = { gunaka: 3, amshaDivisor: 28, kalaDivisor: 38 };

export function budhaKendra(ahargana) {
  return taraJanya('budha', ahargana);
}

export const STATUS = 'IMPLEMENTED'; // केवल अहर्गणोत्पन्न बुधकेन्द्र, मुद्रित उदाहरण से पुष्ट।
