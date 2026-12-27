#!/usr/bin/env node
/**
 * Deterministic manifest builder & verifier for nasven-astrology tradition data packs.
 *
 * Modes:
 *   node scripts/build-manifest.mjs                -> writes manifest.json
 *   node scripts/build-manifest.mjs --verify       -> exits non-zero if manifest.json drifts
 *   node scripts/build-manifest.mjs --sync-drik-to <dir> -> copies verified drik files + manifest
 */
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = join(root, 'manifest.json');

const TRADITION_META = [
  { id: 'grahalaghava', name: 'Graha Laghava (Ganesha Daivajna, Khemraj 1925)', status: 'ACTIVE', dir: 'src' },
  { id: 'drik', name: 'Drik (Modern Sidereal / Lahiri)', status: 'ACTIVE', dataDir: 'traditions/drik/data' },
  { id: 'surya-siddhanta', name: 'Surya Siddhanta', status: 'PLANNED', dataDir: 'traditions/surya-siddhanta/data' },
  { id: 'bhaskara', name: 'Bhaskaracharya (Siddhanta Shiromani / Karanakutuhala)', status: 'PLANNED', dataDir: 'traditions/bhaskara/data' },
];

function sha256File(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

function collectFiles(absDir) {
  if (!existsSync(absDir)) return [];
  const results = [];
  for (const name of readdirSync(absDir).sort()) {
    const full = join(absDir, name);
    const st = statSync(full);
    if (st.isDirectory()) results.push(...collectFiles(full));
    else {
      const rel = relative(root, full).replace(/\\/g, '/');
      results.push({ path: rel, name, bytes: st.size, sha256: sha256File(full) });
    }
  }
  return results;
}

export function buildManifest() {
  const traditions = {};
  const digest = createHash('sha256');
  for (const meta of TRADITION_META) {
    const files = meta.dataDir ? collectFiles(join(root, meta.dataDir)) : [];
    traditions[meta.id] = {
      name: meta.name,
      status: meta.status,
      ...(meta.dir ? { source_dir: meta.dir } : {}),
      ...(meta.dataDir ? { data_dir: meta.dataDir } : {}),
      files,
    };
    digest.update(`${meta.id}:${meta.status}\n`);
    for (const f of files) digest.update(`${f.path}:${f.bytes}:${f.sha256}\n`);
  }
  const packVersion = `1.0.0+${digest.digest('hex').slice(0, 12)}`;
  return {
    schema_version: 1,
    repository: 'NavaSanganakah-Multiventures/nasven-astrology',
    pack_version: packVersion,
    isolation_policy: 'Each tradition lives in an isolated directory; traditions/drik must never be imported by Graha Laghava (src/).',
    traditions,
  };
}

const args = process.argv.slice(2);
const expected = `${JSON.stringify(buildManifest(), null, 2)}\n`;

if (args.includes('--verify')) {
  if (!existsSync(manifestPath)) {
    console.error('FAIL: manifest.json missing. Run: node scripts/build-manifest.mjs');
    process.exit(1);
  }
  const actual = readFileSync(manifestPath, 'utf8').replace(/\r\n/g, '\n');
  if (actual !== expected) {
    console.error('FAIL: manifest.json is out of sync with tradition data packs. Run: node scripts/build-manifest.mjs');
    process.exit(1);
  }
  console.log('manifest verify: OK');
} else if (args[0] === '--sync-drik-to') {
  const targetDir = args[1] ? resolve(args[1]) : '';
  if (!targetDir) {
    console.error('Usage: node scripts/build-manifest.mjs --sync-drik-to <target-dir>');
    process.exit(1);
  }
  const manifest = buildManifest();
  mkdirSync(targetDir, { recursive: true });
  for (const f of manifest.traditions.drik.files) {
    const srcFile = join(root, f.path);
    const dstFile = join(targetDir, f.name);
    copyFileSync(srcFile, dstFile);
    if (sha256File(dstFile) !== f.sha256) {
      throw new Error(`Checksum mismatch after copying ${f.path}`);
    }
  }
  writeFileSync(join(targetDir, 'manifest.json'), expected, 'utf8');
  console.log(`Synced ${manifest.traditions.drik.files.length} drik file(s) + manifest.json (${manifest.pack_version}) to ${targetDir}`);
} else {
  writeFileSync(manifestPath, expected, 'utf8');
  console.log('Wrote manifest.json');
}
