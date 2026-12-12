// ताराओं का अहर्गणोत्पन्न (जन्य) रूप — ग्रहलाघव 1925, मुद्रित पृ.14–15
//
// हर ग्रह का अपना गुणक/भाजक है (यह पृ.14 के श्लोक १२ से साफ हुआ):
//
//  मङ्गल (पृ.14):  A = अहर्गण × १० ; अंशादि = A ÷ १९ ; कलादि = A ÷ ७३ ; जन्य = अंशादि − कलादि
//  बुध  (पृ.14):  A = अहर्गण × ३  ; अंशादि = A ÷ २८ ; कलादि = A ÷ ३८ ; जन्य = A + अंशादि − कलादि
//  गुरु (पृ.15):  अंशादि = अहर्गण ÷ १२ ; कलादि = अहर्गण ÷ ७० ; जन्य = अंशादि − कलादि
//  शुक्र (पृ.16): A = अहर्गण × ३ ; अंशादि = A ÷ ५ **और** A ÷ १८१ (दोनों जोड़ना) ; जन्य = योग
//  शनि  (पृ.16): अंशादि = अहर्गण ÷ ३० ; कलादि = अहर्गण ÷ १५६ ; जन्य = अंशादि **+** कलादि
//
// पुस्तक का शनि-उदाहरण (पृ.16, अहर्गण १५२१): "३० का भाग दिया तो लब्धि हुए अंशादि ५० अं ४२ क…
// १५६ का भाग दिया तब लब्धि हुए ९ क…" — यानी जोड़ना है, घटाना नहीं।
//
// पुस्तक का शुक्र-उदाहरण (पृ.16, अहर्गण १५२१):
//   "१५२१ को ३ से गुणा किया तौ ४५६३ हुए… एक स्थानमें ५ का भाग दिया तब ९१२ अं. ३६ क. ० वि.…
//    दूसरे स्थानमें १८१ का भाग दिया तब २५ अं. १२ क. ३५ वि.… दोनों को जोड़ा तब ९३७।४८।३५ हुए" 
//
// पुस्तक का गुरु-उदाहरण (पृ.15, अहर्गण १५२१):
//   "१५२१ में बारह का भाग दिया… १२६ अं. ४५ क.; १५२१ में ७० भाग दिया तब २१ क. ४३ वि.;
//    इनको अंशादि लब्धिमें घटाया तब १२६ अं. २३ क. १७ वि. — यही अहर्गणोत्पन्न गुरु हुआ"
import { normalizeDegrees, assertNonNegative } from '../core/validate.mjs';
import { degreesToDms, rashiOf } from '../core/units.mjs';

/**
 * जन्य-सूत्र की सारणी। `mul` = अहर्गण का गुणक (न हो तो १), `deg` = अंश का भाजक,
 * `kala` = कला का भाजक, `degSign`/`kalaSign` = जोड़ना (+१) या घटाना (−१)।
 */
export const JANYA_RULES = {
  mangala: { mul: 10, deg: 19, kala: 73, degSign: +1, kalaSign: -1 },   // पृ.14
  budha:   { mul: 3,  deg: 28, kala: 38, degSign: +1, kalaSign: -1, extraMul: true }, // पृ.14 — A भी जुड़ता है
  guru:    { mul: 1,  deg: 12, kala: 70, degSign: +1, kalaSign: -1 },   // पृ.15
  shukra:  { mul: 3,  deg: [5, 181], kala: null, degSign: +1, kalaSign: 0 }, // पृ.16 — दो अंश-भाजक
  shani:   { mul: 1,  deg: 30, kala: 156, degSign: +1, kalaSign: +1 },       // पृ.16 — कला **जोड़ना**
};

/**
 * अहर्गणोत्पन्न तारा — पुस्तक के अपने सूत्र से।
 * @param {string} planet
 * @param {number} ahargana
 */
export function taraJanya(planet, ahargana) {
  const r = JANYA_RULES[planet];
  if (!r) throw new Error(`इस ग्रह का जन्य-सूत्र नहीं जुड़ा: ${planet} (जुड़े: ${Object.keys(JANYA_RULES).join(', ')})`);
  assertNonNegative('ahargana', ahargana);
  const A = ahargana * r.mul;
  const degs = Array.isArray(r.deg) ? r.deg : [r.deg];
  const amsha = degs.reduce((acc, d) => acc + A / d, 0);   // एक या दो अंश-भाजक
  const kalaDeg = r.kala ? A / r.kala / 60 : 0;
  const base = r.extraMul ? A : 0;                    // बुध में A स्वयं भी जुड़ता है
  const raw = base + r.degSign * amsha + r.kalaSign * kalaDeg;
  const deg = normalizeDegrees(raw);
  return { A, amshaDeg: amsha, kalaDeg, rawDeg: raw, deg, dms: degreesToDms(deg), rashi: rashiOf(deg) };
}

export const JANYA_PLANETS = Object.keys(JANYA_RULES);
export const STATUS = 'PARTIAL';   // पाँचों जन्य-सूत्र पुस्तक से, पर बुध का कला-पद A/३८ बनाम अहर्गण/३८ विवादित है
// (debug 2026-12: tara-madhyama.mjs का पृ.37-पाठ अहर्गण/३८ कहता है — ३३२८ पर २.९° अंतर; पन्ना पुनः-पठन बाकी)
