import {readFileSync, readdirSync, mkdirSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const names = readdirSync('source-parts').filter(n => /^\d{4}-\d{3}\.part$/.test(n)).sort();
if (names.length !== 34) throw new Error('Missing HTML source parts');
const html = Buffer.concat(names.map(n => readFileSync('source-parts/' + n)));
const hash = createHash('sha1').update('blob '+html.length+'\0').update(html).digest('hex');
if (html.length !== 6731870 || hash !== '8fef51efea0f7f05bb6906a078418486110742fb') throw new Error('Original HTML checksum mismatch: ' + hash + ' ('+html.length+' bytes)');
mkdirSync('public', {recursive:true});
writeFileSync('public/index.html', html);
console.log('Verified original OS Study Kit: '+html.length+' bytes, '+hash);
await import('./lab/patch.mjs');
{
  const path = 'public/index.html';
  const original = readFileSync(path,'utf8');
  const reader = readFileSync('lab/line-reader.html');
  if (createHash('sha1').update(reader).digest('hex') !== '8e90b7329e4eb5be413f0c3cdb2634da0ad0c8ad') throw Error('Line reader source checksum mismatch');
  if (original.split('</main>').length !== 2 || original.includes('id="line-reader-data"')) throw Error('Unexpected line reader insertion point');
  writeFileSync(path, original.replace('</main>', () => reader.toString('utf8') + '</main>'));
  console.log('Line reader integrated: 26 programs, 1256 explained source lines');
}
{
  const path = 'public/index.html';
  const original = readFileSync(path,'utf8');
  const css = readFileSync('lab/reader-wide.css','utf8');
  const start = original.indexOf('<style id="line-reader-css">');
  const end = original.indexOf('</style>',start)+8;
  if(start<0 || end<8 || original.includes('id="lab-wide-reader"')) throw Error('Unexpected reader CSS insertion point');
  writeFileSync(path,original.slice(0,end)+'<style id="lab-wide-reader">'+css+'</style>'+original.slice(end));
  console.log('Wide responsive Programming Lab reader: wrapped code, no horizontal scroll');
}
await import('./playground/patch.mjs');
await import('./progress/patch.mjs');
await import('./exam/patch.mjs');
await import('./mobile/patch.mjs');
