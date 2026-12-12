// इकाई-परिवर्तन — शुद्ध अंकगणित (पुस्तक से लिया नियम नहीं, केवल रूपांतरण)
// स्थिति: IMPLEMENTED (tests/units.test.mjs — debug 2026-12 में बनाया गया; पहले यह दावा था पर फ़ाइल नहीं थी)
import { assertFinite, assertNonNegative } from './validate.mjs';

/** राशि-अंश-कला-विकला → दशमलव अंश (1 राशि = 30 अंश, 1 अंश = 60 कला, 1 कला = 60 विकला) */
export function dmsToDegrees(rashi = 0, amsha = 0, kala = 0, vikala = 0) {
  assertFinite('rashi', rashi); assertFinite('amsha', amsha);
  assertFinite('kala', kala); assertFinite('vikala', vikala);
  return rashi * 30 + amsha + kala / 60 + vikala / 3600;
}

/**
 * दशमलव अंश → {rashi, amsha, kala, vikala} (0–360 में घुमाकर)
 *
 * पूर्णांक विकला से बाँटा जाता है, ताकि कोई भी घटक अपनी सीमा से बाहर न जाए
 * (vikala 0–59, kala 0–59, amsha 0–29, rashi 0–11)। पहले `Math.round` से vikala 60
 * आ सकता था — यह एक समीक्षा-टिप्पणी में पकड़ा गया और यहीं ठीक किया गया।
 */
export function degreesToDms(deg) {
  assertFinite('deg', deg);
  const d = ((deg % 360) + 360) % 360;
  let totalVikala = Math.round(d * 3600) % (360 * 3600);   // debug 2026-12: 359.99999° round होकर rashi=12 देता था
  if (totalVikala >= 360 * 3600) totalVikala = 0;  // 360° घूमकर शून्य
  const rashi = Math.floor(totalVikala / (30 * 3600));
  let rem = totalVikala % (30 * 3600);
  const amsha = Math.floor(rem / 3600);
  rem %= 3600;
  const kala = Math.floor(rem / 60);
  const vikala = rem % 60;
  return { rashi, amsha, kala, vikala };
}

/** घटी-पल → दिन का भाग (1 दिन = 60 घटी, 1 घटी = 60 पल) */
export function ghatiPalaToDay(ghati = 0, pala = 0) {
  assertNonNegative('ghati', ghati);
  assertNonNegative('pala', pala);
  return (ghati + pala / 60) / 60;
}

/** भूतसंख्यांक पढ़कर संख्या — स्थिति: PLANNED (श्लोकों के लिए; पन्ने से नियम लेना है) */
export function bhutasamkhyaToNumber() {
  throw new Error('TODO: implement (PLANNED)');
}

/**
 * दशमलव अंश से राशि (0–11) — ऋणात्मक मान पर भी सही।
 * समीक्षा में यही गड़बड़ी पकड़ी गई थी (Math.floor(x/30) % 12 ऋणात्मक राशि देता था),
 * इसलिए अब सारे मॉड्यूल यही एक सहायक इस्तेमाल करते हैं।
 */
export function rashiOf(totalDeg) {
  assertFinite('totalDeg', totalDeg);
  const r = Math.floor(totalDeg / 30) % 12;
  return (r + 12) % 12;
}
