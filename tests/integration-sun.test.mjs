// पूरी श्रृंखला की जाँच: अहर्गण → मध्यम सूर्य → मन्दकेन्द्र → मन्दफल → स्पष्ट सूर्य
// और उसकी तुलना आधुनिक ephemeris (astronomy-engine, लाहिरी अयनांश) से — यह पुस्तक का उदाहरण नहीं,
// बल्कि बाहरी प्रमाण है, इसलिए सहनशीलता ढीली रखी गई है और अंतर दर्ज किया गया है।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { madhyamaSuryaBudhaShukra } from '../src/madhyamadhikara/surya-budha-shukra.mjs';
import { sphutaRavi, mandaKendra, bhujamsha, mandaPhala } from '../src/sphutadhikara/manda.mjs';

// 15-11-2026, सूर्योदय, सुथलिया (23.9833 N, 77.0167 E) — अहर्गण ५५५७७१ (docs/03 देखें)
const AHARGANA = 555771;
const ENGINE_TRUE_SUN = 208.449;   // इंजन की निरयण (लाहिरी) स्पष्ट सूर्य-रेखांश, उसी सूर्योदय पर

const madhya = madhyamaSuryaBudhaShukra(AHARGANA).totalDeg % 360;
const sphuta = sphutaRavi(madhya);

test('श्रृंखला चलती है: अहर्गण ५५५७७१ → मध्यम सूर्य ≈ २०९.६६°', () => {
  assert.ok(Math.abs(madhya - 209.6622) < 0.01, String(madhya));
});

test('मन्दकेन्द्र ३५१.६६° → भुज ८.३४° → मन्दफल ≈ ०.३२° (ऋण)', () => {
  const k = mandaKendra(madhya);
  assert.ok(Math.abs(k.kendra - 351.6622) < 0.01, String(k.kendra));
  const b = bhujamsha(k.kendra);
  assert.ok(Math.abs(b.bhuja - 8.3378) < 0.01, String(b.bhuja));
  assert.equal(b.sign, -1);                       // तुलादि केन्द्र → ऋण
  const p = mandaPhala(b.bhuja);
  assert.ok(Math.abs(p.phala - 0.3211) < 0.01, String(p.phala));
});

test('स्पष्ट सूर्य ≈ २०९.३४°', () => {
  assert.ok(Math.abs((sphuta.totalDeg % 360) - 209.3412) < 0.01, String(sphuta.totalDeg % 360));
});

test('आधुनिक ephemeris से अंतर १.५° के भीतर (पुस्तक का उदाहरण नहीं, बाहरी प्रमाण)', () => {
  let diff = Math.abs(((sphuta.totalDeg % 360) - ENGINE_TRUE_SUN + 540) % 360 - 180);
  assert.ok(diff < 1.5, `अंतर ${diff.toFixed(3)}°`);
  // दर्ज मान: अंतर ≈ ०.८९° — यानी ५०० वर्ष पुराने करण से आज का सूर्य एक डिग्री के भीतर
});
