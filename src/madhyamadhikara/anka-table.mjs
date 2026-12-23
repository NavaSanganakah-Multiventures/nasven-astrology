// पुस्तक की "अङ्क-सारणी" विधि — ग्रहलाघव, 1925 पृ.51–52 (श्लोक ६–८)
//
// पृ.51 का पाठ (हिन्दी टीका), जो विधि बताता है:
//   "…जो शेष रहे वह तिसतिस ग्रह का शीघ्र केन्द्र होता है … यदि ६ राशिको अपेक्षा अधिक होय तो उसको बारह राशिमें
//    घटा देय … उन अंशोंमें पन्द्रहका भाग देय जो लब्धि होय तत्परिमित ग्रहके पहले कहें हुए शीघ्राङ्क ग्रहण करे और
//    उस लब्धिमें एक मिलाकर जो अङ्क हो … इन दोनों शीघ्राङ्कों का अन्तर करे … उससे उपरकी अंशात्मक बाकीको गुणा
//    कर देय … पन्द्रहका भाग देय … प्रथम शीघ्रांकमें युक्त/घटा देय और उसमें दशका भाग देय जो लब्धि मिले वह
//    अंशादि शीघ्रफल होता है। वह यदि मेषादि केन्द्र ६ राशिके अन्तर्गत होय तो धन … तुलादि … तो ऋण ॥"
//
// यानी: सारणी १५° के अंतराल पर है, अङ्क दसवें अंश में हैं (१३० = १३.०°), और बीच का मान रैखिक रूप से
// जोड़ा जाता है। यही विधि मन्दफल के लिए भी है (पृ.52 पर "मन्दांक" सारणियाँ)।

/**
 * सारणी से फल (अंशों में) — पुस्तक की विधि से।
 * @param {number} kendraDeg केन्द्र (०–३६०)
 * @param {number[]} anka १५° के अंतराल पर अङ्क (दसवें अंश में), ०° से ९०° तक
 */
export function phalaFromAnkaTable(kendraDeg, anka) {
  if (typeof kendraDeg !== 'number' || !Number.isFinite(kendraDeg)) {
    throw new Error(`अमान्य केन्द्र: ${kendraDeg} (संख्या अपेक्षित)`);
  }
  if (!Array.isArray(anka) || anka.length < 7) {
    throw new Error(`अङ्क-सारणी में ०°–९०° के लिए सात मान चाहिए (मिले: ${Array.isArray(anka) ? anka.length : 'कुछ नहीं'})`);
  }
  if (anka.length > 7) {
    // ०°–१८०° वाली १३-मान सारणियाँ (शीघ्र की सारणियाँ) अभी समर्थित नहीं — चुपचाप अतिरिक्त मान
    // अनदेखा करना गलत होगा, इसलिए स्पष्ट त्रुटि।
    throw new Error(`इस विधि में केवल सात मान (०°–९०°) समर्थित हैं; मिले ${anka.length} — ०°–१८०° वाली सारणियों के लिए अलग फंक्शन चाहिए`);
  }
  for (const v of anka) {
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) {
      throw new Error(`सारणी में अमान्य अङ्क: ${v}`);
    }
  }
  const k = ((kendraDeg % 360) + 360) % 360;
  // पुस्तक: ६ राशि से अधिक हो तो १२ राशि में से घटाओ → केन्द्र ०–१८०°
  const reduced = k > 180 ? 360 - k : k;
  // ०–९०° के लिए भुज; ९०–१८०° के लिए १८० − केन्द्र
  const bhuja = reduced > 90 ? 180 - reduced : reduced;
  const idx = Math.floor(bhuja / 15);
  const frac = (bhuja - idx * 15) / 15;          // बाकी अंश, १५ का भाग
  // idx अधिकतम ६ (भुज ९०°) हो सकता है, इसलिए दोनों सूचक सुरक्षित रूप से सीमित किए जाते हैं
  const a0 = anka[Math.min(idx, anka.length - 1)];
  const a1 = anka[Math.min(idx + 1, anka.length - 1)];
  const interpolated = a0 + (a1 - a0) * frac;
  const phala = interpolated / 10;                // अङ्क दसवें अंश में हैं → "दशका भाग"
  // चिह्न: मेषादि ६ राशि (केन्द्र ०–१८०) में धन, तुलादि में ऋण
  return { phala, bhuja, idx, frac, ankaUsed: [a0, a1], sign: k <= 180 ? 1 : -1 };
}

/**
 * सामान्य अङ्क-सारणी — चरण (step) चुनने योग्य।
 *
 * मन्द की सारणियाँ १५° के चरण पर सात मानों की हैं; शीघ्र की सारणियाँ (पृ.47–50) १०° के चरण पर
 * उन्नीस मानों की (०°–१८०°) पढ़ी गई हैं। इसलिए चरण अलग-अलग हो सकता है।
 *
 * @param {number} kendraDeg केन्द्र (०–३६०)
 * @param {number[]} anka ०° से ९०° तक, `step` के अंतराल पर
 * @param {number} stepDeg चरण (डिग्री में)
 * @param {number} [scale=10] अङ्क किस भाजक में अंश बनते हैं (पुस्तक: दस)
 */
export function phalaFromTable(kendraDeg, anka, stepDeg, scale = 10) {
  if (typeof kendraDeg !== 'number' || !Number.isFinite(kendraDeg)) {
    throw new Error(`अमान्य केन्द्र: ${kendraDeg}`);
  }
  // debug 2026-12: sibling phalaFromTable180 scale validate करता है; यहाँ scale=0 → Infinity, ऋण → चिह्न-उलट आता था
  if (typeof scale !== 'number' || !Number.isFinite(scale) || scale <= 0) {
    throw new Error(`अमान्य scale: ${scale} (धनात्मक संख्या अपेक्षित)`);
  }
  if (!Number.isFinite(stepDeg) || stepDeg <= 0) throw new Error(`अमान्य चरण: ${stepDeg}`);
  if (!Array.isArray(anka) || anka.length < 2) throw new Error('सारणी में कम से कम दो मान चाहिए');
  for (const v of anka) {
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) throw new Error(`सारणी में अमान्य अङ्क: ${v}`);
  }
  // चरण ९०° को पूरा-पूरा बाँटता हो — वरना सारणी के अंतिम मान का अर्थ ही नहीं बचता
  const steps = 90 / stepDeg;
  if (!Number.isInteger(steps)) {
    throw new Error(`चरण ${stepDeg}° ९०° को पूरा नहीं बाँटता (९० ÷ ${stepDeg} = ${steps.toFixed(3)}) — चरण ९० का पूर्ण विभाजक होना चाहिए (जैसे ६, १०, १५, ३०, ४५; और १, २, ३, ५, ९, १८, ९० भी)`);
  }
  const needed = steps + 1;   // ०° से ९०° तक के मान
  if (anka.length !== needed) {
    throw new Error(`इस चरण (${stepDeg}°) के लिए ${needed} मान चाहिए, मिले ${anka.length}`);
  }
  const k = ((kendraDeg % 360) + 360) % 360;
  const reduced = k > 180 ? 360 - k : k;
  const bhuja = reduced > 90 ? 180 - reduced : reduced;
  // debug 2026-12: भुज ठीक ९०° पर phalaFromAnkaTable (idx=अंतिम, frac=0) से metadata मिलाएँ
  if (bhuja >= 90) {
    const a0 = anka[anka.length - 1];
    return { phala: a0 / scale, bhuja, idx: anka.length - 1, frac: 0, ankaUsed: [a0, a0],
             sign: k <= 180 ? 1 : -1 };
  }
  const idx = Math.min(Math.floor(bhuja / stepDeg), anka.length - 2);
  const frac = (bhuja - idx * stepDeg) / stepDeg;
  const a0 = anka[idx], a1 = anka[idx + 1];
  return {
    phala: (a0 + (a1 - a0) * frac) / scale,
    bhuja, idx, frac, ankaUsed: [a0, a1],
    sign: k <= 180 ? 1 : -1,
  };
}

export const STATUS = 'IMPLEMENTED';

/**
 * ०°–१८०° वाली सारणी (शीघ्र की सारणियाँ, पृ.50) — पुस्तक में १२–१४ खाने हैं।
 * यहाँ केन्द्र सीधे ०–१८०° में लिया जाता है (कोई भुज-उलटाव नहीं), क्योंकि सारणी स्वयं
 * ९०° के बाद उतरती है (जैसे शनि: ०, १५, २८, ३९, ४८, ५४, ५७, ५३, ४५, ३३, १८, ०)।
 *
 * @param {number} kendraDeg केन्द्र (०–३६०)
 * @param {number[]} anka ०° से १८०° तक के मान
 * @param {number} [scale=10] अङ्क दसवें अंश में
 */
export function phalaFromTable180(kendraDeg, anka, scale = 10) {
  if (typeof kendraDeg !== 'number' || !Number.isFinite(kendraDeg)) {
    throw new Error(`अमान्य केन्द्र: ${kendraDeg}`);
  }
  if (typeof scale !== 'number' || !Number.isFinite(scale) || scale <= 0) {
    throw new Error(`अमान्य scale: ${scale} (धनात्मक संख्या अपेक्षित)`);
  }
  if (!Array.isArray(anka) || anka.length < 3) throw new Error('सारणी में कम से कम तीन मान चाहिए');
  for (const v of anka) {
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) throw new Error(`सारणी में अमान्य अङ्क: ${v}`);
  }
  const k = ((kendraDeg % 360) + 360) % 360;
  const inFirstHalf = k <= 180;
  const pos = inFirstHalf ? k : 360 - k;        // ०–१८०° में लाओ
  const step = 180 / (anka.length - 1);
  const idx = Math.min(Math.floor(pos / step), anka.length - 2);
  const frac = (pos - idx * step) / step;
  const a0 = anka[idx], a1 = anka[idx + 1];
  return {
    phala: (a0 + (a1 - a0) * frac) / scale,
    pos, idx, frac, step, ankaUsed: [a0, a1],
    sign: inFirstHalf ? 1 : -1,
  };
}

// पुस्तक की शीघ्र-सारणियाँ — 1925 खेमराज मुद्रित पृ.32–35, श्लोक 1–5 व कोष्ठक (स्तम्भ ०…१२, यानी १३ खाने = ०°–१८०°, चरण १५°)
// पंक्तियाँ: मङ्गल, बुध, गुरु, शुक्र, शनि। अङ्क दसवें अंश में (४०० = ४०.०°)।
// पृ.33 श्लोक/हिन्दी 85, पृ.35 कोष्ठक 89 (गुरु 60°); पृ.34 श्लोक/हिन्दी 63, कोष्ठक 60 (शुक्र 15°)।
// दोनों में श्लोक और हिन्दी व्याख्या का एकमत अंक लिया है; पृ.35 का मुद्रित अन्तर docs/40 में दर्ज है।
export const SHIGHRA_ANKA = {
  mangala: [0, 58, 117, 174, 228, 279, 325, 365, 393, 400, 368, 249, 0],
  budha:   [0, 41, 81, 117, 150, 178, 199, 212, 212, 195, 155, 89, 0],
  guru:    [0, 25, 47, 68, 85, 98, 106, 108, 102, 89, 66, 36, 0],
  shukra:  [0, 63, 126, 186, 246, 302, 354, 402, 440, 461, 443, 326, 0],
  shani:   [0, 15, 28, 39, 48, 54, 57, 57, 53, 45, 33, 18, 0],
};
