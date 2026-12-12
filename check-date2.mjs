import { ahargana } from './src/core/ahargana.mjs';

// ahargana 334 = shaka 1948, masa 8, tithi 2
// What is the actual date? Let me check by trying various tithi/masa combos
// and see which gives ahargana 334

console.log("=== ahargana 334 corresponds to ===\n");

// From our test: shaka 1948, masa 8, tithi 2 => ahargana 334
// This would be before Nov 15 (which is masa 8, tithi 6 => 338)
// So tithi 2 is 4 tithis before tithi 6 = approximately Nov 11, 2026

// Let me verify by checking the tithi and masa details
const a = ahargana({ shaka: 1948, gataMasa: 8, gataTithi: 2 });
console.log("shaka 1948, masa 8, tithi 2:");
console.log("  ahargana:", a.ahargana);
console.log("  chakra:", a.chakra);
console.log("  kshaya:", a.kshaya);
console.log("  tithi:", a.tithi);
console.log("  masa:", a.masa);
console.log("  shesha:", a.shesha);
console.log("  adhimasaNiyam:", a.adhimasaNiyam);
console.log("  adhimasa:", a.adhimasa);
console.log("  totalMasa:", a.totalMasa);

// Now let me check: for Dec 11, 2026, what ahargana do we get?
// From earlier: shaka 1948, masa 8, tithi 7 => ahargana 339
// shaka 1948, masa 8, tithi 8 => ahargana 340
// etc.

console.log("\n\n=== For December 11, 2026 ===\n");

// Dec 11 should be masa 8, tithi around 7-11 based on our earlier calc
// Let me check all tithi for masa 8 in Dec range
for (let t = 0; t <= 29; t++) {
  const a = ahargana({ shaka: 1948, gataMasa: 8, gataTithi: t });
  if (a.ahargana >= 335 && a.ahargana <= 345) {
    console.log("shaka 1948, masa 8, tithi", t, "=> ahargana", a.ahargana);
  }
}

// Also check: maybe the user has shaka year different?
console.log("\n\n=== Check if different shaka year gives 334 for Dec 11 area ===\n");
for (let s = 1945; s <= 1955; s++) {
  for (let m = 7; m <= 9; m++) {
    for (let t = 0; t <= 29; t++) {
      const a = ahargana({ shaka: s, gataMasa: m, gataTithi: t });
      if (a.ahargana >= 333 && a.ahargana <= 335) {
        console.log("shaka", s, "masa", m, "tithi", t, "=> ahargana", a.ahargana, "chakra", a.chakra);
      }
    }
  }
}