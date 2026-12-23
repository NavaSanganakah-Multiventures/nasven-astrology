// ताराओं का अहर्गणोत्पन्न (जन्य) रूप — ग्रहलाघव 1925, मुद्रित पृ.14–17 (PDF पृ.30–33)
//
// हर ग्रह का अपना गुणक/भाजक है (यह पृ.14 के श्लोक १२ से साफ हुआ):
//
//  मङ्गल (पृ.14):  A = अहर्गण × १० ; अंशादि = A ÷ १९ ; कलादि = A ÷ ७३ ; जन्य = अंशादि − कलादि
//  बुध  (मुद्रित पृ.14–15): A = अहर्गण × ३; अंशादि = A ÷ २८; कलादि = मूल अहर्गण ÷ ३८; जन्य = A + अंशादि − कलादि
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
  budha:   { mul: 3,  deg: 28, kala: 38, degSign: +1, kalaSign: -1, extraMul: true, unscaledKala: true }, // पृ.14–15 — A भी जुड़ता है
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
  // मुद्रित उदाहरणों की तरह प्रत्येक भाग में पूर्ण विकला लें।
  const amshaVikala = degs.reduce((acc, d) => acc + Math.floor(A * 3600 / d), 0);
  const kalaNumerator = r.unscaledKala ? ahargana : A; // बुध: मूल 1521 ÷ 38, न कि 4563 ÷ 38।
  const kalaVikala = r.kala ? Math.floor(kalaNumerator * 60 / r.kala) : 0;
  const base = r.extraMul ? A : 0;
  const amsha = amshaVikala / 3600;
  const kalaDeg = kalaVikala / 3600;
  const raw = (base * 3600 + r.degSign * amshaVikala + r.kalaSign * kalaVikala) / 3600;
  const deg = normalizeDegrees(raw);
  return { A, amshaDeg: amsha, kalaDeg, rawDeg: raw, deg, dms: degreesToDms(deg), rashi: rashiOf(deg) };
}

export const JANYA_PLANETS = Object.keys(JANYA_RULES);
export const STATUS = 'IMPLEMENTED'; // केवल अहर्गणोत्पन्न भाग: मुद्रित पृ.14–17 के उदाहरणों से पुष्ट।
