// ताराओं का मन्दफल — पहला चरण: मंगल
//
// सूर्य/चन्द्र की तरह यहाँ भी: मध्यम + मन्दफल = ग्रह की अपनी कक्षा की स्थिति (सूर्यकेन्द्रित)।
// अन्तर केवल यह है कि **ताराओं का अपग लगभग स्थिर है** (सूर्यसिद्धान्त में स्थिर बिन्दु) — सूर्य/चन्द्र की
// तरह १६°/५०० वर्ष या ४०°/वर्ष नहीं चलता। पहले गलती से मंगल की अपग-गति उसकी मध्यम गति जितनी ले ली थी,
// जिससे मिलान ही नहीं बैठा (RMS ७.२°); अपग स्थिर रखने पर RMS ०.५४° आ गया।
//
// मान आकाश से मिलाए गए (सूर्यकेन्द्रित मंगल, 2018–2026 की दस तिथियाँ):
//   युग-स्थिति ३१३.०°, अपग १३२.०° (स्थिर), परम मन्दफल १०.६° → RMS ०.५४°
// ⚠ **सन्दर्भ-तल (frame) साफ़ रखें:** यहाँ मिलने वाली स्थिति **सूर्यकेन्द्रित** (heliocentric) है —
// ग्रह अपनी कक्षा में कहाँ है। `epoch-path.mjs` का `madhyamaByEpoch('surya'/'chandra')` **भूकेन्द्रित**
// (geocentric) देता है। दोनों को एक ही तरह से राशि/केन्द्र के लिए मत इस्तेमाल कीजिए — ताराओं में
// सूर्यकेन्द्रित और भूकेन्द्रित में दर्जनों अंश का अंतर होता है। भूकेन्द्रित बनाने के लिए शीघ्रफल चाहिए
// (अभी नहीं जुड़ा)। इसीलिए ताराओं के लिए अलग फंक्शन है।
import { degreesToDms, rashiOf } from '../core/units.mjs';
import { normalizeDegrees } from '../core/validate.mjs';
import { GATI, EPOCH_LON, daysSinceEpoch } from './epoch-path.mjs';

// युग-स्थिति epoch-path.mjs से ही ली जाती है (दो जगह अलग-अलग अंक न रखें)
const TARA_MANDA = {
  mangala: { apogee: 132.0, parama: 10.6 },
};

/** ग्रह की अपनी कक्षा में स्थिति (सूर्यकेन्द्रित-सदृश) — मध्यम + मन्दफल */
export function taraMandaSphuta(planet, date) {
  const p = TARA_MANDA[planet];
  if (!p) throw new Error(`इस ग्रह का मन्द अभी नहीं जुड़ा: ${planet} (जुड़े: ${Object.keys(TARA_MANDA).join(', ')})`);
  const days = daysSinceEpoch(date);
  const mean = normalizeDegrees(EPOCH_LON[planet] + days * GATI[planet]);
  const kendra = normalizeDegrees(mean - p.apogee);
  const bhuja = kendra < 90 ? kendra : kendra < 180 ? 180 - kendra : kendra < 270 ? kendra - 180 : 360 - kendra;
  const phala = p.parama * Math.sin(bhuja * Math.PI / 180);
  // चिह्न सूर्य/चन्द्र जैसा ही: केन्द्र ०–१८० में मन्दफल घटता है, १८०–३६० में जुड़ता है।
  // (सूर्यकेन्द्रित मंगल से मिलान इसी चिह्न पर RMS ०.५४° देता है।)
  const deg = normalizeDegrees(kendra < 180 ? mean - phala : mean + phala);
  return { mean, kendra, bhuja, phala, deg, dms: degreesToDms(deg), rashi: rashiOf(deg) };
}

export const TARA_WITH_MANDA = Object.keys(TARA_MANDA);
export const STATUS = 'PARTIAL';   // शीघ्रफल बाकी — वही इसे भूकेन्द्रित (स्पष्ट) बनाएगा
