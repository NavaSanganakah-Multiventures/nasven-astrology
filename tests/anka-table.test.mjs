// अङ्क-सारणी विधि — ग्रहलाघव 1925 पृ.51–52
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { phalaFromAnkaTable, phalaFromTable, phalaFromTable180, SHIGHRA_ANKA } from '../src/madhyamadhikara/anka-table.mjs';

const MARS_MANDA = [0, 29, 57, 85, 109, 124, 130];   // पृ.52 — "यह भौमके मन्दांक हैं"

test('केन्द्र ०° पर फल ०, केन्द्र ९०° पर अधिकतम १३.०°', () => {
  assert.equal(phalaFromAnkaTable(0, MARS_MANDA).phala, 0);
  assert.ok(Math.abs(phalaFromAnkaTable(90, MARS_MANDA).phala - 13.0) < 1e-9);
});

test('१५° के अंतराल पर सारणी के अङ्क सीधे मिलते हैं (कोई अंतर्वेशन नहीं)', () => {
  for (let i = 0; i < MARS_MANDA.length; i++) {
    const r = phalaFromAnkaTable(i * 15, MARS_MANDA);
    assert.ok(Math.abs(r.phala - MARS_MANDA[i] / 10) < 1e-9, `${i * 15}°: ${r.phala}`);
  }
});

test('बीच का मान रैखिक है — ७.५° पर ० और २९ का मध्य (१.४५°)', () => {
  const r = phalaFromAnkaTable(7.5, MARS_MANDA);
  assert.ok(Math.abs(r.phala - 1.45) < 1e-9, String(r.phala));
});

test('चिह्न: मेषादि (०–१८०°) धन, तुलादि (१८०–३६०°) ऋण', () => {
  assert.equal(phalaFromAnkaTable(45, MARS_MANDA).sign, 1);
  assert.equal(phalaFromAnkaTable(200, MARS_MANDA).sign, -1);
});

test('केन्द्र १८०° के पार भुज उलटी चलती है (पुस्तक: १२ राशि में से घटाओ)', () => {
  const a = phalaFromAnkaTable(30, MARS_MANDA).phala;      // भुज ३०
  const b = phalaFromAnkaTable(150, MARS_MANDA).phala;     // भुज ३० (१८०−१५०)
  assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);
});

test('सुरक्षा — छोटी सारणी पर स्पष्ट त्रुटि', () => {
  assert.throws(() => phalaFromAnkaTable(10, [5]), /सात मान/);
});

test('सात से अधिक मानों वाली सारणी स्पष्ट रूप से अस्वीकार होती है (चुपचाप अनदेखी नहीं)', () => {
  const thirteen = [0, 58, 117, 174, 228, 279, 325, 365, 393, 400, 368, 300, 200];
  assert.throws(() => phalaFromAnkaTable(45, thirteen), /सात मान/);
});

test('अमान्य केन्द्र (NaN / अपरिमित) पर स्पष्ट त्रुटि', () => {
  const tbl = [0, 29, 57, 85, 109, 124, 130];
  assert.throws(() => phalaFromAnkaTable(NaN, tbl), /अमान्य केन्द्र/);
  assert.throws(() => phalaFromAnkaTable(Infinity, tbl), /अमान्य केन्द्र/);
});

test('सारणी में ऋणात्मक या असंख्य मान पर स्पष्ट त्रुटि', () => {
  assert.throws(() => phalaFromAnkaTable(10, [0, -5, 57, 85, 109, 124, 130]), /अमान्य अङ्क/);
  assert.throws(() => phalaFromAnkaTable(10, [0, NaN, 57, 85, 109, 124, 130]), /अमान्य अङ्क/);
});

// --- सामान्य सारणी (चरण चुनने योग्य) — शीघ्र की सारणियाँ १०° के चरण पर होती हैं ---
test('१०° चरण की सारणी (०°–९०° के १० मान) ठीक चलती है', () => {
  const t10 = [0, 58, 117, 174, 228, 279, 325, 365, 393, 400];
  assert.equal(t10.length, 10);
  assert.ok(Math.abs(phalaFromTable(0, t10, 10).phala) < 1e-9);
  assert.ok(Math.abs(phalaFromTable(90, t10, 10).phala - 40.0) < 1e-9);      // ४००/१०
  assert.ok(Math.abs(phalaFromTable(5, t10, 10).phala - 2.9) < 1e-9);        // ० व ५८ का मध्य
});

test('चरण के अनुसार मानों की संख्या जाँची जाती है (१५° पर सात, १०° पर दस)', () => {
  const t10 = [0, 58, 117, 174, 228, 279, 325, 365, 393, 400];
  assert.throws(() => phalaFromTable(30, t10, 15), /सात मान|7 मान/);
  assert.throws(() => phalaFromTable(30, [0, 29, 57, 85, 109, 124, 130], 10), /मान चाहिए/);
});

test('सामान्य सारणी भी चिह्न का नियम मानती है (मेषादि धन, तुलादि ऋण)', () => {
  const t10 = [0, 58, 117, 174, 228, 279, 325, 365, 393, 400];
  assert.equal(phalaFromTable(45, t10, 10).sign, 1);
  assert.equal(phalaFromTable(225, t10, 10).sign, -1);
});

test('जो चरण ९०° को पूरा नहीं बाँटता, वह स्पष्ट रूप से अस्वीकार होता है (७° जैसा)', () => {
  // ९० ÷ ७ = १२.८६ — यह चरण सारणी के अंतिम मान को अर्थहीन बना देता है
  assert.throws(() => phalaFromTable(30, new Array(14).fill(10), 7), /पूरा नहीं बाँटता/);
});

test('मान्य चरण (१५°, १०°, ५°) सही संख्या माँगते हैं', () => {
  assert.equal(90 / 15 + 1, 7);
  assert.equal(90 / 10 + 1, 10);
  assert.equal(90 / 5 + 1, 19);
  assert.ok(Math.abs(phalaFromTable(45, new Array(19).fill(100), 5).phala - 10) < 1e-9);   // १००/१०
});

// --- ०°–१८०° वाली शीघ्र-सारणियाँ (स्वीकृत पुस्तक पृ.32–35) ---
test('पाँचों शीघ्र-सारणियाँ पृ.32–35 के श्लोक व कोष्ठक से — १३ खाने, ०°–१८०°', () => {
  for (const [p, t] of Object.entries(SHIGHRA_ANKA)) {
    assert.equal(t.length, 13, p);
    assert.equal(t[0], 0, `${p}: पहला ०`);
    assert.equal(t[12], 0, `${p}: अंतिम ०`);
    assert.ok(Math.max(...t) > 0, p);
  }
});

test('सारणियों के शिखर पुस्तक जैसे: मङ्गल ४०.०°, बुध २१.२°, गुरु १०.८°, शुक्र ४६.१°, शनि ५.७°', () => {
  const peak = p => Math.max(...SHIGHRA_ANKA[p]) / 10;
  assert.equal(peak('mangala'), 40.0);
  assert.equal(peak('budha'), 21.2);
  assert.equal(peak('guru'), 10.8);
  assert.equal(peak('shukra'), 46.1);
  assert.equal(peak('shani'), 5.7);
});

test('१८०° सारणी: केन्द्र ०° पर ०, बीच (९०°) पर अधिकतम, १८०° पर फिर ०', () => {
  const t = SHIGHRA_ANKA.shani;
  assert.ok(Math.abs(phalaFromTable180(0, t).phala) < 1e-9);
  assert.ok(Math.abs(phalaFromTable180(180, t).phala) < 1e-9);   // -० आ सकता है, इसलिए परिमाण से जाँच
  // १२ मानों की सारणी → चरण १८०/११ = १६.३६°; छठा खाना (९८.१८°) पर ५७ अङ्क = ५.७°
  const mid = phalaFromTable180(90, t);          // १३ खाने → चरण १५°, ९०° = छठा खाना
  assert.ok(Math.abs(mid.phala - 5.7) < 1e-9, String(mid.phala));
});

test('१८०° सारणी: १८०° के पार केन्द्र उलटकर वही फल देता है, पर चिह्न ऋण', () => {
  const t = SHIGHRA_ANKA.shani;
  const a = phalaFromTable180(45, t), b = phalaFromTable180(315, t);
  assert.ok(Math.abs(a.phala - b.phala) < 1e-9);
  assert.equal(a.sign, 1);
  assert.equal(b.sign, -1);
});
