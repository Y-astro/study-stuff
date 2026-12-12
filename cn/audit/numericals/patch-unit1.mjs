import {readFileSync,writeFileSync} from 'node:fs';
const path='public/index.html';
let html=readFileSync(path,'utf8');
const data=JSON.parse(readFileSync('audit/numericals/unit1.json','utf8'));
const diagrams=JSON.parse(readFileSync('audit/numericals/unit1-diagrams.json','utf8'));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const palette=['#4fd6c8','#f4b860','#b9a2ff','#ff7a93','#c6e66b','#9b8fb8'];
const number=n=>Number(n.toFixed(4)).toLocaleString('en-US',{maximumFractionDigits:4});
function svg(title,inner,w,h){return '<figure class="cn-solve-figure"><svg role="img" aria-label="'+esc(title)+'" viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg">'+inner+'</svg><figcaption>'+esc(title)+'</figcaption></figure>'}
function draw(spec){
 const [kind,title,rows,max,unit]=spec;
 if(kind==='flow')return '<figure class="cn-solve-figure"><div class="cn-solve-flow">'+rows.map((s,i)=>(i?'<span class="cn-solve-arrow" aria-hidden="true">→</span>':'')+'<span class="cn-solve-node">'+esc(s)+'</span>').join('')+'</div><figcaption>'+esc(title)+'</figcaption></figure>';
 if(kind==='bar'){
  const w=800,x=182,span=482,h=rows.length*39+33,limit=Math.max(...rows.map(r=>r[1]),1);
  let inside='';
  rows.forEach(([label,v],i)=>{const y=10+i*39,bw=v/limit*span;inside+='<text class="cn-solve-label" x="5" y="'+(y+19)+'">'+esc(label)+'</text><rect class="cn-solve-track" x="'+x+'" y="'+y+'" width="'+span+'" height="25" rx="5"/><rect x="'+x+'" y="'+y+'" width="'+bw+'" height="25" rx="5" fill="'+palette[i%palette.length]+'" fill-opacity=".27" stroke="'+palette[i%palette.length]+'"/><text class="cn-solve-value" x="'+(x+bw+8)+'" y="'+(y+18)+'">'+esc(number(v))+'</text>';});
  return svg(title,inside,w,h);
 }
 if(kind==='time'){
  const w=880,x=163,span=680,h=rows.length*47+64;
  const scale=t=>x+t/max*span;let inner='';
  rows.forEach(([label,segments],i)=>{const y=8+i*47;
   inner+='<text class="cn-solve-label" x="5" y="'+(y+20)+'">'+esc(label)+'</text><rect class="cn-solve-track" x="'+x+'" y="'+y+'" width="'+span+'" height="30" rx="4"/>';
   segments.forEach(([a,b,name],j)=>{const left=scale(a),width=scale(b)-left;const packet=/^P(\d+)$/.exec(name);const color=palette[packet?(Number(packet[1])-1)%palette.length:j%palette.length];const font=width<60?11:13;
    inner+='<g><title>'+esc(name+' · '+number(a)+'–'+number(b)+' '+unit)+'</title><rect x="'+left+'" y="'+y+'" width="'+width+'" height="30" rx="2" fill="'+color+'" fill-opacity=".23" stroke="'+color+'" stroke-width="1.3"/>';
    if(width>=Math.max(26,name.length*font*.54+6))inner+='<text class="cn-solve-value" style="font-size:'+font+'px" x="'+(left+width/2)+'" y="'+(y+19)+'" text-anchor="middle">'+esc(name)+'</text>';inner+='</g>';
   });
  });
  const y=rows.length*47+8;
  inner+='<line x1="'+x+'" y1="'+y+'" x2="'+(x+span)+'" y2="'+y+'" stroke="var(--ink3)"/>';
  for(let i=0;i<=4;i++){const t=max*i/4,p=scale(t);inner+='<line x1="'+p+'" y1="'+y+'" x2="'+p+'" y2="'+(y+6)+'" stroke="var(--ink3)"/><text class="cn-solve-label" x="'+p+'" y="'+(y+22)+'" text-anchor="middle">'+number(t)+'</text>'}
  inner+='<text class="cn-solve-label" x="'+(x+span)+'" y="'+(y+41)+'" text-anchor="end">'+esc(unit)+'</text>';
  return svg(title,inner,w,h);
 }
 if(kind==='queue'){
  const inner='<path d="M90 190H725 M90 190V25" stroke="var(--ink3)" fill="none"/><path d="M90 190 L342 40 L594 40 L670 190 L90 190Z" fill="#4fd6c8" fill-opacity=".12"/><path d="M90 190 L342 40 L594 40 L670 190" fill="none" stroke="#4fd6c8" stroke-width="3"/><path d="M90 40 H725" stroke="#ff7a93" stroke-dasharray="5 4"/><text x="16" y="45" class="cn-solve-label">60</text><text x="30" y="194" class="cn-solve-label">0</text><text x="84" y="214" class="cn-solve-label">0</text><text x="336" y="214" class="cn-solve-label">2</text><text x="588" y="214" class="cn-solve-label">4</text><text x="657" y="214" class="cn-solve-label">4.6 s</text><text x="390" y="27" class="cn-solve-label">Full · drops 30/s</text><text x="105" y="125" class="cn-solve-label">+30/s</text><text x="605" y="110" class="cn-solve-label">−100/s</text>';
  return svg('Buffer occupancy (packets) vs time',inner,760,230);
 }
 if(kind==='ring'){
  return svg('Bidirectional four-host ring · adjacent destinations one hop, opposite two','<path d="M350 27 L575 100 L350 173 L125 100Z" fill="none" stroke="#4fd6c8" stroke-width="3"/>'+[['A',350,27],['B',575,100],['C',350,173],['D',125,100]].map(([a,x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="22" fill="var(--panel)" stroke="var(--amber)" stroke-width="2"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" class="cn-solve-value">'+a+'</text>').join('')+'<text x="350" y="94" text-anchor="middle" class="cn-solve-label">42 ms per hop</text><text x="350" y="115" text-anchor="middle" class="cn-solve-label">A → C: 84 ms</text>',700,205);
 }
 throw Error('Unknown diagram type '+kind);
}
function table(d){return '<div class="tw cn-solve-table"><table><thead><tr>'+d.cols.map(c=>'<th scope="col">'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+d.rows.map(r=>'<tr>'+r.map((c,i)=>i===0?'<th scope="row">'+esc(c)+'</th>':'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';}
const css='<style id="cn-numeric-v2">.cn-solve-v2{font-size:16.5px;line-height:1.72}.cn-solve-v2 h4{margin:20px 0 5px!important;color:var(--acc)}.cn-solve-v2 p{margin:8px 0 16px}.cn-solve-figure{margin:18px 0;padding:14px;border:1px solid var(--line);border-radius:14px;background:rgba(16,11,26,.45);overflow:auto}.cn-solve-figure svg{display:block;width:100%;min-width:565px;height:auto}.cn-solve-figure figcaption{color:var(--ink3);font-size:13px;margin-top:8px}.cn-solve-label{fill:var(--ink2);font:500 13px var(--sans)}.cn-solve-value{fill:var(--ink);font:600 13px var(--sans)}.cn-solve-track{fill:var(--bg);stroke:var(--line);stroke-width:1}.cn-solve-flow{display:flex;flex-wrap:wrap;align-items:center;gap:8px;justify-content:center}.cn-solve-node{padding:9px 12px;background:rgba(79,214,200,.09);border:1px solid rgba(79,214,200,.4);border-radius:9px;max-width:230px;font-size:13px;line-height:1.5;text-align:center}.cn-solve-arrow{color:var(--teal);font-weight:bold}.cn-solve-table th[scope=row]{text-transform:none;letter-spacing:0;font:600 14px/1.5 var(--sans);background:transparent;color:var(--ink)}.cn-solve-table td{font-variant-numeric:tabular-nums}.cn-solve-v2 .cn-math{font-size:1.1em}@media(max-width:600px){.cn-solve-figure{padding:8px}.cn-solve-v2{font-size:15px}.cn-solve-node{max-width:100%;font-size:12px}}</style>';
if(html.split('</head>').length!==2)throw Error('Head insertion mismatch');
html=html.replace('</head>',()=>css+'</head>');
let count=0;const seen=new Set();
html=html.replace(/<article class="prob cn-num"[^>]*id="CN1NUM(\d{3})"[^>]*>[\s\S]*?<\/article>/g,(article,id)=>{
 const d=data[id];if(!d||!diagrams[id]||seen.has(id))throw Error('Missing or repeated solution '+id);
 seen.add(id);
 const old=article.match(/<ol class="steps">[\s\S]*?<\/ol>/);if(!old)throw Error('Missing original steps '+id);
 // Diagrams in the question previously leaked the answer: keep the question and reveal its visual only inside the solution.
 article=article.replace(/<figure[^>]*class="num-diagram"[^>]*>[\s\S]*?<\/figure>/g,'');
 const content='<div class="cn-solve-v2"><h4>Understand the problem</h4><p>'+esc(d.intro)+'</p><h4>Trace the situation</h4>'+draw(diagrams[id])+'<h4>Work through the calculation</h4>'+table(d)+'<p>'+esc(d.end)+'</p></div>';
 article=article.replace(old[0],()=>content);
 article=article.replace('<div class="sh">Complete worked solution</div>','<div class="sh">Worked solution · reasoning and visual trace</div>');
 const answers={'010':'First arrival: 1803 s. Last arrival and start of second service: 1824 s (30 min 24 s).','039':'A 80, B 80, C 60 Mb/s; aggregate 220 Mb/s (91.67%). After C upgrade: 80 Mb/s each; 100% utilization.','058':'1,302 B total; 8.5% overhead relative to body. Serialization is not numerically determined unless a rate is specified.'};
 if(answers[id])article=article.replace(/<div class="ans">[\s\S]*?<\/div>/,()=>'<div class="ans">'+esc(answers[id])+'</div>');
 count++;
 return article;
});
if(count!==66||Object.keys(data).length!==66||Object.keys(diagrams).length!==66)throw Error('Unit 1 numerical coverage mismatch: '+count);
if((html.match(/class="cn-solve-v2"/g)||[]).length!==66)throw Error('Unit 1 solution block mismatch');
if((html.match(/class="prob cn-num"/g)||[]).length!==302)throw Error('Baseline problem count changed');
writeFileSync(path,html);
console.log('Unit 1 numericals: 66 rewritten solutions, 66 distinct visual traces, 66 calculation tables. Original 302 problem cards retained.');
