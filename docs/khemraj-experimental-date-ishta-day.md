# स्वीकृत अंग्रेजी तिथि आधार और स्पष्ट स्थानीय इष्टकाल से नवग्रह

`experimentalDateIshtaDayKhemraj({dateISO,shaka,ishtaGhati,ishtaPal,measuredPalabha,signedYojana,experimentalCalendar:true})` [स्वीकृत 4016 दिन आधार](36-date-ahargana-2000.md) तथा [ज्ञात अहर्गण, चक्र और इष्टकाल का संयुक्त स्रोत API](khemraj-source-count-day-api.md) का स्पष्ट संयोजन है। मूल ग्रहलाघव ग्रह, पंचांग, अयनांश, दिनमान और लग्न गणना में परिवर्तन नहीं है। सभी नौ ग्रहों के संदर्भ, गति, स्रोत चरण और लग्न के दोनों रूप यथावत रहते हैं।

```js
// From docs/
import {experimentalDateIshtaDayKhemraj} from '../src/api/experimental-date-ishta-day-khemraj.mjs';
const r=experimentalDateIshtaDayKhemraj({
  dateISO:'2027-01-19', shaka:1948,
  ishtaGhati:13,ishtaPal:44,
  measuredPalabha:5.75,signedYojana:-64,
  experimentalCalendar:true
});
```

`dateISO` अनिवार्य `YYYY-MM-DD` UTC Gregorian calendar-day label है, न कि timezone वाला timestamp। इस string के दिन को सीधे आधार में लेते हैं; स्थानीय समय से UTC instant का परिवर्तन नहीं करते। स्थानीय जन्मतिथि देने वाला caller अपना इष्टकाल और सही दिन-लेबल स्वयं स्थापित करे। भिन्नांश पल (जैसे 44.25) यथावत् आगे जाता है, लेकिन प्रत्येक स्रोत चालना में कोणीय परिवर्तन पूर्ण विकला तक काटा जाता है; सूक्ष्म पल उप-विकला शुद्धता की गारंटी नहीं है।

यहाँ पलभा और योजन केवल उदाहरण के स्पष्ट इनपुट हैं, किसी नगर की सत्यापित माप नहीं। इष्टकाल कुल 824 पल होता है और दोबारा चर/देशान्तर जोड़कर नहीं बदला जाता। रवि-चन्द्र के मूल स्थानीय संस्कार बने रहते हैं; ताराग्रह मूल ग्रंथ संदर्भ में हैं। शक वर्ष स्पष्ट दिया जाए; चक्र मेल न खाने पर स्रोत API त्रुटि देगा, आधार या वर्ष नहीं बदलता। वार संगति कैलेंडर अंकगणित है, स्वतंत्र प्रमाण नहीं। शुक्र का मूल स्रोत मान 7।18।28।41 और गति 66।23 कला-विकला है; [पञ्चतारा तिथि API](khemraj-experimental-date-panchatara.md) से समान।

स्वीकृत तारीख आधार के प्रयोग को `provisional:true` के साथ स्रोत-मात्र facade से अलग रखा है। इससे स्वतः civil time, timezone, स्थान की पलभा/योजन अथवा एक समान स्वतंत्र प्रमाणित जन्मक्षण स्थापित नहीं होता। निजी जन्म विवरण के बिना उदाहरण परीक्षण रखे गए हैं।

जब source-day का सूर्योदय civil clock पर caller ने पहले से स्थापित कर लिया हो, तब [स्पष्ट सूर्योदय-घड़ी adapter](khemraj-experimental-civil-ishta-day.md) से इष्टकाल का अंकगणितीय रूपांतरण किया जा सकता है; स्वतः सूर्योदय साधन उसमें भी नहीं है।
