import { ahargana } from './src/core/ahargana.mjs';

// Let me verify what the correct ahargana should be for December 11, 2026
// Based on the codebase's own test: Nov 15, 2026 = shaka 1948, masa 8, tithi 6 => ahargana 338

// Dec 11 is 26 days after Nov 15
// But ahargana doesn't increase linearly due to masa and kshaya

// Let me systematically check what inputs give ahargana around 334-345 for the Dec 2026 timeframe

console.log("=== Verifying ahargana for December 2026 ===\n");

// We know: Nov 15, 2026 = shaka 1948, masa 8, tithi 6 => ahargana 338
// Dec 11, 2026 is 26 days later

// The ahargana increases roughly 1 per day, but with adjustments for masa and kshaya
// So Dec 11 should have ahargana around 338 + 26 = 364, but that's not right either
// because masa changes

// Let me check all combos for shaka 1948 that give ahargana 334-350
console.log("shaka 1948 combinations giving ahargana 334-350:\n");
for (let masa = 7; masa <= 10; masa++) {
  for (let tithi = 0; tithi <= 29; tithi++) {
    const a = ahargana({ shaka: 1948, gataMasa: masa, gataTithi: tithi });
    if (a.ahargana >= 334 && a.ahargana <= 350) {
      console.log("masa", masa, "tithi", tithi, "=> ahargana", a.ahargana, "chakra", a.chakra, "kshaya", a.kshaya);
    }
  }
}

// Now let me also check: what if someone uses shaka 1947 or 1949?
console.log("\n\nshaka 1947 combinations:\n");
for (let masa = 0; masa <= 11; masa++) {
  for (let tithi = 0; tithi <= 29; tithi++) {
    const a = ahargana({ shaka: 1947, gataMasa: masa, gataTithi: tithi });
    if (a.ahargana >= 330 && a.ahargana <= 350) {
      console.log("masa", masa, "tithi", tithi, "=> ahargana", a.ahargana);
    }
  }
}

console.log("\n\nshaka 1949 combinations:\n");
for (let masa = 0; masa <= 11; masa++) {
  for (let tithi = 0; tithi <= 29; tithi++) {
    const a = ahargana({ shaka: 1949, gataMasa: masa, gataTithi: tithi });
    if (a.ahargana >= 330 && a.ahargana <= 350) {
      console.log("masa", masa, "tithi", tithi, "=> ahargana", a.ahargana);
    }
  }
}