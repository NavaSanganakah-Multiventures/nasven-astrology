import { ahargana } from './src/core/ahargana.mjs';

// User wants me to just run the code and show output
// Based on discussion: shaka 1948, gataMasa 8 (Margashirsha chal raha hai — debug: पहले "कार्तिक" लिखा था;
// गत मास 7 = कार्तिक के बाद, 8 = मार्गशीर्ष), gataTithi 2 → ahargana 334 = 11-12-2026 (anchor 15-12-2026=338 से 4 दिन पहले)

console.log("=== अहर्गण कैलकुलेशन: कोड चलाकर verification ===\n");

// इनपुट: जैसा user ने बताया
const input = {
  shaka: 1948,
  gataMasa: 8,   // बीता हुआ मास (मार्गशीर्ष चल रहा है)
  gataTithi: 2   // गत तिथि (द्वितीया)
};

// कोड चलाना
const result = ahargana(input);

console.log("इनपुट पैरामीटर:");
console.log("---------------");
console.log("शक वर्ष:", input.shaka);
console.log("गत मास:", input.gataMasa, "(मार्गशीर्ष - बीते हुए)");
console.log("गत तिथि:", input.gataTithi, "(द्वितीया)");

console.log("\nकोड आउटपुट:");
console.log("------------");
console.log("चakra (चक्र):", result.chakra);
console.log("माड़ा (माड़ा):", result.masa);
console.log("कुल मास:", result.totalMasa);
console.log("अधिमास नियम:", result.adhimasaNiyam);
console.log("अधिमास:", result.adhimasa);
console.log("तातिथि:", result.tithi);
console.log("कषाया दिन:", result.kshaya);
console.log("\n*** अंतिम अहर्गण ***:");
console.log("अहर्गण:", result.ahargana);
console.log("शुद्ध अहर्गण:", result.aharganaShuddha);

console.log("\n=== verification ===");
console.log("Expected: ahargana 334");
console.log("Got:     ahargana", result.ahargana);
console.log("Status:", result.ahargana === 334 ? "✅ CORRECT" : "❌ CHECK");

// और भी check: user said today's tithi is 2, masa is 8 (beeta)
// to check kya ye match karta hai
console.log("\n=== Detailed breakdown ===");
console.log("Calculation path:");
console.log("1. chakraShesha(1948) => chakra:", result.chakra, "shesha:", result.shesha);
console.log("2. masa = 12 * shesha + gataMasa = 12 *", result.shesha, "+ 8 =", 12 * result.shesha + 8);
console.log("3. adhimasaRaw(masa, chakra) =>", result.adhimasaNiyam);
console.log("4. adhimasa = adhimasaNiyam - nireka + adhika =>", result.adhimasa);
console.log("5. totalMasa = masa + adhimasa =>", result.totalMasa);
console.log("6. tithiBase = totalMasa * 30 + gataTithi =>", result.totalMasa, "* 30 +", input.gataTithi, "=", result.totalMasa * 30 + input.gataTithi);
console.log("7. chakraShadamsa = Math.floor(chakra / 6) =>", Math.floor(result.chakra / 6));
console.log("8. tithi = tithiBase + chakraShadamsa =>", result.totalMasa * 30 + input.gataTithi, "+", Math.floor(result.chakra / 6), "=", result.totalMasa * 30 + input.gataTithi + Math.floor(result.chakra / 6));
console.log("9. kshaya = Math.floor(tithi / 64) =>", Math.floor((result.totalMasa * 30 + input.gataTithi + Math.floor(result.chakra / 6)) / 64));
console.log("10. ahargana = tithi - kshaya + saika =>", (result.totalMasa * 30 + input.gataTithi + Math.floor(result.chakra / 6)), "-", Math.floor((result.totalMasa * 30 + input.gataTithi + Math.floor(result.chakra / 6)) / 64), "+ 0 =", result.ahargana);