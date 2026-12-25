# nasven-astrology — ग्रहलाघव गणना-इंजन

गणेशदैवज्ञकृत **ग्रहलाघव**, पण्डित रामस्वरूप भारद्वाज टीका, खेमराज श्रीकृष्णदास की 1925 की 232-पृष्ठ प्रति पर आधारित गणना-इंजन। प्रत्येक गणना का प्रमाण इसी प्रति से, स्वतंत्र उदाहरण और परीक्षण सहित। आधुनिक ephemeris/स्थिरांक का विकल्प नहीं। [अनिवार्य नियम](rules/GRHALAGHAVA-ONLY.md)।

## वर्तमान स्रोत-साक्ष्य और शेष काम

मूल ग्रंथ के **16 अधिकार**, मुद्रित पृ.1–211 (PDF 17–227); अनुक्रमणिका PDF12–16। [अधिकारवार साक्ष्य, परीक्षण, और शेष कार्य](docs/khemraj-source-coverage.md) वर्तमान chapter-level audit है। मूल पुस्तक के अंत तक पढ़ना और कुछ स्रोत उदाहरण सफल होना पूर्ण दिनांक-आधारित API होने का प्रमाण नहीं है।

- काशी का मध्यम रवि/चन्द्र से स्पष्ट रवि/चन्द्र, गति और पंचाङ्ग का [संयुक्त प्रमाण](docs/45-khemraj-kashi-chain.md)।
- पाँच तारा ग्रह की [मूल सारणी](docs/40-khemraj-panchatara-table.md), [केन्द्र](docs/41-khemraj-inner-centers.md) और [गति](docs/42-khemraj-tara-gati-events.md) के मुद्रित उदाहरण।
- [लग्न](docs/khemraj-lagna-chain.md), [अयनांश](docs/khemraj-ayanamsha-api.md), [सूर्योदय/अस्त](docs/khemraj-rise-set-api.md) के source-input आधारित JS प्रवेश-बिंदु। [स्रोत दिवस नवग्रह-पंचांग](docs/khemraj-source-day-api.md) और [इष्टकालीन नवग्रह, पंचांग, लग्न](docs/khemraj-ishta-day-api.md) के संयुक्त गणना प्रवेश-बिंदु भी हैं। [दिया हुआ स्रोत अहर्गण/चक्र](docs/khemraj-source-count-day-api.md) से भी इन्हें चला सकते हैं। Gregorian तारीख/स्थानीय घड़ी का स्वतः रूपांतरण, सभी ग्रहों का एक सत्यापित civil instant और दिन के चन्द्र उदय-अस्त की स्वतंत्र पुष्टि बाकी है।

## एकीकृत गणना API

src/api/khemraj.mjs से 67 स्पष्ट source-only JavaScript functions उपलब्ध हैं; [प्रयोग के उदाहरण और सीमा](docs/khemraj-source-api-index.md)। यह HTTP सेवा अथवा Gregorian जन्मसमय का सत्यापित solver नहीं है।

निजी Node.js package `nasven-ganita` का default entry वही source-only facade है। Consumer में परीक्षणित Git commit की स्थानीय checkout को file dependency (उदा. `file:./lib/astrology`) से जोड़कर `import { sourceDayKhemraj } from "nasven-ganita";` कर सकते हैं। यह npm पर प्रकाशित package नहीं है। Gregorian adapter अलग प्रयोगात्मक API है; package root में वह उपलब्ध नहीं है। पुराने explicit path imports अपरिवर्तित हैं। [स्थापना और परीक्षण-सीमा](docs/khemraj-source-api-index.md)।

अलग [ग्रह-संबंध utility](docs/graha-relation-search.md) से स्वतंत्र दिए अहर्गण/इष्ट पर अंश व राशि तुलना तथा sampled कालांतर खोज करें। यह Director की सामान्य गणितीय तुलना है, नया ग्रंथ-सूत्र या फलादेश नहीं।

## ऐतिहासिक v1 सूची (वर्तमान स्रोत कवरेज नहीं)

नीचे केवल पुराने CSV की पंक्तियों की गणना है, सत्यापित 1925 implementation count नहीं। पुरानी सूची में अलग संस्करण के पृष्ठ और अब अप्रचलित स्थितियाँ हैं; इन्हें वर्तमान ग्रंथ-प्रमाण के रूप में प्रयोग न करें।

| स्थिति | संख्या | पुराने CSV का लेबल |
|---|---|---|
| IMPLEMENTED | 44 | ऐतिहासिक |
| PARTIAL | 10 | ऐतिहासिक |
| PLANNED | 38 | ऐतिहासिक |

कुल 92 फंक्शन उस ऐतिहासिक सूची में; वर्तमान अधिकारों की संख्या 16 है।

## फ़ोल्डर
- [वर्तमान पुस्तक-नक्शा](docs/00-book-map.md) और [स्रोत-साक्ष्य](docs/khemraj-source-coverage.md)।
- [docs/01-functions.md](docs/01-functions.md), [docs/functions.csv](docs/functions.csv) — ऐतिहासिक inventory, पुनः स्रोत-सत्यापन शेष।
- [docs/02-status-and-method.md](docs/02-status-and-method.md) — स्थिति और प्रमाण का तरीका।
- `src/` — गणना; `tests/` — परीक्षण, source fixtures व legacy compatibility; `src/api/` — कुछ नए स्रोत-आधारित JS प्रवेश-बिंदु।

## पुस्तक-पृष्ठ नियम

[मूल 232-पृष्ठ स्कैन](https://archive.org/details/grah-laghav-1925-khemraj-publications)। एक-आधारित PDF पृष्ठ = मुद्रित पृष्ठ + 16; Archive viewer का n-index = PDF पृष्ठ − 1। पुराने संस्करण का +87 नियम इस प्रति पर लागू नहीं है।

## चलाना
```
npm test            # node --test tests/
```
