// अहर्गणोत्पन्न तारा — ग्रहलाघव, 1925 पृ.29 (मध्यम मङ्गल का साधन)
//
// पृ.29 का पाठ: "अहर्गणका द्विगुण करके दस गुणा करके दो स्थानमें लिखि… एक स्थानम उन्नीसका भाग देय जो
// लब्धि होय उसको अंशादि माने; फिर दूसरे स्थानके गुणा करके अहर्गणमें ७३ का भाग देय जो लब्धि होय उसको
// कलादि माने। इस प्रकार अंशादि और कलादि दोनों लब्धियोंका जो अन्तर होय उसको अहर्गणोत्पन्न मङ्गल जानि।"
//
// यानी:  A = अहर्गण × १०
//        अंशादि = A ÷ १९   (डिग्री)
//        कलादि  = A ÷ ७३   (कला — अर्थात १/६० डिग्री)
//        जन्य    = अंशादि − कलादि
//
// पुस्तक का ही उदाहरण (अहर्गण १५२१): १५२१० ÷ १९ = ८०० अं. ३१ क. ३४ वि. ✓,
// १५२१० ÷ ७३ = २०८ कला २१ विकला, अंतर = ७९७ अं. ३ क. १३ वि. — पुस्तक में "७२७" छपा है, जो
// ७९७ का छपाई/OCR-दोष है (क्योंकि उसके ही दोनों अंकों से ७९७ ही बनता है)।
import { degreesToDms, rashiOf } from '../core/units.mjs';
import { assertNonNegative, normalizeDegrees } from '../core/validate.mjs';

export const TARA_SADHANA = {
  mangala: { gunaka: 10, amshaDivisor: 19, kalaDivisor: 73 },
};

/**
 * अहर्गणोत्पन्न तारा (पुस्तक की विधि से)।
 * @param {string} planet 'mangala' (अभी केवल मंगल पढ़ा गया)
 * @param {number} ahargana अहर्गण
 */
export function taraAharganaja(planet, ahargana) {
  const p = TARA_SADHANA[planet];
  if (!p) throw new Error(`इस तारे की साधना अभी नहीं जुड़ी: ${planet} (जुड़े: ${Object.keys(TARA_SADHANA).join(', ')})`);
  assertNonNegative('ahargana', ahargana);
  const A = ahargana * p.gunaka;
  const amsha = A / p.amshaDivisor;          // डिग्री
  const kala = A / p.kalaDivisor / 60;       // कला → डिग्री
  const deg = normalizeDegrees(amsha - kala);
  return { A, amshaDeg: amsha, kalaDeg: kala, deg, dms: degreesToDms(deg), rashi: rashiOf(deg) };
}
