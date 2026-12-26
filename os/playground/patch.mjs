import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
const path='public/index.html';let html=readFileSync(path,'utf8');
function once(needle,replacement){if(html.split(needle).length!==2)throw Error('Unexpected playground anchor: '+needle);html=html.replace(needle,()=>replacement)}
once('<button data-go="lab">6 · Lab</button>','<button data-go="lab">6 · Lab</button><button data-go="playground">7 · Playground</button>');
const start=html.indexOf('<button class="card" data-go="lab"');const end=html.indexOf('</button>',start)+9;
if(start<0||end<9)throw Error('Lab card anchor missing');
const card=html.slice(start,end).replace('data-go="lab"','data-go="playground"').replaceAll('labsleeve','playgroundsleeve').replaceAll('#f4b860','#69d9ce').replaceAll('244,184,96','105,217,206').replace('#422917','#163837').replace('#8c5727,#35211a 62%,#17131b','#286e78,#1b2f40 62%,#151525').replace('OS LAB · CODE ·','PLAY · OS ATLAS ·').replace('26 course programs','21 policies & simulations').replace('>06<','>07<').replace('Hands-on','Interactive').replace('Programming Lab','OS Playground').replace('Original C code, execution traces, experiments and Linux compile commands.','Run algorithms on your inputs, compare results and experiment with editable JavaScript.');
html=html.slice(0,end)+card+html.slice(end);
once("'6':'lab'","'6':'lab','7':'playground'");
once('</main>',readFileSync('playground/fragment.html','utf8')+'</main>');
mkdirSync('public/playground',{recursive:true});
for(const file of ['engine.js','ui.js'])copyFileSync('playground/'+file,'public/playground/'+file);
writeFileSync(path,html);
console.log('OS Playground integrated: 6 simulation modules, 21 policies and simulations, editable JS scratchpad');
