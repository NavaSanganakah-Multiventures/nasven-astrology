// Isolation & manifest integrity guard:
// Ensures Graha Laghava (src/) never imports from traditions/drik,
// traditions/surya-siddhanta, or traditions/bhaskara, and verifies manifest.json checksums.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function walkMjs(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walkMjs(full));
    else if (name.endsWith('.mjs')) out.push(full);
  }
  return out;
}

test('Graha Laghava src/ never imports from other tradition folders', () => {
  const files = walkMjs(join(root, 'src'));
  const forbidden = /(traditions\/(drik|surya-siddhanta|bhaskara))/;
  for (const file of files) {
    const content = readFileSync(file, 'utf8');
    assert.ok(!forbidden.test(content), `Forbidden cross-tradition import in ${file}`);
  }
});

test('manifest.json matches every listed data-pack file checksum and byte size', () => {
  const manifestPath = join(root, 'manifest.json');
  assert.ok(existsSync(manifestPath), 'manifest.json must exist');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.schema_version, 1);
  assert.ok(manifest.traditions.grahalaghava, 'grahalaghava entry missing');
  assert.ok(manifest.traditions.drik, 'drik entry missing');
  assert.ok(manifest.traditions.drik.files.length >= 2, 'drik data files missing');

  for (const [id, info] of Object.entries(manifest.traditions)) {
    for (const file of info.files || []) {
      const full = join(root, file.path);
      assert.ok(existsSync(full), `${id}: missing file ${file.path}`);
      const buf = readFileSync(full);
      assert.equal(buf.length, file.bytes, `${id}: byte mismatch for ${file.path}`);
      const sha = createHash('sha256').update(buf).digest('hex');
      assert.equal(sha, file.sha256, `${id}: sha256 mismatch for ${file.path}`);
    }
  }
});
