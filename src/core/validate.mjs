// साझा इनपुट-जाँच — सारे गणना-फंक्शन एक ही परिपाटी अपनाएँ: अमान्य इनपुट पर स्पष्ट त्रुटि,
// चुपचाप NaN/Infinity नहीं। (समीक्षा-टिप्पणियों से निकला: पहले ये जाँचें दो जगह अलग-अलग थीं।)

/** परिमित संख्या की जाँच */
export function assertFinite(name, value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`${name} परिमित संख्या होनी चाहिए (मिला: ${value})`);
  }
  return value;
}

/** अऋणात्मक परिमित संख्या (अहर्गण, गति आदि) */
export function assertNonNegative(name, value) {
  assertFinite(name, value);
  if (value < 0) {
    throw new Error(`${name} अऋणात्मक होना चाहिए (मिला: ${value})`);
  }
  return value;
}

/** बूलियन — दिशा-चिह्न जैसे विकल्पों के लिए (0/1 या "true" नहीं) */
export function assertBoolean(name, value) {
  if (typeof value !== 'boolean') {
    throw new Error(`${name} बूलियन होना चाहिए (मिला: ${value})`);
  }
  return value;
}

/** धनात्मक भाजक */
export function assertDivisor(divisor) {
  assertFinite('भाजक', divisor);
  if (divisor <= 0) {
    throw new Error(`भाजक धनात्मक होना चाहिए (मिला: ${divisor})`);
  }
  return divisor;
}

/** पूर्णांक (वैकल्पिक परास) — अहर्गण जैसे गणक इनपुटों के लिए (debug 2026-12: पहले NaN/भिन्नांश चुपचाप निकल जाता था) */
export function assertInteger(name, value, { min, max } = {}) {
  assertFinite(name, value);
  if (!Number.isInteger(value)) {
    throw new Error(`${name} पूर्णांक होना चाहिए (मिला: ${value})`);
  }
  if (min !== undefined && value < min) {
    throw new Error(`${name} कम से कम ${min} होना चाहिए (मिला: ${value})`);
  }
  if (max !== undefined && value > max) {
    throw new Error(`${name} अधिक से अधिक ${max} होना चाहिए (मिला: ${value})`);
  }
  return value;
}

/** कोण को 0–360 में लाएँ (ऋणात्मक भी) */
export function normalizeDegrees(deg) {
  assertFinite('deg', deg);   // debug 2026-12: पहले Infinity→NaN, string→coercion चुपचाप चलता था
  return ((deg % 360) + 360) % 360;
}
