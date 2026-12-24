# स्पष्ट सूर्योदय-घड़ी से इष्टकाल और नवग्रह (प्रयोगात्मक API)

[मूल ग्रहलाघव, खेमराज 1925](https://archive.org/details/grah-laghav-1925-khemraj-publications) के मुद्रित पृ.24 (PDF40) का दिनमान + रात्रिमान 60 घटी है। उसी पुस्तक के पृ.57 (PDF73) में उदाहरण में **सूर्योदय से 10 घटी 30 पल** और पृ.60–61 (PDF76–77) में रात्रिकालीन 59 घटी इष्ट उदाहरण है। इस स्रोत की 60 घटी प्रति दिन व 60 पल प्रति घटी की इकाई-परंपरा में एक साधारण 24-hour clock interval को घटाकर 24 civil seconds प्रति पल से रूपांतरण किया जाता है। यह केवल समय की अंकगणितीय इकाई-बदल है, नया खगोलीय सूत्र नहीं।

```js
// From docs/
import {experimentalCivilIshtaDayKhemraj} from '../src/api/experimental-civil-ishta-day-khemraj.mjs';

const r=experimentalCivilIshtaDayKhemraj({
  dateISO:'2027-01-19',
  sunriseISO:'2027-01-19T06:00:00+05:30',
  instantISO:'2027-01-19T11:29:36+05:30',
  nextSunriseISO:'2027-01-20T05:59:30+05:30', // optional
  shaka:1948, measuredPalabha:5.75, signedYojana:-64,
  experimentalCalendar:true
});
console.log(r.ishtaGhati,r.ishtaPal,r.ishtaPala); // 13, 44, 824
console.log(r.sourceResult.grahas.shukra.dms); // { rashi:7, amsha:18, kala:28, vikala:41 }
```

समय, सूर्योदय और स्थानीय मान ऊपर केवल काल्पनिक परीक्षण inputs हैं; किसी स्थान के सत्यापित सूर्योदय अथवा जन्मक्षण नहीं।

## अनुबंध

- Caller एक स्पष्ट स्थानीय-स्रोत दिवस का Gregorian dateISO (YYYY-MM-DD), उस दिन का स्वयं स्थापित sunriseISO और इच्छित instantISO देगा। तीनों की गणना API स्वयं नहीं करती।
- दोनों timestamp YYYY-MM-DDTHH:mm[:ss[.sss]] के साथ स्पष्ट +05:30 जैसे offset अथवा Z में हों। एक ही स्थिर offset अनिवार्य है; named time zones, offset परिवर्तन, अज्ञात -00:00, leap seconds और sub-millisecond precision इस adapter में समर्थित नहीं। Offset की सीमा ±14:00 है। अवैध तारीख का अगली तारीख में स्वतः normalization नहीं होता।
- dateISO को सूर्योदय के स्थानीय label से मिलना चाहिए; target का UTC day या स्थानीय मध्यरात्रि पार करने पर उसकी तारीख नहीं लिया जाता। 19 जनवरी प्रातः 05:00 IST, UTC में 18 जनवरी होने पर भी source label 19 जनवरी ही रहता है। 20 जनवरी प्रातः 05:36, यदि caller का source sunrise 19 जनवरी 06:00 हो और अगला सूर्योदय अभी न हुआ हो, 19 जनवरी के 59 घटी इष्ट के रूप में लिया जा सकता है।
- सूर्योदय से पूर्व, या 24 clock hours (3600 पल) अथवा उससे अधिक बीतने पर अस्वीकार। वैकल्पिक nextSunriseISO अगले स्थानीय Gregorian दिन तथा उसी offset का होना चाहिए; ठीक उस समय या उसके बाद का target अस्वीकार। अनुपलब्ध होने पर nextSunriseISO property को छोड़ें अथवा JavaScript में undefined दें; JSON null या खाली string अमान्य हैं। तब पहले हो गए अगले सूर्योदय की स्वतंत्र जाँच नहीं हुई है। कोई clock interval stretch/rescale या दिन सुधार नहीं किया जाता। अगले सूर्योदय के 24 घंटे से अधिक देर वाले अंतर का शेष भी मूल source API के 3600-पल परिसर से बाहर है।
- वास्तविक clock millisecond अंतर से पूर्ण घटी, शेष (संभवतः भिन्नांश) पल निकालकर [प्रयोगात्मक तिथि-इष्ट API](khemraj-experimental-date-ishta-day.md) को एक बार भेजे जाते हैं। वही API Director-अनुमोदित 4016 आधार, स्पष्ट शक/चक्र-संगति और मूल ग्रंथ ग्रह-गणना लागू करती है। Clock adapter स्वतः शक, मापी पलभा/योजन, मध्याह्न या सूर्योदय निर्धारित नहीं करता। मूल स्रोत-पथ का चर/देशान्तर संस्कार यथावत् रहता है; दूसरी इष्ट-काल चालना या अतिरिक्त चर/देशान्तर adjustment नहीं किया जाता। मूल स्रोत चरणों में कोणीय चालना पूर्ण विकला पर काटी जाती है; clock precision ग्रहांश की उप-विकला precision नहीं।
- Result में वही तिथि API का नवग्रह, लग्न, पंचांग व provenance तथा अलग civilClock trace है। nextSunriseChecked केवल caller द्वारा दिए दूसरे sunrise की interval-जाँच बताता है, उस sunrise की खगोलीय सत्यता नहीं। provisional:true और मूल scope बने रहते हैं।

**सीमा:** ग्रहलाघव के स्वतंत्र civil-date/स्थानीय सूर्योदय/देश और चक्र mapping की पुष्टि अभी शेष है। सूर्योदय की आपूर्ति इस adapter से बाहर है। यह Gregorian तारीख, clock और स्थान से अपने-आप प्रमाणित जन्मकुंडली निकालने वाला solver नहीं है, न ही independent observed civil graha event है। कोई आधुनिक ephemeris या बाहरी astronomical values नहीं लगाये गये। Experimental source date facade और source-only facade पृथक हैं; existing entry points को नहीं बदला गया।

`tests/khemraj-experimental-civil-ishta-day.test.mjs` के tests पूर्ण/भिन्नांश elapsed पल, दिन-सीमा, स्थानीय/UTC label, clock validation, optional next sunrise और direct स्रोत-इष्ट गणना से exact equality की जाँच करते हैं। पृ.57 और पृ.61 के elapsed-time मान केवल unit-conversion tests हैं, ऐतिहासिक clock समय से नया independent golden chart नहीं।

स्पष्ट caller-supplied दैनिक सूर्योदय की लगातार शृंखला पर sampled ग्रह-संबंध खोज के लिए [civil relation adapter](khemraj-experimental-civil-graha-relations.md) उपलब्ध है। यह unsupported 3600-पल tail को स्पष्ट अस्वीकार करता है, सूर्योदय का अनुमान नहीं।
