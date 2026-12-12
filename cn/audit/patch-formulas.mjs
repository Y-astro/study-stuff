import {readFileSync,writeFileSync} from 'node:fs';
const path='public/index.html';let html=readFileSync(path,'utf8');
const count=(s,r)=>(s.match(r)||[]).length;
const additions=JSON.parse(readFileSync('audit/formula-additions.json','utf8'));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const formulaView=()=>{let m=html.match(/<section class="view"[^>]*id="v-formulas">[\s\S]*?<\/section>/);if(!m)throw Error('Formula section missing');return m[0]};
const baseline=formulaView();
if(count(baseline,/class="fc"/g)!==315)throw Error('Original formula bank changed');
let repaired=0;
// Fix exact broken HTML fractions, including the identical formula in Learn.
html=html.replace(/<div class="cn-math"[^>]*>[\s\S]*?<\/div>/g,m=>{
 let s=m;
 s=s.replace(/<span class="frac"><span>ρ<sub>target&lt;<\/sub><\/span><span>sub&gt; R<sub>a<\/sub>\/\(aL\)<\/span><\/span>/g,'<span class="frac"><span>ρ<sub>target</sub> R<sub>a</sub></span><span>aL</span></span>');
 s=s.replace(/<span class="frac"><span>Σ<sub>i&lt;<\/sub><\/span><span>sub&gt; L<sub>i<\/sub>\/R<\/span><\/span>/g,'<span class="frac"><span>Σ<sub>i</sub> L<sub>i</sub></span><span>R</span></span>');
 s=s.replace(/<span class="frac"><span>([^<]+)<sub>([^<]+)&lt;<\/sub><\/span><span>sub&gt;\/([\s\S]*?)<\/span><\/span>/g,'<span class="frac"><span>$1<sub>$2</sub></span><span>$3</span></span>');
 s=s.replace(/2RTT<span class="frac"><span>1 \+ ⌈m<\/span><span>c⌉<\/span><\/span>/g,'2RTT(1 + ⌈m/c⌉)');
 if(s!==m)repaired++;return s;
});
let f=formulaView();if(/&lt;<\/sub>|sub&gt;/.test(f))throw Error('Broken formula markup remains');
const afterRepair=f;
const removed=[];
f=f.replace(/<div class="fsec"[^>]*id="([^"]+)"[^>]*>[\s\S]*?<\/div><p>(?:No central numerical formula for this conceptual lesson\.|Conceptual lesson\. See the )[\s\S]*?<\/p>/g,(m,id)=>{removed.push(id);return ''});
if(removed.length!==15)throw Error('Empty heading inventory changed '+removed.join(','));
const grouped=new Map();
for(const [section,title,math,note] of additions){if(!grouped.has(section))grouped.set(section,[]);grouped.get(section).push({title,math,note})}
let n=0;
for(const [section,entries] of grouped){const at=f.indexOf('id="'+section+'"');if(at<0)throw Error('Missing formula group '+section);const grid=f.indexOf('<div class="fgrid">',at),next=f.indexOf('<div class="fsec"',at);if(grid<0||(next>=0&&grid>next))throw Error('Missing grid for '+section);const unit=section.startsWith('FSEC')?1:Number(section[2]),lesson=section.match(/\d{2}$/)[0],id='CN'+unit+'L'+lesson;
 const cards=entries.map(({title,math,note})=>'<div class="fc cn-formula-extra" id="CNFA'+String(++n).padStart(3,'0')+'"><div class="ft">Unit '+unit+' · Additional reference</div><h4>'+esc(title)+'</h4><div class="cn-math" role="math">'+math+'</div><p>'+esc(note)+'</p><p><a data-jump="learn:'+id+'" href="#learn">Explanation in lesson '+Number(lesson)+' →</a></p></div>').join('');
 f=f.slice(0,grid+'<div class="fgrid">'.length)+cards+f.slice(grid+'<div class="fgrid">'.length);
}
const current=formulaView();html=html.replace(current,()=>f);
// Empty lesson formula links would otherwise point to deleted headings; leave other lesson links intact.
for(const id of removed){const re=new RegExp('<a\\b[^>]*data-jump="formulas:'+id+'"[^>]*>[\\s\\S]*?<\\/a>','g');html=html.replace(re,'');}
html=html.replace('data-jump="formulas:FSEC01"','data-jump="formulas:FSEC04"');
html=html.replace('315 formula cards',(315+n)+' formula cards');
f=formulaView();
if(n!==33||count(f,/class="fc(?: cn-formula-extra)?"/g)!==348||count(f,/class="fsec"/g)!==55||/No central numerical formula|Conceptual lesson\. See the/.test(f))throw Error('Formula coverage regression');
// Verify all original formula IDs remain and every Learn display equation still appears in Formulas.
const ids=[...baseline.matchAll(/class="fc" id="([^"]+)"/g)].map(m=>m[1]);
if(ids.some(id=>!f.includes('id="'+id+'"')))throw Error('Original formula card lost');
const learn=html.slice(html.indexOf('id="v-learn"'),html.indexOf('id="v-practice"'));
const equations=[...learn.matchAll(/<div class="cn-math"[^>]*>([\s\S]*?)<\/div>/g)].map(m=>m[1]);
const missing=equations.filter(eq=>!f.includes(eq));if(missing.length)throw Error('Unmirrored lesson equation: '+missing.slice(0,2).join(' / '));
const jumps=[...html.matchAll(/data-jump="formulas:([^"]+)"/g)].map(m=>m[1]);if(jumps.some(id=>!f.includes('id="'+id+'"')))throw Error('Broken formula jump targets: '+jumps.filter(id=>!f.includes('id="'+id+'"')).join(', '));
if(count(html,/class="prob cn-num"/g)!==302)throw Error('Numerical regression');
writeFileSync(path,html);console.log('CN formula audit: 315 original + '+n+' source-backed formula cards; '+removed.length+' empty topics removed; '+equations.length+' lesson equations mirrored; '+repaired+' malformed equation instances repaired; all formula jumps valid.');
