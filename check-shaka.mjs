import { ahargana } from './src/core/ahargana.mjs';

// Check shaka 1947 for ahargana around 334
console.log("=== shaka 1947 ===");
for (let masa = 0; masa <= 11; masa++) {
  for (let tithi = 0; tithi <= 29; tithi++) {
    const a = ahargana({ shaka: 1947, gataMasa: masa, gataTithi: tithi });
    if (a.ahargana >= 320 && a.ahargana <= 340) {
      console.log("shaka 1947, masa", masa, "tithi", tithi, "=> ahargana", a.ahargana);
    }
  }
}

// Check shaka 1949
console.log("\n=== shaka 1949 ===");
for (let masa = 0; masa <= 11; masa++) {
  for (let tithi = 0; tithi <= 29; tithi++) {
    const a = ahargana({ shaka: 1949, gataMasa: masa, gataTithi: tithi });
    if (a.ahargana >= 320 && a.ahargana <= 340) {
      console.log("shaka 1949, masa", masa, "tithi", tithi, "=> ahargana", a.ahargana);
    }
  }
}