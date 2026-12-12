// ट्रूनोड (True Node) — राहु का **वास्तविक** (osculating) बिंदु
//
// Director: "मध्यम राहु ही स्पष्ट राहु होता है… लेकिन स्पष्ट राहु के लिए ट्रूनोड करके आता है।
//             ट्रूनोड का भी गणित लिख दो।"
//
// ── सिद्धांत ───────────────────────────────────────────────────────────────
// पुस्तक (ग्रहलाघव) में राहु **मध्यम** ही है — उस पर मन्द/शीघ्र संस्कार नहीं लगता।
// इसलिए: **मध्यम राहु = स्पष्ट राहु** (पुस्तक के अनुसार) ✓
//
// पर आधुनिक पंचांग **ट्रूनोड** देते हैं, जो मध्यम से ±१°४०' तक ऊपर-नीचे हिलता है।
// वह चन्द्रमा के तात्कालिक (osculating) कक्षा-तल का पतन-बिंदु है:
//
//   h = r × v            (चन्द्र का कोणीय संवेग — स्थिति r, वेग v, भूकेन्द्रीय, क्रान्तिवृत्तीय)
//   Ω = atan2(h_x, −h_y) (आरोही पतन-बिंदु का देशांतर)
//
// इसमें चन्द्र का **वेग** चाहिए, यानी आधुनिक चन्द्र-सिद्धांत — जो पुस्तक में नहीं है।
// इसलिए यह फंक्शन पुस्तक-पथ का हिस्सा **नहीं** है; केवल तुलना/शोध के लिए।
import { normalizeDegrees } from './validate.mjs';

/**
 * ट्रूनोड — चन्द्र की स्थिति व वेग से (क्रान्तिवृत्तीय आयताकार निर्देशांक, किसी भी मात्रक में)।
 * @param {number[]} r [x,y,z] चन्द्र की स्थिति
 * @param {number[]} v [vx,vy,vz] चन्द्र का वेग
 * @returns {{nodeDeg:number, inclinationDeg:number}}
 */
export function trueNodeFromState(r, v) {
  for (const [nm, a] of Object.entries({ r, v })) {
    if (!Array.isArray(a) || a.length !== 3 || a.some((x) => typeof x !== 'number' || !Number.isFinite(x))) {
      throw new Error(`${nm} तीन परिमित संख्याओं का सरणी होना चाहिए`);
    }
  }
  const [rx, ry, rz] = r, [vx, vy, vz] = v;
  // h = r × v
  const hx = ry * vz - rz * vy;
  const hy = rz * vx - rx * vz;
  const hz = rx * vy - ry * vx;
  const hMag = Math.hypot(hx, hy, hz);
  if (hMag === 0) throw new Error('शून्य कोणीय संवेग — स्थिति व वेग समांतर हैं');
  // debug 2026-12: झुकाव ~0°/180° पर नोड ज्यामितीय रूप से अपरिभाषित है (atan2(0,0)-सा मामला) —
  // पहले 180° लौट आता था। अब स्पष्ट त्रुटि।
  if (Math.hypot(hx, hy) < 1e-12 * hMag) throw new Error('नोड अपरिभाषित — कक्षा-तल क्रान्तिवृत्त में है (झुकाव ~0°)');
  const nodeDeg = normalizeDegrees(Math.atan2(hx, -hy) * 180 / Math.PI);
  const inclinationDeg = Math.acos(Math.max(-1, Math.min(1, hz / hMag))) * 180 / Math.PI;
  return { nodeDeg, inclinationDeg, h: [hx, hy, hz] };
}

/** केतु = ट्रूनोड + १८०° */
export function trueKetu(nodeDeg) {
  if (typeof nodeDeg !== 'number' || !Number.isFinite(nodeDeg)) throw new Error(`अमान्य नोड: ${nodeDeg}`);
  return normalizeDegrees(nodeDeg + 180);
}

/** मध्यम से ट्रूनोड का अंतर — पुस्तक के अनुसार शून्य, आधुनिक पंचांग में ±१°४०' तक */
export const TRUE_NODE_AMPLITUDE_DEG = 1 + 40 / 60;
