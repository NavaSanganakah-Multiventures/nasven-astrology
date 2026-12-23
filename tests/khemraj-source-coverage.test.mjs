import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join,resolve} from 'node:path';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const map=readFileSync(join(root,'docs/00-book-map.md'),'utf8');
const auditPath=join(root,'docs/khemraj-source-coverage.md');
const audit=readFileSync(auditPath,'utf8');
const chapterRanges=[[1,19],[19,31],[32,54],[55,83],[83,96],[97,107],[107,126],[127,132],[133,159],[159,164],[165,174],[175,178],[178,183],[183,196],[197,207],[207,211]];

test('1925 source contents PDF12–16: 16 chapter ranges and one-based page offset',()=>{
  const lines=map.split('\n');
  const start=lines.findIndex(line=>line==='| # | अधिकार | मुद्रित पृष्ठ | PDF पृष्ठ |');
  assert.ok(start>=0,'Missing source chapter table header');
  const end=lines.findIndex((line,i)=>i>start&&!line.startsWith('|'));
  const table=lines.slice(start,end<0?undefined:end).join('\n');
  const mapRows=[...table.matchAll(/^\| (\d+) \| [^|]+ \| (\d+)–(\d+) \| (\d+)–(\d+) \|$/gm)];
  const auditRows=[...audit.matchAll(/^\| (\d+) \| [^|]+ \| (\d+)–(\d+) \((\d+)–(\d+)\) \|/gm)];
  for(const rows of [mapRows,auditRows]){
    assert.equal(rows.length,16);
    assert.deepEqual(rows.map(r=>r.slice(1).map(Number)),chapterRanges.map(([a,b],i)=>[i+1,a,b,a+16,b+16]));
  }
});

test('chapter evidence map points to real local evidence and legacy TODOs',()=>{
  const localLinks=[...audit.matchAll(/\]\(([^)]+)\)/g)].map(m=>m[1]).filter(x=>!x.startsWith('https://'));
  for(const link of localLinks)assert.ok(existsSync(resolve(dirname(auditPath),link)),`Missing evidence: ${link}`);
  for(const line of audit.split('\n').filter(l=>/^\| \d+ \|/.test(l))){
    assert.ok(/\]\([^)]+\)/.test(line),`No source/test reference: ${line}`);
    assert.ok(line.split('|').length>=7,`Missing scope/limits: ${line}`);
  }
});

test('historical Markdown inventory counts stay consistent with its labelled snapshot',()=>{
  const inventory=readFileSync(join(root,'docs/01-functions.md'),'utf8');
  const rows=inventory.split('\n').filter(line=>/^\| \d+-\d+ \|/.test(line));
  const counts={IMPLEMENTED:0,PARTIAL:0,PLANNED:0};
  for(const row of rows){
    const status=row.split('|').at(-2).trim().split(' ')[0];
    assert.ok(Object.hasOwn(counts,status),`Unexpected inventory status: ${status}`);
    counts[status]++;
  }
  for(const [status,count] of Object.entries(counts)){
    assert.ok(inventory.includes(`${status} **${count}**`),`Wrong historical ${status} count`);
  }
  assert.ok(inventory.includes(`(कुल ${rows.length})`));
});
