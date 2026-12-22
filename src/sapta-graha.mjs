// सप्तग्रह — एक ही कॉल में सातों पिंड, किसी भी समय व स्थान के लिए (ग्रहलाघव 1925, केवल पुस्तक)
//
// Director: "जिस समय के लिए कहूँ, जिस अक्षांश-रेखांश के लिए कहूँ, उसके आधार पर दे देना।"
//
// तीन संस्कार एक साथ:
//   १. इष्टकाल  — घटी/पल → दिन → ग्रह की गति × समय
//   २. देशान्तर — पृ.24: योजन-अंतर ÷ ६ = कला (लंका व उज्जैन एक ही रेखांश → ०)
//   ३. अक्षांश  — चर (लंका = भूमध्यरेखा से उदय-अंतर) → इष्टकाल में सुधार
//      (debug 2026-12: पहले यह अंतर compute होकर सिर्फ return में दिखता था, deg पर असर शून्य था —
//       अब effective घटी = घटी − उदय-अन्तर से लगता है; क्रान्ति निरयण सूर्य से सधती है, approx —
//       सायन-रूपांतरण (अयनांश) PLANNED है, इसलिए चर में ~0.3 घटी तक की त्रुटि संभव है)
import { degreesToDms, rashiOf } from './core/units.mjs';
import { normalizeDegrees, assertFinite, assertNonNegative } from './core/validate.mjs';
import { madhyamaSuryaBudhaShukra } from './madhyamadhikara/surya-budha-shukra.mjs';
import { madhyamaChandra } from './madhyamadhikara/chandra.mjs';
import { madhyamaChandraUchcha, madhyamaRahu } from './madhyamadhikara/chandrochcha-rahu.mjs';
import { madhyamaFromParts } from './madhyamadhikara/dhruva.mjs';
import { taraMandaSphuta } from './madhyamadhikara/tara-manda.mjs';
import { taraChain } from './madhyamadhikara/tara-chain.mjs';
import { sphutaRavi, sphutaChandra, gatiPhala } from './sphutadhikara/manda.mjs';
import { deshantaraKala, UJJAIN_LON_DEG } from './core/ishta.mjs';
import { suryaKranti, udayaAntaraGhati, UJJAIN_LAT_DEG } from './core/akshansha.mjs';
import { assertSource } from './core/source.mjs';

// पुस्तक (पृ.18) की दैनिक मध्यम गतियाँ — कला/विकला में
export const DAILY_GATI_DEG = {
  surya: 59 / 60 + 8 / 3600,
  chandra: 13 + 10 / 60 + 34 / 3600,
  mangala: 31 / 60 + 26 / 3600,
  budha: 186 / 60 + 24 / 3600,   // बुधकेन्द्र
  guru: 5 / 60,
  shukra: 37 / 60,               // शुक्रकेन्द्र
  shani: 2 / 60,
  rahu: -(1 / 19 + 1 / (45 * 60)),   // राहु **वक्री** — ऋण गति (पृ.18: ३ कला ११ विकला/दिन)
  ketu: -(1 / 19 + 1 / (45 * 60)),   // केतु राहु के साथ ही चलता है (सदा १८०° दूर)
};

const NAMES = { surya: 'सूर्य', chandra: 'चन्द्र', mangala: 'मंगल', budha: 'बुध', guru: 'गुरु',
                shukra: 'शुक्र', shani: 'शनि', rahu: 'राहु', ketu: 'केतु' };


/**
 * किसी भी ग्रह की **स्पष्ट दैनिक गति** — अपनी ही कड़ी को अहर्गण N±०.५ पर चलाकर (संख्यात्मक)।
 * पुस्तक ताराओं के लिए अलग गति-सूत्र नहीं देती, इसलिए यही सबसे साफ़ रास्ता है:
 * जो कड़ी स्थिति देती है, उसी से गति निकलती है — कोई बाहरी अंक नहीं।
 */
function sphutaAt(planet, ahargana, chakra, src) {
  const ms = madhyamaSuryaBudhaShukra(ahargana);
  const suMean = madhyamaFromParts({ aharganaBornDeg: ms.totalDeg % 360, planet: 'surya', chakra, source: src });
  if (planet === 'surya') return sphutaRavi(suMean.reducedDeg).totalDeg;
  const mc = madhyamaChandra(ahargana);
  const moMean = madhyamaFromParts({ aharganaBornDeg: mc.totalDeg % 360, planet: 'chandra', chakra, source: src });
  const cu = madhyamaChandraUchcha(ahargana);
  const cuMean = madhyamaFromParts({ aharganaBornDeg: cu.totalDeg % 360, planet: 'chandraUchcha', chakra, source: src });
  if (planet === 'chandra') return sphutaChandra(moMean.reducedDeg, cuMean.reducedDeg).totalDeg;
  if (planet === 'rahu' || planet === 'ketu') {
    // राहु पर मन्द/शीघ्र संस्कार **नहीं** लगता (पुस्तक) — इसलिए यहाँ मध्यम ही स्पष्ट है।
    const r = madhyamaRahu({ ahargana, chakra, source: src }).totalDeg;
    return planet === 'rahu' ? r : (r + 180) % 360;
  }
  const r = taraMandaSphuta(planet, { ahargana, chakra, source: src });
  return taraChain(planet, { madhyamaGraha: r.madhyamaDeg, madhyamaRavi: suMean.reducedDeg, source: src }).sphuta;
}

/** स्पष्ट गति (डिग्री/दिन) — सामान्यतः N+०.५ और N−०.५ का अंतर।
 * चक्र के आरम्भ में ऋणात्मक अहर्गण सम्भव नहीं; वहीं [0, 1] का एक-दिवसीय अन्तर लें।
 * यह मूल ग्रंथ का नया गति-सूत्र नहीं, मौजूदा संख्यात्मक पद्धति की सीमा-जाँच है।
 */
export function sphutaGatiNumerical(planet, { ahargana, chakra, source } = {}) {
  const src = assertSource(source);
  if (!Object.prototype.hasOwnProperty.call(NAMES, planet)) throw new Error(`अज्ञात ग्रह: ${planet} (मान्य: ${Object.keys(NAMES).join(', ')})`);
  assertNonNegative('ahargana', ahargana);
  assertFinite('chakra', chakra);
  const start = Math.max(0, ahargana - 0.5);
  const a = sphutaAt(planet, start, chakra, src);
  const b = sphutaAt(planet, start + 1, chakra, src);
  let d = b - a;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

/**
 * सातों पिंड — उदय (लंका) की स्पष्ट स्थिति, फिर इष्टकाल + अक्षांश + देशान्तर के साथ।
 * @param {object} o
 * @param {number} o.ahargana
 * @param {number} o.chakra
 * @param {number} [o.ghati=0] इष्ट घटी (स्थानीय उदय से; 0 ≤ घटी ≤ 60)
 * @param {number} [o.pal=0]    पल (0 ≤ पल < 60)
 * @param {number} [o.latDeg] अक्षांश (−90 < अक्षांश < 90)
 * @param {number} [o.lonDeg] रेखांश (कोई भी परिमित मान; 360°-घुमाव सामान्यीकृत होता है)
 * @param {string} [o.source='book']
 */
export function saptaGraha({ ahargana, chakra, ghati = 0, pal = 0, latDeg = UJJAIN_LAT_DEG,
                             lonDeg = UJJAIN_LON_DEG, source } = {}) {
  const src = assertSource(source);
  for (const [k, v] of Object.entries({ ahargana, chakra, ghati, pal, latDeg, lonDeg })) {
    if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`${k} अमान्य: ${v}`);
  }
  // debug 2026-12: परास-जाँच — पहले ghati=100 (1.67 दिन) या अक्षांश 720° चुपचाप चल जाते थे
  if (ghati < 0 || ghati > 60) throw new Error(`ghati 0–60 में होना चाहिए (मिला: ${ghati}) — पूरे दिन के लिए ahargana बढ़ाएँ`);
  if (pal < 0 || pal >= 60) throw new Error(`pal 0 ≤ pal < 60 में होना चाहिए (मिला: ${pal})`);
  if (Math.abs(latDeg) >= 90) throw new Error(`latDeg −90° और 90° के बीच होना चाहिए (मिला: ${latDeg})`);

  // --- उदय-कालिक (लंका) स्पष्ट स्थितियाँ ---
  const ms = madhyamaSuryaBudhaShukra(ahargana);
  const suMean = madhyamaFromParts({ aharganaBornDeg: ms.totalDeg % 360, planet: 'surya', chakra, source: src });
  const su = sphutaRavi(suMean.reducedDeg);

  const mc = madhyamaChandra(ahargana);
  const moMean = madhyamaFromParts({ aharganaBornDeg: mc.totalDeg % 360, planet: 'chandra', chakra, source: src });
  const cu = madhyamaChandraUchcha(ahargana);
  const cuMean = madhyamaFromParts({ aharganaBornDeg: cu.totalDeg % 360, planet: 'chandraUchcha', chakra, source: src });
  // चन्द्र का अपना मन्दफल (परम ५°) — सूर्य वाला आयाम नहीं
  const chandraSph = sphutaChandra(moMean.reducedDeg, cuMean.reducedDeg);   // एक बार ही गिनें
  const moonSph = chandraSph.totalDeg;

  const rahuMean = madhyamaRahu({ ahargana, chakra, source: src }).totalDeg;
  const udaya = { surya: su.totalDeg, chandra: moonSph,
                  rahu: rahuMean, ketu: normalizeDegrees(rahuMean + 180) };
  for (const p of ['mangala', 'budha', 'guru', 'shukra', 'shani']) {
    const r = taraMandaSphuta(p, { ahargana, chakra, source: src });
    const t = taraChain(p, { madhyamaGraha: r.madhyamaDeg, madhyamaRavi: suMean.reducedDeg, source: src });
    udaya[p] = t.sphuta;
  }

  // --- अक्षांश-सुधार: उदय-अंतर (घटी) ---
  const kranti = suryaKranti(udaya.surya);
  const udayaAntara = udayaAntaraGhati(latDeg, kranti);

  // --- इष्टकाल + देशान्तर ---
  // debug 2026-12: अक्षांश-सुधार अब deg पर लगता है। ghati स्थानीय उदय से मापा जाता है;
  // लंका-उदय (udaya स्थितियाँ) से बीता समय = घटी − उदय-अन्तर (चर)।
  // (उत्तरायण में स्थानीय सूर्योदय लंका से पहले → समय ऋणात्मक संभव है — यही सही है।)
  const effectiveGhati = ghati - udayaAntara.antaraGhati;
  const effMinutes = effectiveGhati * 24 + (pal / 60) * 24;
  const t = { minutes: effMinutes, days: effMinutes / 1440 };
  const desh = deshantaraKala(lonDeg);

  const graha = {};
  for (const p of Object.keys(NAMES)) {
    // सूर्य/चन्द्र के लिए **स्पष्ट गति** (पृ.42 का गति-फल, चतुर्थांश-चिह्न सहित);
    // बाकी के लिए मध्यम गति (उनका गति-सूत्र अभी नहीं उतारा)
    // स्पष्ट दैनिक गति
    //   सूर्य: **पुस्तक का सीधा नियम (पृ.41)** — मन्दकेन्द्र की भुज → कोटि → (११−को/२०)(को/२०)÷१३
    //   बाकी: संख्यात्मक रूप से, अपनी ही कड़ी से
    //   (चन्द्र का ×२⅓ नियम अभी नहीं लगाया — उससे सुधार बहुत छोटा आता है, जाँच बाकी)
    const gati = p === 'surya'
      ? gatiPhala(su.kendra, DAILY_GATI_DEG.surya * 60).gatiKala / 60
      : sphutaGatiNumerical(p, { ahargana, chakra, source: src });
    const ishtaMove = gati * t.days;
    const deshMove = desh.kala / 60;            // कला → अंश (सही: पुस्तक के नियम अनुसार, गति से गुणा नहीं)
    const deg = ((udaya[p] + ishtaMove + deshMove) % 360 + 360) % 360;
    graha[p] = { name: NAMES[p], udayaDeg: udaya[p], gatiDeg: gati, ishtaMove, deshMove,
                 deg, dms: degreesToDms(deg), rashi: rashiOf(deg) };
  }

  return {
    source: src, ahargana, chakra,
    ishta: { ghati, pal, minutes: t.minutes, days: t.days,
             akshanshaGhati: udayaAntara.antaraGhati, effectiveGhati },
    kranti, udayaAntaraGhati: udayaAntara.antaraGhati,
    deshantaraKala: desh.kala,
    graha,
  };
}

export const SAPTA_GRAHA_NAMES = Object.values(NAMES);
export const STATUS = 'PARTIAL';   // चन्द्र-मन्दफल का सटीक सूत्र (manda.mjs टिप्पणी) व अयनांश-आधारित क्रान्ति बाकी
