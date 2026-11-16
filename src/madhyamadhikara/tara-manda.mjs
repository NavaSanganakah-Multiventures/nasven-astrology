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
import { phalaFromAnkaTable } from './anka-table.mjs';

// युग-स्थिति epoch-path.mjs से ही ली जाती है (दो जगह अलग-अलग अंक न रखें)
//
// मन्दांक सारणियाँ — पुस्तक (1925 पृ.52), १५° के अंतराल पर, दसवें अंश में:
//   मंगल: ०, २९, ५७, ८५, १०९, १२४, १३०   ("यह भौमके मन्दांक हैं")
// अपग: पुस्तक की सारणी से मिलान करने पर ३१३° पर बैठता है (सूर्यकेन्द्रित मंगल, RMS १.३५°; फ़िट-खिड़की के बाहर १.२१°)।
// ⚠ अपग **पुस्तक से नहीं** है — यह फ़िट किया गया पैरामीटर है (सूर्यकेन्द्रित मंगल से मिलाकर, RMS १.३५°)।
// संयोगवश यह EPOCH_LON.mangala (३१२.९१°) के लगभग बराबर है; कोई सैद्धांतिक कारण सिद्ध नहीं है, इसलिए
// इन्हें अलग ही रखा गया है।
const TARA_MANDA = {
  mangala: { apogee: 313.0, anka: [0, 29, 57, 85, 109, 124, 130] },
};

/**
 * ग्रह की अपनी कक्षा में स्थिति (सूर्यकेन्द्रित) — मध्यम + मन्दफल, पुस्तक की अङ्क-सारणी से।
 * @param {string} planet 'mangala' (अभी केवल मंगल)
 * @param {Date|number} date
 * @returns {{mean:number, kendra:number, bhuja:number, phala:number, phalaMagnitude:number,
 *            deg:number, dms:object, rashi:number}}
 *   `phala` **सचिह्न** है (पुस्तक का नियम: मेषादि धन, तुलादि ऋण) और सीधे मध्यम में जोड़ा जाता है;
 *   `phalaMagnitude` उसका परिमाण है। (सूर्य/चन्द्र के मार्ग में केवल परिमाण लौटता है — परिपाटी अलग है।)
 */
export function taraMandaSphuta(planet, date) {
  const p = TARA_MANDA[planet];
  if (!p) throw new Error(`इस ग्रह का मन्द अभी नहीं जुड़ा: ${planet} (जुड़े: ${Object.keys(TARA_MANDA).join(', ')})`);
  const days = daysSinceEpoch(date, 'modern');
  const mean = normalizeDegrees(EPOCH_LON[planet] + days * GATI[planet]);
  const kendra = normalizeDegrees(mean - p.apogee);
  // पुस्तक की विधि: अङ्क-सारणी + १५° अंतर्वेशन; चिह्न मेषादि धन / तुलादि ऋण
  const t = phalaFromAnkaTable(kendra, p.anka);
  const phala = t.phala * t.sign;      // सचिह्न फल (पुस्तक का नियम: मेषादि धन, तुलादि ऋण)
  const deg = normalizeDegrees(mean + phala);
  // ध्यान: यहाँ `phala` **सचिह्न** है और सीधे मध्यम में जोड़ा जाता है (पुस्तक का नियम)।
  // सूर्य/चन्द्र के मार्ग (epoch-path.mjs) में फल का परिमाण लौटता है और चिह्न केन्द्र से तय होता है —
  // दोनों की परिपाटी अलग है, इसलिए दोनों एक साथ न मिलाएँ।
  return { mean, kendra, bhuja: t.bhuja, phala, phalaMagnitude: Math.abs(phala),
           deg, dms: degreesToDms(deg), rashi: rashiOf(deg) };
}

export const TARA_WITH_MANDA = Object.keys(TARA_MANDA);
export const STATUS = 'PARTIAL';   // शीघ्रफल बाकी — वही इसे भूकेन्द्रित (स्पष्ट) बनाएगा
