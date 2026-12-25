import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import * as directSource from '../src/api/khemraj.mjs';

test('a separate Node consumer can import the private package source-only facade',()=>{
  const dir=mkdtempSync(join(tmpdir(),'nasven-ganita-consumer-'));
  try{
    // Simulate a consumer's locally linked dependency; no registry or network.
    const modules=join(dir,'node_modules');
    mkdirSync(modules);
    symlinkSync(fileURLToPath(new URL('../',import.meta.url)),join(modules,'nasven-ganita'),'junction');
    const script=`
      import * as api from 'nasven-ganita';
      // Existing printed Kashi source-day example; no new astronomical formula.
      const day=api.sourceDayKhemraj({shaka:1534,gataMasa:1,gataTithi:14,
        adhikaAdjustment:0,expectedVaraIndex:0,measuredPalabha:5.75,signedYojana:-64});
      console.log(JSON.stringify({exports:Object.keys(api).sort(),
        ahargana:day.day.ahargana,chakra:day.day.chakra,sun:day.grahas.surya.dms}));
    `;
    const result=JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',script],{cwd:dir,encoding:'utf8'}));
    assert.deepEqual(result.exports,Object.keys(directSource).sort());
    assert.equal(result.exports.some(name=>name.startsWith('experimental')),false);
    assert.equal(result.ahargana,1521);
    assert.equal(result.chakra,8);
    assert.deepEqual(result.sun,{rashi:1,amsha:5,kala:42,vikala:37});
  }finally{
    rmSync(dir,{recursive:true,force:true});
  }
});
