import {readdir,readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
async function walk(dir){
 for(const e of await readdir(dir,{withFileTypes:true})){
  const p=join(dir,e.name);
  if(e.isDirectory())await walk(p);
  else if(/\.(js|mjs)$/.test(p)){
   const result=spawnSync(process.execPath,['--check',p],{stdio:'inherit'});
   if(result.status!==0)throw Error('Syntax check failed: '+p);
  }else if(p.endsWith('.json'))JSON.parse(await readFile(p,'utf8'));
 }
}
for(const d of ['js','tools','tests','schemas','examples','demo'])await walk(d);
console.log('Source and JSON syntax checks passed.');
