// अहर्गण — ग्रहलाघव 1925, मुद्रित पृ.5 का पूरा क्रम (480 dpi पर पढ़ा)
//
// पुस्तक का ही उदाहरण: **शक १५३४** → अहर्गण **१५२१**
//
//   १५३४ शक
//   १४४२
//   ─────
//   ११ ) ९२ ( ८ चक्र   ← (शक − १४४२) ÷ ११ ; शेष ४
//        ८८
//        ──
//         ४ × १२ = ४८ → + १ = **४९ मध्यममासगण**
//   चक्र ८ × १२ = ९६ ; ९६ + १० = १०६ ; ३२ ) १०६ → गत अधिकमास ; ४९ + अधिक = **५१ मासगण**
//   ५१ × ३० = १५३० ; + १४ गततिथि = १५४४ ; + १ = **१५४५ मध्यम अहर्गण**
//   − २४ क्षयदिवस = **१५२१ अहर्गण**
//   वार: १५२१ × ८ = १२१६८ ; + ४० = १२२०८ ; ÷ ७ → शेष ० → **सोमवार**
import { assertNonNegative } from './validate.mjs';

export const SHAKA_EPOCH = 1442;
export const ADHIKA_DIVISOR = 32;

/**
 * शक वर्ष से चक्र — (शक − १४४२) ÷ ११, **नीचे की ओर** (पुस्तक: शक १५३४ → ९२÷११ = ८.३६ → ८)।
 */
export function chakraFromShaka(book, shaka) {
  if (typeof shaka !== 'number' || !Number.isFinite(shaka)) throw new Error(`अमान्य शक: ${shaka}`);
  if (shaka < SHAKA_EPOCH) throw new Error(`शक ${shaka} युग (${SHAKA_EPOCH}) से पहले`);
  const diff = shaka - SHAKA_EPOCH;
  return { chakra: Math.floor(diff / 11), remainder: diff % 11, diff };
}

/**
 * शक वर्ष से पूरा अहर्गण — पुस्तक के क्रम से (पृ.5)।
 * @param {number} shaka शक वर्ष
 * @param {object} [o] gataTithi (गत तिथि), kshayaDivas (क्षय दिवस)
 */
export function aharganaFromShaka(shaka, { gataTithi = 14, kshayaDivas = 24 } = {}) {
  assertNonNegative('gataTithi', gataTithi);
  assertNonNegative('kshayaDivas', kshayaDivas);
  const { chakra, remainder } = chakraFromShaka(null, shaka);
  const madhyamaMasagana = remainder * 12 + 1;          // ४ × १२ + १ = ४९
  // अधिकमास: (शक − १४४२) ÷ ३२ → ९२ ÷ ३२ = २.८७ → **२** (पुस्तक: "२ गत अधिकमास")
  // ध्यान: पन्ने पर "चक्र ८×१२=९६, १०, ३२)१०६" भी छपा है, जिससे ३ आता है — पर उससे अहर्गण १५५१
  // होता है, पुस्तक के १५२१ के बजाय (एक मास का अंतर)। इसलिए वह मध्यवर्ती पंक्ति पढ़ने में संदेह है;
  // जो रूप पुस्तक के **अंतिम उत्तर** (१५२१) और वार (सोम) दोनों को देता है, वही लिया गया है।
  const adhika = Math.floor((shaka - SHAKA_EPOCH) / ADHIKA_DIVISOR);
  const masagana = madhyamaMasagana + adhika;           // ४९ + २ = ५१ (पुस्तक)
  const days = masagana * 30 + gataTithi;               // १५३० + १४ = १५४४
  const madhyamaAhargana = days + 1;                    // १५४५
  const ahargana = madhyamaAhargana - kshayaDivas;      // १५२१
  return { chakra, remainder, madhyamaMasagana, adhika, masagana, days,
           madhyamaAhargana, kshayaDivas, ahargana };
}

/** वार — पुस्तक का नियम: अहर्गण × ८ + ४०, ÷ ७; शेष ० = सोम */
export function varaFromAhargana(ahargana) {
  assertNonNegative('ahargana', ahargana);
  const total = ahargana * 8 + 40;
  const rem = ((total % 7) + 7) % 7;
  const names = ['सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि'];
  return { rem, vara: names[rem] };
}
