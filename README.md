# nasven-astrology — ग्रहलाघव गणना-इंजन

गणेश दैवज्ञ के **ग्रहलाघव** (मल्लारि-विश्वनाथ संस्कृतव्याख्या, केवलरत्नजोती-हिन्दी-उदाहरणोपपत्ति,
सम्पादक केदारदत्त जोशी) पर आधारित अपना गणित-इंजन। लक्ष्य: पुस्तक के क्रम में हर गणना को
फंक्शन बनाकर, हर फंक्शन को पुस्तक के अपने उदाहरण से सत्यापित करना।

## वर्तमान स्थिति (v1 + अधिकार 1–2 का भाग + अधिकार 3 का आरम्भ + अधिकार 5 का ग्रास/स्थिति/स्पर्श-भाग)

| स्थिति | संख्या | अर्थ |
|---|---|---|
| IMPLEMENTED | 27 | कोड है और पुस्तक के उदाहरण/सारणी से टेस्ट पास |
| PARTIAL | 9 | कोड है, पर कुछ शर्त/उदाहरण बाकी |
| PLANNED | 51 | नियम/पन्ना तय, कोड नहीं |

कुल 87 फंक्शन, 15 अधिकार।

**अभी जो चलता है** (`src/core/ahargana.mjs`, टेस्ट `tests/ahargana.test.mjs`, `npm test`):
`chakraShesha`, `ahargana`, `kshayaDina` — तीनों पुस्तक के तीन उदाहरणों से मिलते हैं
(शक 1555 → अहर्गण 1094 / सैक करने पर 1095, शक 1574 → 32, शक 1530 → 238)।
`dhruvaka` — पृ.20 की सारणी के नौ क्षेपक (`src/madhyamadhikara/kshepaka.mjs`)।
`madhyamaSuryaBudhaShukra` — पृ.28–29 की ÷७०/÷१५० विधि; अहर्गण ३३२८ पर पुस्तक का उदाहरण मिलता है।
`madhyamaChandra` — पृ.27 की १४ − १/१७ − १/१४० विधि; नियम से निकली गति पुस्तक की १३।१०।३४।५१ से मेल खाती है।
`madhyamaChandraUchcha` व `madhyamaRahu` — पृ.33 के श्लोक ११; दोनों की नियम-जनित गति पुस्तक के अंकों से मेल।
`madhyamaMangala` व `madhyamaBudhaKendra` — पृ.36–37; पृ.37 के उदाहरण ३३२८ के अंक मिलते हैं।
`madhyamaGuru` व `madhyamaShani` — पृ.38, 40–41; दोनों की नियम-जनित गति ज्ञात गति से मेल।
`madhyamaShukraKendra` — पृ.38–39; ३×अहर्गण/५ + ३×अहर्गण/१८१, उपपत्ति की गति ३६'५९" से मेल।

**अधिकार 3 (पञ्चतारा) का आरम्भ — 1925 खेमराज स्कैन से (मुद्रित पृ.88–94):**
`src/panchatara/shighra.mjs` — `shighrochcha`, `shighraKendra`, `shighraPhala`, `mandaPhalaTara`,
`dwitiyaShighraPhala`, `sphutaTara`; टेस्ट `tests/panchatara.test.mjs` (सारणी के १३×५ अङ्क, परम शीघ्रफल,
केन्द्र की दिशा, मन्दांक, श्लोक १० की कड़ी)। पढ़ाई का ब्यौरा `docs/28-panchatara-1925.md` में।

**अधिकार 5 (चन्द्रग्रहण) — छन्न, ग्रास व खग्रास (1925 स्कैन, मुद्रित पृ.170–173 = PDF 182–185):**
`src/chandragrahana/grasa.mjs` — `manaikyaKhanda`, `chhanna`, `grahanaGrasa`; टेस्ट
`tests/chandragrahana-grasa.test.mjs` (भूभा २८।१० + चन्द्र ११।७ → खण्ड १९।३८, शर २।५० घटाकर
ग्रास १६।४८, खग्रास ५।४१)। 5-06 IMPLEMENTED; स्पर्श/मोक्ष की स्थिति 5-05 में (PARTIAL), श्लोक ७
का स्पर्श/मोक्ष-काल बाकी (`docs/32`)।

**अधिकार 5 — स्थिति-घटिका व मर्द (पृ.172–173 = PDF 184–185):**
`src/chandragrahana/sthiti.mjs` — `sthitiGhatika`, `mardhaGhatika` (alias `mardha`); टेस्ट
`tests/chandragrahana-sthiti.test.mjs` (स्थिति ४।३६, मर्द १।५४)। 5-04 IMPLEMENTED; 5-03 PARTIAL
(पुस्तक ने ४।३३ छापा, पर उसके ही ५१।१२ ÷ ११।७ से ४।३६ बनता है)। `docs/33`।

**अधिकार 5 — स्पर्श/मोक्ष की स्थिति व मर्द-खण्ड (पृ.175–176 = PDF 187–188):**
`src/chandragrahana/sparsha.mjs` — `sparshaMokshaSthiti`, `mardaKhandas`; टेस्ट
`tests/chandragrahana-sparsha.test.mjs` (स्थिति ४।३६ ± ३ पल → ४।३९/४।३३, मर्द १।५४ ± ३ → १।५७/१।५१)।
5-05 PARTIAL — भुजांश १।४८ से संस्कार ३ पल निकालने की कड़ी पुस्तक के अंकों से नहीं बनती; `docs/34`।

**अधिकार 2 (स्पष्ट) शुरू:** `mandaKendra`, `bhujamsha`, `mandaPhala`, `sphutaRavi` — पृ.53–56 (`src/sphutadhikara/manda.mjs`)।
`adhimasa`, `adhimasaException`, `vara` — PARTIAL (कारण `docs/functions.csv` के notes में)।

## फ़ोल्डर
- `docs/00-book-map.md` — पुस्तक की बनावट व सभी 15 अधिकारों का पन्ना-नक्शा (जाँचा हुआ)
- `docs/01-functions.md` — पुस्तक के क्रम में फंक्शन-सूची
- `docs/functions.csv` — वही सूची मशीन-पठनीय (id, इनपुट, आउटपुट, श्लोक/पन्ना, स्थिति, evidence)
- `docs/02-status-and-method.md` — IMPLEMENTED का अर्थ व पन्ने पढ़ने का तरीका
- `docs/03-golden-examples.md` — पुस्तक के अपने उदाहरण (टेस्ट के बीज)
- `docs/04-repo-rules.md` — इस रेपो के नियम (ब्रांच, PR, merge)
- `src/` — कोड; `tests/` — टेस्ट

## संदर्भ-ग्रन्थ (डिफ़ॉल्ट)
**1925 खेमराज संस्करण** — `grahalaghava-1925-khemraj.pdf` (archive.org, 232 पन्ने, टेक्स्ट-लेयर सहित)।
यही अब मानक है। MLBD-संस्करण (केदारदत्त हिन्दी) केवल पुराने संदर्भ के लिए रखा गया है।
इसका सीधा असर: **क्षेपक की डिफ़ॉल्ट सारणी खेमराज पृ.24 की है** (`KSEPAKA_KHEMRAJ`);
MLBD पृ.20 की श्लोक-सारणी `kshepakaFrom('shloka', …)` से मिलती है।

## पुस्तक का पन्ना-नियम
433 पन्ने, सब स्कैन, कोई टेक्स्ट-लेयर नहीं। **PDF पन्ना = मुद्रित पन्ना + 87।**
हर नियम पन्ना देखकर लिखा जाता है; जो नहीं पढ़ा, वह नहीं लिखा जाता।

## चलाना
```
npm test            # node --test tests/
```
