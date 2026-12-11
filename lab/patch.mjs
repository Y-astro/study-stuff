import {readFileSync,writeFileSync} from 'node:fs';
const path='public/index.html';
let html=readFileSync(path,'utf8');
const fragment=readFileSync('lab/fragment.html','utf8')+"<style id=\"lab-dashboard-refinement\">@media(min-width:701px) and (max-width:979px){.sleeves>.card{flex-basis:calc((100% - 24px)/2)!important}}@media(min-width:980px) and (max-width:1399px){.sleeves>.card{flex-basis:calc((100% - 48px)/3)!important;max-width:360px}}@media(min-width:1400px){.sleeves>.card .txt h3{font-size:22px;overflow-wrap:normal;word-break:normal}}</style>";
function once(needle,replacement){if(html.split(needle).length!==2)throw Error('Unexpected base anchor: '+needle);html=html.replace(needle,()=>replacement)}
once('<button data-go="pyqs">5 · PYQs</button>','<button data-go="pyqs">5 · PYQs</button><button data-go="lab">6 · Lab</button>');
const start=html.indexOf('<button class="card" data-go="pyqs"');const end=html.indexOf('</button>',start)+9;if(start<0||end<9)throw Error('Dashboard card not found');
let card=html.slice(start,end).replace('data-go="pyqs"','data-go="lab"').replaceAll('pyqsleeve','labsleeve').replaceAll('#c6e66b','#f4b860').replaceAll('198,230,107','244,184,96').replace('#28391b','#422917').replace('#566b27,#202e22 62%,#101822','#8c5727,#35211a 62%,#17131b').replace('ARCHIVE · OS ATLAS ·','OS LAB · CODE ·').replace('12 exam papers','26 course programs').replace('>05<','>06<').replace('Exam archive','Hands-on').replace('Previous year questions','Programming Lab').replace('178 original questions with full solutions, diagrams and exam-paper filters.','Original C code, execution traces, experiments and Linux compile commands.');
html=html.slice(0,end)+card+html.slice(end);
once('</main>',fragment+'</main>');
html=html.replace("'5':'pyqs'","'5':'pyqs','6':'lab'");
writeFileSync(path,html);
console.log('Programming Lab integrated: 26 original listings + setup activity');
