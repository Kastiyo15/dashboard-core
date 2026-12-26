// Produce an exact-version, self-contained directory for copying into an app's vendor/ folder.
import {cp,mkdir,readFile,writeFile,rm,readdir} from 'node:fs/promises';
import {join} from 'node:path';
const root=new URL('../',import.meta.url);
const pkg=JSON.parse(await readFile(new URL('package.json',root),'utf8'));
const target=new URL('dist/dashboard-core-'+pkg.version+'/',root);
await rm(target,{recursive:true,force:true});await mkdir(target,{recursive:true});
for(const path of ['css','js','schemas','API.md','STANDARDS.md','CHANGELOG.md'])await cp(new URL(path,root),new URL(path,target),{recursive:true});
await writeFile(new URL('version.json',target),JSON.stringify({name:pkg.name,version:pkg.version,contractVersion:1},null,2)+'\n');
console.log('Vendor distribution:',target.pathname);
