# पुराने छह TODO का मूल 1925 स्रोत-साक्ष्य audit

स्वीकृत 232-पृष्ठ [ग्रंथ](https://archive.org/details/grah-laghav-1925-khemraj-publications), मुद्रित पृ.3–13 (PDF19–29)। प्रत्यक्ष पृ.3–6 (अहर्गण), 7–9 (ध्रुव/क्षेपक), 10–12 (रवि/चन्द्र), 13 (राहु) के प्रमाण से पुराने failing placeholders और गलत page locators का पुनर्वर्गीकरण। ये परिवर्तन परीक्षण/दस्तावेज़ में हैं; पुराने गणना/API को नई पद्धति से चुपचाप नहीं बदला।

| पुराना TODO | पहले की समस्या/संख्या | स्वीकृत स्रोत और नया परीक्षण | शेष सीमा |
|---|---|---|---|
| dhruva: Rahu ×8 | पुराने पृ.28 में 8।23।40 दावा | मूल पृ.13 (PDF29) स्पष्ट 8।22।40।0, पूर्ण चक्र गुणन से वही। | पुराना incompatible दावा स्रोत नहीं। |
| dhruva: Moon ×41 | MLBD पृ.30 में 5।14।23।31 दावा | मूल पृ.12 (PDF28) ध्रुव×8 =1।0।9।28; ×41=5।4।33।31 शुद्ध arithmetic regression। | MLBD पाठ को सत्यापित नहीं माना, 41-चक्र नया printed example नहीं। |
| chandra-sadhana: old Moon | 9।21।53।36 − 5।14।23।31 + 1।11।19।6 = 4।18।26।55 का पुराना असंगत उदाहरण | मूल पृ.12: 8।1।13।52 −1।0।9।28 +11।19।6।0 =6।20।10।24। Source input से पुराने चन्द्र-साधना helper के चरण सटीक। | अलग संस्करण के असंगत अंकों को ठीक किया हुआ नहीं बताया। |
| chandra: 3328 | पुराना अंतिम 43851°53′36″ दावा, TODO ने 43850°53′36″ मान लिया | वास्तविक वर्तमान legacy-compatible helper 43850°53′53″; मूल पृ.12 अहर्गण1521 का स्वतंत्र exact source test बना रहता है। | 3328 का पुराना पन्ना वर्तमान प्रति का प्रमाण नहीं; इस regression से आधुनिक accuracy नहीं। |
| ahargana: weekday | पुराने selector से 1555 Friday आदि नहीं मिलते | मूल पृ.4 Monday=0; पृ.5–6 में 1095 शुक्रवार, 266 शनिवार। नया `aharganaKhemraj` है; पुराना selector regression स्पष्ट बुध/गुरु/रवि लौटाता है। | legacy selector अब भी source weekday नहीं; consumer migration अलग। 1574 का पुराना अलग संस्करण fixture वर्तमान प्रति से प्रमाणित नहीं। |
| madhyama: placeholder | daily-gati product में उदाहरण अनुपस्थित | मूल पृ.10–11 का division path 1।4।13।42। छपी rounded 59;8 गति का legacy गुणन 1।4।9।20, अन्तर 262 विकला। दोनों अलग test। | caller-supplied गति वाला legacy `madhyamaGraha` PARTIAL; उसे मूल भाग-विधि की जगह नहीं लें। |

अतिरिक्त correction: मूल पृ.12–13 में चन्द्रोच्च का जन्म मान 5।19।21।43 और अंतिम गणित 10।14।54।43 है; छपा अंतिम 43।54 उलटा है। पहले मिश्रित अंकों को दस कला tolerance से source का समान परिणाम कहा गया था; अब exact source arithmetic test और छपी असंगति अलग। ध्रुव/क्षेपक tables के PDF vs मुद्रित locators भी स्पष्ट हैं।

इन पुराने असत्यापित assertions को source और compatibility के अलग सत्यापित tests से बदला गया है; **शून्य TODO का अर्थ whole-engine complete नहीं है।** Gregorian→lunar coordinates/अहर्गण, local sunrise/instantaneous ग्रह, source-versus-legacy API migration, अस्पष्ट source cases और पूरी chapter/consumer orchestration अभी स्वतंत्र प्रमाण माँगते हैं।
