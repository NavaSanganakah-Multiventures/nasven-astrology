#!/usr/bin/env node
/**
 * Deterministic manifest builder & verifier for nasven-astrology tradition data packs.
 *
 * Modes:
 *   node scripts/build-manifest.mjs                      -> writes manifest.json
 *   node scripts/build-manifest.mjs --verify             -> exits non-zero if manifest.json drifts
 *   node scripts/build-manifest.mjs --sync-drik-to <dir> -> verifies committed manifest, then copies drik files preserving relative paths
 */
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const root = join(dirname(__filename), '..');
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
    isolation_policy: 'Each tradition lives in an isolated directory; traditions/drik must never be imported by Graha Laghava (src/ or tests/).',
    traditions,
  };
}

function verifyCommittedManifest() {
  if (!existsSync(manifestPath)) {
    throw new Error('manifest.json missing. Run: node scripts/build-manifest.mjs');
  }
  const actualRaw = readFileSync(manifestPath, 'utf8').replace(/\r\n/g, '\n');
  const expectedRaw = `${JSON.stringify(buildManifest(), null, 2)}\n`;
  if (actualRaw !== expectedRaw) {
    throw new Error('manifest.json is out of sync with tradition data packs. Run: node scripts/build-manifest.mjs');
  }
  return { raw: actualRaw, parsed: JSON.parse(actualRaw) };
}

function runCli() {
  const args = process.argv.slice(2);
  if (args.includes('--verify')) {
    try {
      verifyCommittedManifest();
      console.log('manifest verify: OK');
    } catch (err) {
      console.error(`FAIL: ${err.message}`);
      process.exit(1);
    }
    return;
  }

  if (args[0] === '--sync-drik-to') {
    const targetDir = args[1] ? resolve(args[1]) : '';
    if (!targetDir) {
      console.error('Usage: node scripts/build-manifest.mjs --sync-drik-to <target-dir>');
      process.exit(1);
    }
    const { raw, parsed } = verifyCommittedManifest();
    const drik = parsed.traditions.drik;
    const prefix = `${drik.data_dir}/`;
    const syncedFiles = [];
    for (const f of drik.files) {
      if (!f.path.startsWith(prefix)) {
        throw new Error(`Unexpected drik path outside ${prefix}: ${f.path}`);
      }
      const relInside = f.path.slice(prefix.length);
      const srcFile = join(root, f.path);
      const dstFile = join(targetDir, relInside);
      mkdirSync(dirname(dstFile), { recursive: true });
      copyFileSync(srcFile, dstFile);
      if (sha256File(dstFile) !== f.sha256) {
        throw new Error(`Checksum mismatch after copying ${f.path}`);
      }
      syncedFiles.push({ path: relInside, bytes: f.bytes, sha256: f.sha256 });
    }
    const syncManifest = {
      schema_version: parsed.schema_version,
      repository: parsed.repository,
      pack_version: parsed.pack_version,
      tradition: 'drik',
      files: syncedFiles,
    };
    mkdirSync(targetDir, { recursive: true });
    writeFileSync(join(targetDir, 'manifest.json'), `${JSON.stringify(syncManifest, null, 2)}\n`, 'utf8');
    console.log(`Synced ${syncedFiles.length} verified drik file(s) + manifest.json (${parsed.pack_version}) to ${targetDir} (manifest bytes: ${raw.length})`);
    return;
  }

  const expected = `${JSON.stringify(buildManifest(), null, 2)}\n`;
  writeFileSync(manifestPath, expected, 'utf8');
  console.log('Wrote manifest.json');
}

if (process.argv[1] && resolve(process.argv[1]) === __filename) {
  runCli();
}
