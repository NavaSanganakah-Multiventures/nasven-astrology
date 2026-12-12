import { ahargana } from './src/core/ahargana.mjs';

// User says today ahargana should be 334
// Let me try various shaka years and masa/tithi combinations to find 334

// We know Nov 15, 2026 = shaka 1948, masa 8, tithi 6 => ahargana 338
// Dec 11, 2026 is 26 days later

// Try shaka 1948 with different masa
const tests = [
  { shaka: 1948, gataMasa: 8, gataTithi: 6 },  // Nov 15 reference: 338
  { shaka: 1948, gataMasa: 9, gataTithi: 0 },  // Dec 1 approx
  { shaka: 1948, gataMasa: 9, gataTithi: 11 }, // Dec 11 approx  
  { shaka: 1948, gataMasa: 10, gataTithi: 0 }, // Jan 1 approx
  { shaka: 1949, gataMasa: 0, gataTithi: 0 },  // Next shaka year
  { shaka: 1947, gataMasa: 0, gataTithi: 0 },  // Previous shaka year
  // Try to get exactly 334
  { shaka: 1948, gataMasa: 7, gataTithi: 6 },
  { shaka: 1948, gataMasa: 8, gataTithi: 0 },
  { shaka: 1948, gataMasa: 8, gataTithi: 1 },
  { shaka: 1948, gataMasa: 8, gataTithi: 2 },
  { shaka: 1948, gataMasa: 8, gataTithi: 3 },
  { shaka: 1948, gataMasa: 8, gataTithi: 4 },
  { shaka: 1948, gataMasa: 8, gataTithi: 5 },
];

console.log("Testing various shaka/masa/tithi combos to find ahargana 334:\n");
for (const t of tests) {
  const a = ahargana(t);
  const status = a.ahargana === 334 ? "*** MATCH ***" : "";
  console.log("shaka:", t.shaka, "masa:", t.gataMasa, "tithi:", t.gataTithi, "=> ahargana:", a.ahargana, status);
}