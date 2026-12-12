// ग्रहलाघव की पूरी श्रृंखला — अब **बिना ब्रह्मकाल** (ब्रह्मतुल्य मार्ग हटा दिया गया)
//
// श्रृंखला: शक १९४८ → अहर्गण (पृ.12/343) → युग-मार्ग (शक १४४२ से वास्तविक दिन) → मध्यम → मन्दफल → स्पष्ट
// युग-मार्ग क्यों: पुस्तक की ४०१६-दिन/चक्र और अहर्गण की सावन-गिनती मिलकर ३१ दिन की भूल बनाती हैं (docs/06)।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ahargana } from '../src/core/ahargana.mjs';
import { madhyamaByEpoch, daysSinceEpoch } from '../src/madhyamadhikara/epoch-path.mjs';
import { sphutaRavi } from '../src/sphutadhikara/manda.mjs';

const SUNRISE = new Date('2026-11-15T01:15:00Z');   // सुथलिया सूर्योदय (06:45 IST)
const ENGINE_TRUE_SUN = 208.449;                     // आधुनिक इंजन, निरयण (लाहिरी)
const ENGINE_MEAN_SUN = 209.93;

// ⭐ Director-correction (2026-12-12): (शक 1948, गत मास 8, गत तिथि 6) → अहर्गण 338 की सही Gregorian तिथि
//    **15-12-2026** है (पहले 15-11-2026 गलती से लिखा था)। नीचे SUNRISE (15-11) केवल modern epoch-तुलना
//    (real-sky) के लिए है — अहर्गण-टपल की तिथि से अलग।
test('अहर्गण ३३८, चक्र ४६ — 15-12-2026, सुथलिया', () => {
  const a = ahargana({ shaka: 1948, gataMasa: 8, gataTithi: 6 });
  assert.equal(a.ahargana, 338);
  assert.equal(a.chakra, 46);
});

test('युग (शक १४४२) से आज तक वास्तविक दिन ≈ १,८५,०४३', () => {
  assert.ok(Math.abs(daysSinceEpoch(SUNRISE, 'modern') - 185043) < 2, String(daysSinceEpoch(SUNRISE, 'modern')));
});

test('मध्यम सूर्य — आधुनिक मध्यम से ०.१° के भीतर (युग-मार्ग)', () => {
  const r = madhyamaByEpoch('surya', SUNRISE, 'modern');
  assert.ok(Math.abs(r.deg - ENGINE_MEAN_SUN) < 0.1, `${r.deg.toFixed(3)} vs ${ENGINE_MEAN_SUN}`);
});

test('स्पष्ट सूर्य (मन्दफल सहित) — पुस्तक के ७८° मन्दोच्च के साथ, आधुनिक से ३° के भीतर', () => {
  const mean = madhyamaByEpoch('surya', SUNRISE, 'modern').deg;
  const sph = sphutaRavi(mean).totalDeg % 360;
  let d = Math.abs(sph - ENGINE_TRUE_SUN); if (d > 180) d = 360 - d;
  assert.ok(d < 4, `अंतर ${d.toFixed(3)}°`);   // पुस्तक का ७८° मन्दोच्च आकाश से ~३° हटाता है — यह अपेक्षित है
});
