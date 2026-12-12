// चन्द्रग्रहणाधिकार — स्पर्श/मोक्ष की स्थिति (ग्रहलाघव, 1925 खेमराज स्कैन)
// मुद्रित पृ.175–176 = PDF 187–188 (इस अध्याय में PDF = मुद्रित + १२)।
//
// पृ.175 श्लोक ६:
//   "युग्माहता द्विगुणिता ये व्यंग्योर्भुजांशास्तन्मितैः पलैः।
//    सा दृष्टा स्थितिर्विरहिता सहिता सती स्पर्शमोक्षयोः स्थितिः स्यात्॥"
//
// अर्थ: व्यंग्य (ग्रहण-बिन्दु) के भुजांशों के दुगुने जितने पल हों, उतने से स्थिति घटी/बढ़ी
// स्पर्श व मोक्ष की स्थिति बनती है। पृ.176 का उदाहरण: स्थिति ४।३६, संस्कार ३ पल →
// स्पर्शस्थिति ४।३९, मोक्षस्थिति ४।३३; मर्द १।५४ → सम्मीलनमर्द १।५७, मोक्षमर्द १।५१।
//
// दिशा (पृ.175): "अर्कषड्भाद्रादशराशिस्थे व्यंग्ये ऊने सति । अधिके सति इतरथा विपरीतम्।"
// यानी जब व्यंग्य अधिक हो तो स्पर्श में जोड़, मोक्ष में घटाओ; ऊन हो तो उलटा।
//
// ⚠ भुजांश (१।४८) से "संस्कार ३ पल" निकालने की कड़ी अभी नहीं जोड़ी गई — पृ.175 पर
// "४८ युग्माहताः ३" छपा है, जो १।४८ को दुगुना करने पर ३।३६ बनता है, ३ नहीं। इसलिए
// यहाँ संस्कार-पल सीधे इनपुट हैं (उदाहरण का ३ पल) और 5-05 PARTIAL है (docs/34)।
import { assertBoolean, assertNonNegative } from '../core/validate.mjs';

/**
 * स्पर्श व मोक्ष की स्थिति (घटी) — पृ.175 श्लोक ६ से।
 *
 * @param {{sthiti:number, samskaraPalas:number, adhika?:boolean}} args
 *   sthiti = मध्य से स्पर्श/मोक्ष तक की मूल स्थिति; samskaraPalas = व्यंग्य-संस्कार (पल)
 * @returns {{sparshaSthiti:number, mokshaSthiti:number}}
 */
export function sparshaMokshaSthiti({ sthiti, samskaraPalas, adhika = true }) {
  assertNonNegative('स्थिति', sthiti);
  assertNonNegative('संस्कार (पल)', samskaraPalas);
  assertBoolean('adhika', adhika);
  if (samskaraPalas / 60 > sthiti) {
    throw new Error('संस्कार (पल) स्थिति (घटी) से बड़ा है — ऋणात्मक मोक्ष-स्थिति बनेगी');
  }
  const s = (adhika ? samskaraPalas : -samskaraPalas) / 60; // पल → घटी
  return {
    sparshaSthiti: sthiti + s,
    mokshaSthiti: sthiti - s,
  };
}

/**
 * खग्रास के मर्द-खण्ड — पृ.176 का दूसरा हिस्सा (वही संस्कार, मर्द पर)।
 *
 * @param {{mardha:number, samskaraPalas:number, adhika?:boolean}} args
 * @returns {{sammilanaMarda:number, mokshaMarda:number}}
 */
export function mardaKhandas({ mardha, samskaraPalas, adhika = true }) {
  assertNonNegative('मर्द', mardha);
  assertNonNegative('संस्कार (पल)', samskaraPalas);
  assertBoolean('adhika', adhika);
  if (samskaraPalas / 60 > mardha) {
    throw new Error('संस्कार (पल) मर्द (घटी) से बड़ा है — ऋणात्मक मोक्ष-मर्द बनेगा');
  }
  const s = (adhika ? samskaraPalas : -samskaraPalas) / 60; // पल → घटी
  return {
    sammilanaMarda: mardha + s,
    mokshaMarda: mardha - s,
  };
}
