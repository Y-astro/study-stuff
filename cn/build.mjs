import {readFileSync,readdirSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const names=readdirSync('source-parts').filter(n=>/^\d{3}\.part$/.test(n)).sort();
if(names.length!==14)throw Error('Missing CN source parts');
const html=Buffer.concat(names.map(n=>readFileSync('source-parts/'+n)));
const hash=createHash('sha256').update(html).digest('hex');
if(html.length!==2046528||hash!=='3149f71be323db75adb8c11f22cf2870556b82bea6a559c0e499ec97952e1207')throw Error('CN baseline checksum mismatch: '+hash);
mkdirSync('public',{recursive:true});writeFileSync('public/index.html',html);
console.log('Verified CN baseline: '+html.length+' bytes, SHA256 '+hash);
await import('./audit/patch.mjs');
await import('./audit/numericals/patch-unit1.mjs');
await import('./audit/numericals/patch-unit2.mjs');
await import('./audit/numericals/patch-unit3.mjs');
await import('./audit/numericals/patch-unit4.mjs');
await import('./audit/patch-source-reconciliation.mjs');
await import('./reader/patch.mjs');

await import('./audit/patch-diagrams.mjs');

await import('./audit/patch-formulas.mjs');

await import('./playground/patch.mjs');

await import('./pyqs/patch.mjs');

await import('./exam/patch.mjs');
