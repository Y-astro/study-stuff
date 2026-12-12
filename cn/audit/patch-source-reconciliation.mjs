import {readFileSync,writeFileSync} from 'node:fs';
const path='public/index.html';let html=readFileSync(path,'utf8');
const rows=JSON.parse(readFileSync('audit/source-reconciliation.json','utf8'));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const grouped=new Map();rows.forEach(([id,source,title,q,visual,steps,note],i)=>{
 const flow='<figure class="cn-solve-figure"><div class="cn-solve-flow">'+visual.map((v,j)=>(j?'<span class="cn-solve-arrow" aria-hidden="true">→</span>':'')+'<span class="cn-solve-node">'+esc(v)+'</span>').join('')+'</div><figcaption>Conceptual trace · not to scale</figcaption></figure>';
 const table='<div class="tw cn-solve-table"><table><thead><tr><th scope="col">Quantity / stage</th><th scope="col">Working / result</th></tr></thead><tbody>'+steps.map(([k,v])=>'<tr><th scope="row">'+esc(k)+'</th><td>'+esc(v)+'</td></tr>').join('')+'</tbody></table></div>';
 const block='<details class="cn-source-example" id="CN-SRC-'+String(i+1).padStart(2,'0')+'"><summary>'+esc(title)+'</summary><small>Source: '+esc(source)+'</small><p>'+esc(q)+'</p><details class="cn-source-answer"><summary>Reveal worked solution</summary>'+flow+table+'<div class="box trap"><p class="bt">Source note / assumption</p><p>'+esc(note)+'</p></div></details></details>';
 grouped.set(id,(grouped.get(id)||'')+block);
});
for(const [id,blocks] of grouped){
 const re=new RegExp('<section\\b[^>]*\\bid="'+id+'"[^>]*>[\\s\\S]*?<\\/section>');const match=html.match(re);
 if(!match)throw Error('Source example target absent '+id);
 const point=match[0].lastIndexOf('<p class="lesson-links">');if(point<0)throw Error('Missing lesson links '+id);
 const block='<div class="cn-source-reconciliation"><h3>Source reconciliation · extra practice</h3><p>Exact source variants or a source correction, kept separate from the original numerical bank. Attempt before revealing.</p>'+blocks+'</div>';
 html=html.replace(match[0],()=>match[0].slice(0,point)+block+match[0].slice(point));
}
const css='<style id="cn-source-reconciliation-css">.cn-source-reconciliation{border-top:1px solid var(--line);padding-top:8px;margin:22px 0}.cn-source-example{border:1px solid var(--line);border-radius:12px;padding:12px 15px;margin:10px 0;background:var(--panel)}.cn-source-example summary{font-weight:650;cursor:pointer;color:var(--acc)}.cn-source-example small{display:block;font-size:13px;color:var(--ink3);margin-top:7px}.cn-source-answer{border-top:1px solid var(--line);padding-top:10px;margin-top:10px}.cn-source-example .cn-solve-table td{overflow-wrap:anywhere}.cn-source-example .cn-solve-table th{min-width:120px}.cn-source-example .cn-solve-figure{margin:12px 0}</style>';
if(html.includes('id="cn-source-reconciliation-css"'))throw Error('Already applied');
html=html.replace('</head>',()=>css+'</head>');
if(rows.length!==21||grouped.size!==13||(html.match(/class="cn-source-example"/g)||[]).length!==21||(html.match(/class="prob cn-num"/g)||[]).length!==302||(html.match(/class="cn-solve-v2(?: cn-u[234]-worked)?"/g)||[]).length!==302)throw Error('Source audit regression '+rows.length+' / '+grouped.size);
writeFileSync(path,html);console.log('Source reconciliation: 21 source-linked examples / corrections in '+grouped.size+' lessons; original 302-card bank retained.');
