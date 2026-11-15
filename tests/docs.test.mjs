// दस्तावेज़ और डेटा में असंगति पकड़ने वाला टेस्ट
// (समीक्षा में पकड़ा गया था: README की तालिका 74 कहती थी और नीचे की पंक्ति 73)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// सरल, उद्धरण-सचेत CSV पंक्ति-विभाजक (फ़ील्ड में अल्पविराम आ सकते हैं)
function splitCsvLine(line) {
  const out = [];
  let cur = '', inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

const csvLines = readFileSync(join(root, 'docs/functions.csv'), 'utf8').trim().split('\n');
const header = splitCsvLine(csvLines[0]);
const statusIdx = header.indexOf('status');
const adhIdx = header.indexOf('adhikara_no');
const idIdx = header.indexOf('id');
const rows = csvLines.slice(1).map(splitCsvLine);
const count = s => rows.filter(r => r[statusIdx] === s).length;
const readme = readFileSync(join(root, 'README.md'), 'utf8');

test('README की स्थिति-तालिका docs/functions.csv से मिलती है', () => {
  for (const [label, n] of [['IMPLEMENTED', count('IMPLEMENTED')], ['PARTIAL', count('PARTIAL')], ['PLANNED', count('PLANNED')]]) {
    const m = readme.match(new RegExp(`\\| ${label} \\| (\\d+) \\|`));
    assert.ok(m, `README में ${label} पंक्ति नहीं मिली`);
    assert.equal(Number(m[1]), n, `${label}: README ${m[1]} vs CSV ${n}`);
  }
});

test('README की "कुल N फंक्शन" पंक्ति CSV की पंक्ति-संख्या से मिलती है', () => {
  const m = readme.match(/कुल (\d+) फंक्शन/);
  assert.ok(m, 'README में "कुल N फंक्शन" नहीं मिला');
  assert.equal(Number(m[1]), rows.length, `README ${m[1]} vs CSV ${rows.length}`);
});

test('CSV अधिकार के क्रम में है और id क्रम में है', () => {
  let prevAdh = 0, prevId = '';
  for (const r of rows) {
    const adh = Number(r[adhIdx]), id = r[idIdx];
    assert.ok(adh >= prevAdh, `अधिकार क्रम टूटा: ${id}`);
    if (adh === prevAdh) assert.ok(id > prevId, `id क्रम टूटा: ${id} के बाद ${prevId}`);
    prevAdh = adh; prevId = id;
  }
});
