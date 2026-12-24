# स्वतंत्र दिए हुए अहर्गण/चक्र से स्रोत दिन और इष्टकाल

जब मूल पुस्तक का स्पष्ट उदाहरण स्वयं चक्र और अहर्गण देता है, उसे पृ.3–6 के lunar coordinate से दोबारा अनुमानित करना आवश्यक नहीं। उदाहरणतः [मूल खेमराज p151](https://archive.org/details/grah-laghav-1925-khemraj-publications/page/n166/mode/1up) शुक्र पूर्वास्त में मुद्रित शक1532, अहर्गण747, चक्र8, गुरुवार; चैत्र शुक्ल5 की सामान्य lunar गणना 744 और सोमवार देती है, ±1 वार संस्कार से गुरुवार नहीं बनता। मुद्रित स्रोत count अलग स्वीकार कर सत्यापन करते हैं।

- `sourceCountDayKhemraj({shaka,ahargana,chakra,expectedVaraIndex?,measuredPalabha,signedYojana})` — ज्ञात स्रोत गणक से नवग्रह, पंचांग, दिन-रात्रि और intermediate stages। चक्र शक के अनुरूप होना चाहिए। ज्ञात वार से अंतर होने पर count नहीं बदलता; त्रुटि लौटती है। वार न दिया हो तो `weekdayChecked:false`।
- `ishtaCountLuminariesKhemraj({...input,ishtaPala})` और `ishtaCountDayKhemraj({...input,ishtaPala})` — वही पूर्व p84 इष्टकाल, प80–81 पञ्चतारा और p57–61 लग्न की कड़ी, जैसा [मूल lunar-source ishta-day](khemraj-ishta-day-api.md) में। पहले से ज्ञात elapsed pala को दोबारा स्थान/चर से चालित नहीं करते; सूर्य/चन्द्र के स्वयं के मूल संस्कार यथावत्। स्रोत-reference ताराग्रह को स्वतंत्र स्थानीय civil birth instant के समान घोषित नहीं करते।
- पृ.151 source count से सूर्य11।23।32।26 व 59;00 दैनिक गति बिल्कुल मुद्रित समान। शुक्र11।13।11।47 vs मुद्रित11।13।14।29 (−2 कला42 विकला); गति74;53 vs74;54। बिना मुद्रित अन्तर को छिपाये पूरा स्रोत गणित।
- पृ.84 source count636/ch9 और 2291प इष्ट पर रवि8।0।9।26, चन्द्र1।29।36।6 और राहु7।28।23।26 मुद्रित समान; सभी नवग्रह व लग्न मौजूदा independently-derived lunar input से ठीक समान।

यह explicit count API है, न Gregorian तारीख से अहर्गण स्थापित करने का प्रमाण, न civil clock या actual-observation solver। पुराने lunar API के output और नियम नहीं बदले।
