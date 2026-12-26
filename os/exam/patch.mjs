import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
const path='public/index.html';let html=readFileSync(path,'utf8');
function once(s,a,b){if(s.split(a).length!==2)throw Error('Exam anchor missing or duplicate: '+a.slice(0,100));return s.replace(a,()=>b)}
const sub=(a,b)=>html=once(html,a,b);
sub('<button data-go="playground">7 · Playground</button>','<button data-go="playground">7 · Playground</button><button data-go="exam">8 · Exam</button>');
const start=html.indexOf('<button class="card" data-go="playground"'),end=html.indexOf('</button>',start)+9;if(start<0||end<9)throw Error('Missing Playground card');
let card=html.slice(start,end).replace('data-go="playground"','data-go="exam"').replaceAll('playgroundsleeve','examsleeve').replaceAll('#69d9ce','#f38ea6').replaceAll('105,217,206','243,142,166').replace('#163837','#412333').replace('#286e78,#1b2f40 62%,#151525','#873958,#3b213c 62%,#17131b').replace('PLAY · OS ATLAS ·','ESA · EXAM ·').replace('21 policies & simulations','12 papers · mock exams').replace('>07<','>08<').replace('Interactive','Exam prep').replace('OS Playground','Exam Centre').replace('Run algorithms on your inputs, compare results and experiment with editable JavaScript.','Timed papers, historical topic frequencies, active recall and self-assessment.');
html=html.slice(0,end)+card+html.slice(end);
sub("'7':'playground'","'7':'playground','8':'exam'");
sub('</main>',readFileSync('exam/fragment.html','utf8')+'</main>');
writeFileSync(path,html);
const p='public/progress/ui.js';let js=readFileSync(p,'utf8');js=once(js,"playground:'Playground'}","playground:'Playground',exam:'Exam Centre'}");
js=once(js,"if(!ready||changingProfile||!valid(n)||n==='home')return;","if(!ready||changingProfile||!valid(n)||n==='home'||n==='exam')return;");
js=once(js,"|lab|playground)$/.test(k)||/^ui", "|lab|playground|exam)$/.test(k)||/^ui");
js=once(js,"['route','lastStudy','playground','legacy.osatlas", "['route','lastStudy','playground','exam','examHistory','recall','advanced','theme','legacy.osatlas");
writeFileSync(p,js);
mkdirSync('public/exam',{recursive:true});for(const file of ['data.js','tools.js','ui.js','style.css'])copyFileSync('exam/'+file,'public/exam/'+file);
console.log('Exam Centre integrated: 178 tagged PYQs, 115 recall cues, 7 additional tools, 15 presets, search, print and light mode');
