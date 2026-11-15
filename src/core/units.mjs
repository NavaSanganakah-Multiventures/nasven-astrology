// इकाई-परिवर्तन — शुद्ध अंकगणित (पुस्तक से लिया नियम नहीं, केवल रूपांतरण)
// स्थिति: IMPLEMENTED (tests/units.test.mjs)

/** राशि-अंश-कला-विकला → दशमलव अंश (1 राशि = 30 अंश, 1 अंश = 60 कला, 1 कला = 60 विकला) */
export function dmsToDegrees(rashi = 0, amsha = 0, kala = 0, vikala = 0) {
  return rashi * 30 + amsha + kala / 60 + vikala / 3600;
}

/** दशमलव अंश → {rashi, amsha, kala, vikala} (0–360 में घुमाकर) */
export function degreesToDms(deg) {
  const d = ((deg % 360) + 360) % 360;
  const rashi = Math.floor(d / 30);
  let rem = d - rashi * 30;
  const amsha = Math.floor(rem);
  rem = (rem - amsha) * 60;
  const kala = Math.floor(rem);
  const vikala = Math.round((rem - kala) * 60);
  return { rashi, amsha, kala, vikala };
}

/** घटी-पल → दिन का भाग (1 दिन = 60 घटी, 1 घटी = 60 पल) */
export function ghatiPalaToDay(ghati = 0, pala = 0) {
  return (ghati + pala / 60) / 60;
}

/** भूतसंख्यांक पढ़कर संख्या — स्थिति: PLANNED (श्लोकों के लिए; पन्ने से नियम लेना है) */
export function bhutasamkhyaToNumber() {
  throw new Error('TODO: implement (PLANNED)');
}
