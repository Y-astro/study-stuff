import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
const path='public/index.html';const html=readFileSync(path,'utf8');
if(html.split('</body>').length!==2||html.includes('id="atlas-mobile-layout"'))throw Error('Unexpected mobile insertion point');
mkdirSync('public/mobile',{recursive:true});
for(const name of ['style.css','ui.js'])copyFileSync('mobile/'+name,'public/mobile/'+name);
writeFileSync(path,html.replace('</body>',()=>'<link id="atlas-mobile-layout" rel="stylesheet" href="/mobile/style.css"><script defer src="/mobile/ui.js"></script></body>'));
console.log('OS Atlas mobile layout integrated: phone-only responsive styling, collapsible contents and active navigation');
