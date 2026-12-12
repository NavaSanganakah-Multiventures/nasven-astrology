import { ahargana } from './src/core/ahargana.mjs';

// Check various shaka years for ahargana around 334
for (let shaka = 1945; shaka <= 1955; shaka++) {
  for (let masa = 0; masa <= 11; masa++) {
    for (let tithi = 0; tithi <= 29; tithi++) {
      const a = ahargana({ shaka: shaka, gataMasa: masa, gataTithi: tithi });
      if (a.ahargana >= 325 && a.ahargana <= 345) {
        console.log("shaka", shaka, "masa", masa, "tithi", tithi, "=> ahargana", a.ahargana, "chakra", a.chakra);
      }
    }
  }
}