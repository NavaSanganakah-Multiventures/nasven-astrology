import { ahargana } from './src/core/ahargana.mjs';

// Let me check what dates correspond to ahargana 334
// and also what ahargana we get for Dec 11, 2026 with various parameters

console.log("=== Checking ahargana 334 ===\n");

// From previous test: shaka 1948, masa 8, tithi 2 => ahargana 334
const a1 = ahargana({ shaka: 1948, gataMasa: 8, gataTithi: 2 });
console.log("shaka 1948, masa 8, tithi 2 => ahargana:", a1.ahargana, "chakra:", a1.chakra, "kshaya:", a1.kshaya, "tithi:", a1.tithi, "masa:", a1.masa);

// What about shaka 1948, masa 7, tithi ?
// Let me try more systematically
console.log("\n=== Finding ahargana 334 ===\n");
for (let masa = 0; masa <= 11; masa++) {
  for (let tithi = 0; tithi <= 29; tithi++) {
    const a = ahargana({ shaka: 1948, gataMasa: masa, gataTithi: tithi });
    if (a.ahargana === 334) {
      console.log("shaka 1948, masa", masa, "tithi", tithi, "=> ahargana 334, chakra:", a.chakra, "kshaya:", a.kshaya);
    }
  }
}

// Now check what Dec 11, 2026 gives
console.log("\n=== For December 11, 2026 ===\n");

// We need to find shaka, masa, tithi for Dec 11, 2026
// Nov 15, 2026 = shaka 1948, masa 8, tithi 6 => ahargana 338
// Dec 11 is 26 days after Nov 15

// Try different masa values after Nov 15
for (let masa = 7; masa <= 10; masa++) {
  for (let tithi = 0; tithi <= 29; tithi++) {
    const a = ahargana({ shaka: 1948, gataMasa: masa, gataTithi: tithi });
    if (a.ahargana > 338 && a.ahargana <= 390) {
      console.log("shaka 1948, masa", masa, "tithi", tithi, "=> ahargana", a.ahargana);
    }
  }
}

// Also try shaka 1949
console.log("\n=== Shaka 1949 ===\n");
for (let masa = 0; masa <= 3; masa++) {
  for (let tithi = 0; tithi <= 29; tithi++) {
    const a = ahargana({ shaka: 1949, gataMasa: masa, gataTithi: tithi });
    if (a.ahargana >= 330 && a.ahargana <= 340) {
      console.log("shaka 1949, masa", masa, "tithi", tithi, "=> ahargana", a.ahargana);
    }
  }
}