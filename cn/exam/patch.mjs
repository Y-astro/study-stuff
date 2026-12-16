import {readFileSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {papers,topics} from '../pyqs/data-a.mjs';
import '../pyqs/data-b.mjs';
import '../pyqs/data-c.mjs';
const path='public/index.html';let html=readFileSync(path,'utf8');
const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const assert=(x,m)=>{if(!x)throw Error('CN exam: '+m)};
const order=['jul25-combined','jul25-legacy','may25-set1','may25-set2','may25-legacy','jul25-standalone','dec25','may24-set1','may24-set2','may24-legacy','dec24'];
papers.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
const lessons=JSON.parse(readFileSync('audit/learn.json','utf8')).flatMap((rows,u)=>rows.map(([pages,title,q,a],i)=>({id:'CN'+(u+1)+'L'+String(i+1).padStart(2,'0'),unit:u+1,title,pages,q,a})));
const currentKeys=new Map();
const bank=papers.flatMap(p=>p.rows.map(q=>{const [u,l,t]=topics[q.topic];const id='CN-PYQ-'+p.id+'-'+q.q.replace('.','');currentKeys.set(id,JSON.stringify([u,q.marks,q.topic,q.prompt,q.figure]));return {id,paper:p.id,number:q.q,group:Number(q.q.split('.')[0]),marks:q.marks,unit:u,lesson:'CN'+u+'L'+String(l).padStart(2,'0'),topic:t,warning:q.warning||'',missingFigure:/missing graph/i.test(q.warning||''),codeRequired:['tcpcode','udpcode'].includes(q.topic)}}));
const groups=Array.from({length:4},(_,i)=>papers.map(p=>bank.filter(q=>q.paper===p.id&&q.group===i+1)).filter(qs=>qs.reduce((s,q)=>s+q.marks,0)===25&&!qs.some(q=>q.missingFigure)).map(qs=>({paper:qs[0].paper,ids:qs.map(q=>q.id)})));
assert(bank.length===173&&papers.length===11&&lessons.length===70,'source inventories');assert(bank.reduce((s,q)=>s+q.marks,0)===1100,'marks');assert(groups.every(a=>a.length),'mock groups');assert(new Set(bank.map(q=>q.id)).size===173,'unique questions');
for(const q of bank)assert(html.includes('id="'+q.id+'"')&&lessons.some(l=>l.id===q.lesson),'unresolved '+q.id);
for(const l of lessons)assert(html.includes('id="'+l.id+'"'),'lesson '+l.id);
// Current ESA groups by current syllabus unit, not the historical paper’s question order.
// Different archive IDs can refer to the same prompt and figure. Keep the
// first eligible occurrence for new Current ESA mocks only.
const seenCurrentKeys=new Set();
const eligible=Array.from({length:4},(_,i)=>bank.filter(q=>{
  if(q.unit!==i+1||q.codeRequired||q.missingFigure)return false;
  const key=currentKeys.get(q.id);
  if(seenCurrentKeys.has(key))return false;
  seenCurrentKeys.add(key);return true;
}));
function canMake25(pool){let sums=new Set([0]);for(const q of pool)for(const n of [...sums])if(n+q.marks<=25)sums.add(n+q.marks);return sums.has(25)}
assert(eligible.every(canMake25),'exact 25-mark current-unit pools');
assert(bank.filter(q=>q.codeRequired).length===2,'historical code requirements');
const data={bank,lessons,groups,currentPools:eligible.map(qs=>qs.map(q=>q.id)),papers:papers.map(p=>({id:p.id,title:p.title,code:p.code,range:p.range}))};
const fragment='<nav class="ce-nav" aria-label="Exam centre tools">'+[['blueprint','Blueprint'],['mock','Mock ESA'],['recall','Active recall'],['history','Attempts & weak topics']].map(([k,t],i)=>'<button type="button" class="ce-btn" data-ce-tab="'+k+'" aria-pressed="'+(i===0)+'">'+E(t)+'</button>').join('')+'</nav><div id="ce-content" class="ce-content"></div>';
const anchor='<p>Reserved for OS-style exam preparation, timed practice and self-assessment.</p></div></div></section>';
assert(html.split(anchor).length===2,'placeholder anchor');html=html.replace(anchor,()=>'<p>Prepare, attempt, evaluate and improve. Based on 11 archived ESA papers and the current four-unit CN syllabus.</p></div>'+fragment+'</div></section>');
const start=html.indexOf('<button class="card" data-go="formulas"'),end=html.indexOf('</button>',start)+9;assert(start>=0&&end>=9,'home anchor');
let home=html.slice(start,end).replace('data-go="formulas"','data-go="exam"').replaceAll('glilac','gcnexam').replaceAll('slilac','scnexam').replaceAll('plilac','pcnexam').replaceAll('#b9a2ff','#f38ea6').replaceAll('185,162,255','243,142,166').replace('#26184a','#412333').replace('#4b3591,#150d2b','#873958,#17131b').replace(/Liner notes/gi,'Exam prep').replace(/Formula sheet/gi,'Exam Centre').replace(/\d+ formula cards/,'11 ESA papers · mock exams').replace('>04<','>07<').replace('LINER NOTES · CN ·','ESA · EXAM ·').replace('Offline formulas with assumptions and links to theory.','Timed mocks, historical frequency, active recall and self-assessment.');
const pqStart=html.indexOf('<button class="card" data-go="pyqs"'),after=pqStart<0?end:html.indexOf('</button>',pqStart)+9;html=html.slice(0,after)+home+html.slice(after);
const css=readFileSync('exam/style.css','utf8'),ui=readFileSync('exam/ui.js','utf8'),js='(function(){const DATA='+JSON.stringify(data).replace(/</g,'\\u003c')+';\n'+ui+'\n})();';new Script(js);
html=html.replace('</head>',()=>'<style id="cn-exam-css">'+css+'</style></head>');
html=html.replace('</body>',()=>'<script id="cn-exam-script">'+js+'</script></body>');
assert((html.match(/class="pq-question"/g)||[]).length===173&&(html.match(/class="prob cn-num"/g)||[]).length===302,'prior content regression');
writeFileSync(path,html);console.log('CN Exam Centre: 11 papers, 173 question parts, 1100 marks, 70 lesson recall cues; mixed 25-mark group pools '+groups.map(x=>x.length).join('/')); 
