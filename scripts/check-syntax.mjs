#!/usr/bin/env node
// सभी src/*.mjs का syntax-check (cross-platform) — पुराना "node --check src/core/*.mjs"
// Windows/cmd पर glob expand न होने से टूटता था (debug, 2026-12)।
import { readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const files = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.mjs')) files.push(p);
  }
}
walk(join(root, 'src'));
walk(join(root, 'tests'));
let fail = 0;
for (const f of files) {
  const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
  if (r.status !== 0) { fail++; console.error(`FAIL ${f}\n${r.stderr}`); }
}
console.log(`syntax check: ${files.length} files, ${fail} fail`);
process.exit(fail ? 1 : 0);
