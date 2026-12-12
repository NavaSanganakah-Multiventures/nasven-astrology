import { ahargana } from './src/core/ahargana.mjs';
import { saptaGraha } from './src/sapta-graha.mjs';


// User wants verification against book calculations
// Let me check the book examples that are supposed to be IMPLEMENTED

console.log("=== Book Example Verification ===\n");

// 1. Test: ahargana shak 1555 → 1094 (from functions.csv and tests)
console.log("1. ahargana shak 1555:");
const a1 = ahargana({ shaka: 1555, gataMasa: 0, gataTithi: 0, nireka: 1 }); // पृ.12 अपवाद: निरेक 1 (debug: पहले nireka छूटा था → 1124 आता था)
console.log("   Input: shaka 1555, masa 0, tithi 0, nireka 1");
console.log("   Output: ahargana =", a1.ahargana, "(expected 1094)");
console.log("   Status:", a1.ahargana === 1094 ? "✅ PASS" : "❌ FAIL");

// 2. Test: ahargana shak 1574 → 32
console.log("\n2. ahargana shak 1574:");
const a2 = ahargana({ shaka: 1574, gataMasa: 0, gataTithi: 0 });
console.log("   Input: shaka 1574, masa 0, tithi 0");
console.log("   Output: ahargana =", a2.ahargana, "(expected 32)");
console.log("   Status:", a2.ahargana === 32 ? "✅ PASS" : "❌ FAIL");

// 3. Test: ahargana shak 1530 → 238
console.log("\n3. ahargana shak 1530:");
const a3 = ahargana({ shaka: 1530, gataMasa: 7, gataTithi: 0 }); // पृ.12-13: कार्तिक शुक्ल, गत मास 7 (debug: पहले masa 0 था → 1 आता था)
console.log("   Input: shaka 1530, masa 7, tithi 0");
console.log("   Output: ahargana =", a3.ahargana, "(expected 238)");
console.log("   Status:", a3.ahargana === 238 ? "✅ PASS" : "❌ FAIL");

// 4. Test: p.14-15 vara example: shak 1901, chakra 41, ahargana 3328 → vara shukra
console.log("\n4. vara shak 1901 example:");
const a4 = ahargana({ shaka: 1901, gataMasa: 11, gataTithi: 14, nireka: 1 }); // from test (debug: nireka:1 छूटा था → 3357 आता था)
console.log("   Input: shaka 1901, masa 11, tithi 14, nireka 1");
console.log("   Output: ahargana =", a4.ahargana, "(expected 3328)");
console.log("   chakra =", a4.chakra, "(expected 41)");
console.log("   Status:", a4.ahargana === 3328 && a4.chakra === 41 ? "✅ PASS" : "❌ FAIL");

// 5. Test: Director-corrected date 15-12-2026, ahargana 338, chakra 46 (पहले 15-11-2026 गलती से लिखा था)
console.log("\n5. today example shak 1948:");
const a5 = ahargana({ shaka: 1948, gataMasa: 8, gataTithi: 6 });
console.log("   Input: shaka 1948, masa 8, tithi 6");
console.log("   Output: ahargana =", a5.ahargana, "(expected 338)");
console.log("   chakra =", a5.chakra, "(expected 46)");
console.log("   Status:", a5.ahargana === 338 && a5.chakra === 46 ? "✅ PASS" : "❌ FAIL");

// 6. Now run Surya and Chandra for ahargana 334 (user's case)
console.log("\n6. Surya-Chandra for ahargana 334:");
const a6 = ahargana({ shaka: 1948, gataMasa: 8, gataTithi: 2 });
const result = saptaGraha({
  ahargana: a6.ahargana,
  chakra: a6.chakra,
  source: 'book'
});

const surya = result.graha.surya;
const chandra = result.graha.chandra;

console.log("   Surya (Sun):");
console.log("     longitude:", surya.deg.toFixed(2), "deg");
console.log("     rashi:", surya.rashi, "(7=वृश्चिक)"); // debug: index 7 = वृश्चिक (तुला = 6)
console.log("     dms:", JSON.stringify(surya.dms));
console.log("");
console.log("   Chandra (Moon):");
console.log("     longitude:", chandra.deg.toFixed(2), "deg");
console.log("     rashi:", chandra.rashi, "(8=धनु)"); // debug: index 8 = धनु
console.log("     dms:", JSON.stringify(chandra.dms));

// 7. ahargana 334 context (Director-corrected anchor: 15-12-2026 = 338, (8,6))
console.log("\n=== Analysis ===");
console.log("ahargana 334 = shaka 1948, masa 8, tithi 2 = 11-12-2026 (anchor 15-12-2026 से 4 दिन पहले)");
console.log("ahargana 335 = 12-12-2026 (masa 8, tithi 3) — aaj ke liye aaj-ka-sphuta.mjs dekho");