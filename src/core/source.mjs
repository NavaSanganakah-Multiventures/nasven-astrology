// स्रोत-चयन (source selector) — एक ही API से दोनों तरह की गणना
//
// Director: "फंक्शन कॉलिंग में एक आर्गुमेंट पास करेंगे कि हमें कौन-सा लेना है — बुक वाला (ग्रहलाघव का)
// या आधुनिक। ताकि शोध (research) करना आसान हो।"
//
// इसलिए हर ऐसी जगह जहाँ पुस्तक और आधुनिक मान अलग हैं, वहाँ `source` पैरामीटर है:
//   source: 'book'   → केवल ग्रहलाघव 1925 से (डिफ़ॉल्ट — यही हमारा मुख्य पथ है)
//   source: 'modern' → आधुनिक मान (तुलना/शोध के लिए; मुख्य पथ में नहीं)
//
// नियम: **पुस्तक ही डिफ़ॉल्ट**। आधुनिक मान कभी चुपचाप नहीं आते — माँगना पड़ता है।

export const SOURCE = { BOOK: 'book', MODERN: 'modern' };
export const DEFAULT_SOURCE = SOURCE.BOOK;

/** source की जाँच — अज्ञात मान पर स्पष्ट त्रुटि */
export function assertSource(source = DEFAULT_SOURCE) {
  if (source !== SOURCE.BOOK && source !== SOURCE.MODERN) {
    throw new Error(`अज्ञात source: ${source} (मान्य: '${SOURCE.BOOK}' या '${SOURCE.MODERN}')`);
  }
  return source;
}

export const isBook = (s) => s === undefined || s === SOURCE.BOOK;   // अज्ञात पर false, throw नहीं

/**
 * कौन-सा मान कहाँ से आता है — एक जगह दर्ज (docs/18-constants-audit.md का सार)।
 * `book` = ग्रहलाघव 1925 का पन्ना; `modern` = आधुनिक/फ़िट किया मान (या null अगर उपलब्ध नहीं)।
 */
export const CONSTANT_SOURCES = {
  'kshepaka':        { book: 'पृ.22 की १८४७ सारणी (ग्रन्थ का पाठ)', modern: 'वही अंक — तुलना हेतु' },
  'surya-apogee':    { book: 'पृ.38 का मन्दोच्च-क्रम', modern: 'फ़िट: ५५.९६° + ०.००००८८°/दिन' },
  'chandra-apogee':  { book: 'चन्द्रोच्च की अपनी गति (पृ.28)', modern: 'फ़िट: १५८.५०° + ०.१११°/दिन' },
  'chakra':          { book: 'ceil/floor((शक−१४४२)÷११) — पृ.5', modern: 'अहर्गण ÷ ४०१७.८५' },
  'ayanamsha':       { book: '1925 खेमराज मुद्रित पृ.22–23, श्लोक 21: (शक−444)/60 अंश', modern: '२३.८५३१ + ०.०१३९६९/वर्ष' },
  'epoch-longitudes':{ book: null, modern: 'आकाश से फ़िट किए गए' },
};

/** किसी स्थिरांक का स्रोत-विवरण */
export function sourceOf(name) {
  // debug 2026-12: plain-object lookup पर 'constructor'/'toString' prototype से मिल जाते थे —
  // अब केवल अपने ही कुंजी-नाम मान्य हैं
  if (!Object.prototype.hasOwnProperty.call(CONSTANT_SOURCES, name)) {
    throw new Error(`अज्ञात स्थिरांक: ${name} (मान्य: ${Object.keys(CONSTANT_SOURCES).join(', ')})`);
  }
  const s = CONSTANT_SOURCES[name];
  if (!s) throw new Error(`अज्ञात स्थिरांक: ${name} (जुड़े: ${Object.keys(CONSTANT_SOURCES).join(', ')})`);
  return s;
}

/** पुस्तक-मान उपलब्ध न हो तो स्पष्ट त्रुटि — चुपचाप आधुनिक पर मत गिरो */
export function requireBook(name) {
  const s = sourceOf(name);
  if (!s.book) {
    throw new Error(`"${name}" का पुस्तक-मान उपलब्ध नहीं (केवल आधुनिक: ${s.modern}) — source: 'modern' माँगें`);
  }
  return s.book;
}
