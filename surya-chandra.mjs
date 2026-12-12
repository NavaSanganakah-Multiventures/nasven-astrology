import { ahargana } from './src/core/ahargana.mjs';
import { saptaGraha } from './src/sapta-graha.mjs';

// Surya and Chandra positions — aaj 12-12-2026 (debug 2026-12:
// pehle (8,2)=334 yani 11 Dec tha, aur shaka print `a.shesha+1442` se galat 1442 aata tha kyunki shesha=0)
const INPUT = { shaka: 1948, gataMasa: 8, gataTithi: 3 }; // 12-12-2026 -> ahargana 335
console.log("=== Surya (Sun) and Chandra (Moon) Positions — 12 Dec 2026 ===\n");

const a = ahargana(INPUT);
console.log("Ahargana calculation:");
console.log("  shaka:", INPUT.shaka);
console.log("  chakra:", a.chakra);
console.log("  ahargana:", a.ahargana);
console.log("");

// Get sapta graha positions
const result = saptaGraha({
  ahargana: a.ahargana,
  chakra: a.chakra,
  source: 'book'
});

console.log("=== Surya (Sun) ===");
const surya = result.graha.surya;
console.log("  नाम:", surya.name);
console.log("  देशांतीय देशांतर के बिना उदय longitude:", surya.udayaDeg.toFixed(2), "deg");
console.log("  स्पष्ट (स्पास्थ) longitude:", surya.deg.toFixed(2), "deg");
console.log("  DMS:", JSON.stringify(surya.dms));
console.log("  राशि:", surya.rashi);
console.log("  दैनिक गति:", surya.gatiDeg.toFixed(4), "deg/day");
console.log("");

console.log("=== Chandra (Moon) ===");
const chandra = result.graha.chandra;
console.log("  नाम:", chandra.name);
console.log("  longitude:", chandra.deg.toFixed(2), "deg");
console.log("  DMS:", JSON.stringify(chandra.dms));
console.log("  राशि:", chandra.rashi);
console.log("  दैनिक गति:", chandra.gatiDeg.toFixed(4), "deg/day");
console.log("");

console.log("=== अन्य प्रमुख ग्रह (संदर्भ के लिए) ===");
for (const [key, graha] of Object.entries(result.graha)) {
  if (key !== 'surya' && key !== 'chandra' && key !== 'rahu' && key !== 'ketu') {
    console.log("  " + graha.name + ":", graha.deg.toFixed(2), "deg, rashi:", graha.rashi);
  }
}