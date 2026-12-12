import {readFileSync,writeFileSync} from 'node:fs';
const file='public/index.html';
let html=readFileSync(file,'utf8');
const units=JSON.parse(readFileSync('audit/learn.json','utf8'));
const extra=JSON.parse(readFileSync('audit/supplements.json','utf8'));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function once(needle,value){if(html.split(needle).length!==2)throw Error('Unexpected insertion point: '+needle.slice(0,100));html=html.replace(needle,()=>value);}
function modifyLesson(id,fn){
 const re=new RegExp('<section\\b[^>]*\\bid="'+id+'"[^>]*>[\\s\\S]*?<\\/section>');
 const m=html.match(re);if(!m)throw Error('Missing lesson '+id);
 const modified=fn(m[0]);if(modified===m[0])throw Error('Unchanged lesson '+id);
 once(m[0],modified);
}
const css='<style id="cn-audit-css">.cn-audit{margin:18px 0 30px;border:1px solid var(--line);background:var(--panel);border-radius:18px;padding:16px 20px}.cn-audit summary,.cn-recall summary{cursor:pointer;color:var(--acc);font-weight:700}.cn-audit label{display:flex;align-items:flex-start;gap:10px;padding:7px 0;border-top:1px solid var(--line);font-size:15px}.cn-audit input{margin-top:6px;accent-color:var(--teal);width:17px;height:17px;flex:none}.cn-audit a{text-decoration:none}.cn-audit small,.cn-recall small{display:block;color:var(--ink3);font-size:13px}.cn-audit progress{width:100%;accent-color:var(--teal)}.cn-recall{margin:16px 0;padding:14px 17px;background:rgba(79,214,200,.065);border:1px solid rgba(79,214,200,.32);border-radius:14px}.cn-recall p{margin:8px 0!important}.cn-recall details{margin-top:8px}.cn-supplement{border-top:1px solid var(--line);margin-top:20px;padding-top:5px}.cn-audit [data-audit-reset]{margin-top:12px}</style>';
once('</head>',css+'</head>');
for(const needle of [', corresponding <b>Merged Slides</b>',', the matching merged lecture slides',', corresponding lecture slides',', the corresponding lecture slides']){
 if(html.includes(needle))once(needle,'');
}
html=html.replace('No standalone multicast-routing case study was located in the supplied notes/slides','No standalone multicast-routing case study was located in the supplied course notes');
let count=0;
units.forEach((rows,i)=>{
 const u=i+1;
 const bannerRE=new RegExp('<div class="unit-banner"[^>]*id="CN'+u+'"[^>]*>[\\s\\S]*?<\\/div>\\s*<h2>[\\s\\S]*?<\\/div>');
 const banner=html.match(bannerRE);if(!banner)throw Error('Missing unit banner '+u);
 let checks='';
 rows.forEach(([pages,topic,q,a],j)=>{
  const n=String(j+1).padStart(2,'0'),id='CN'+u+'L'+n;
  const src=pages.startsWith('Supplementary')?pages:'Merged Notes · PDF pages '+pages;
  const evidence='<small>Scope: '+esc(topic)+' · '+esc(src)+'</small>';
  const recall='<div class="cn-recall"><p class="bt">Active recall · attempt before revealing</p>'+evidence+'<p><b>'+esc(q)+'</b></p><details><summary>Reveal model answer</summary><p>'+esc(a)+'</p></details></div>';
  const supplement=extra[id]?'<div class="cn-supplement"><h3>'+esc(extra[id][0])+'</h3>'+extra[id][1]+'</div>':'';
  modifyLesson(id,section=>{const at=section.lastIndexOf('<p class="lesson-links">');if(at<0)throw Error('No lesson links '+id);return section.slice(0,at)+supplement+recall+section.slice(at);});
  const rev=u===1?'REV'+n:'CN'+u+'REV'+n;
  modifyLesson(rev,section=>section.replace('</section>',()=>recall+'</section>'));
  checks+='<label><input type="checkbox" data-audit-check="'+id+'"><span><a href="#learn" data-jump="learn:'+id+'">'+esc(topic)+'</a><small>'+esc(src)+'</small></span></label>';
  count++;
 });
 const panel='<details class="cn-audit" data-audit-unit="'+u+'" open><summary>Unit '+u+' · syllabus and mastery checklist ('+rows.length+' topics)</summary><p>Tick a topic only after explaining it without notes, drawing or tracing its mechanism, and solving a relevant example where applicable. These are personal mastery checks, not a certification that every question in the PDFs has been audited.</p><progress max="'+rows.length+'" value="0"></progress><small data-audit-count>0 / '+rows.length+' mastered</small>'+checks+'<button type="button" class="pill" data-audit-reset="'+u+'">Reset this unit</button></details>';
 once(banner[0],banner[0]+panel);
});
if(count!==70)throw Error('Expected 70 audited topic mappings, got '+count);
const script='<script id="cn-audit-js">(()=>{const key="cn.mastery.v1";let state={};try{state=JSON.parse(localStorage.getItem(key)||"{}")||{}}catch{};const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};for(const unit of document.querySelectorAll("[data-audit-unit]")){const boxes=[...unit.querySelectorAll("[data-audit-check]")];const update=()=>{const n=boxes.filter(b=>b.checked).length;unit.querySelector("progress").value=n;unit.querySelector("[data-audit-count]").textContent=n+" / "+boxes.length+" mastered"};for(const b of boxes){b.checked=!!state[b.dataset.auditCheck];b.addEventListener("change",()=>{state[b.dataset.auditCheck]=b.checked;save();update()})}unit.querySelector("[data-audit-reset]").addEventListener("click",()=>{for(const b of boxes){b.checked=false;delete state[b.dataset.auditCheck]}save();update()});update()}})();</script>';
once('</body>',script+'</body>');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);const realIds=new Set(ids);const missing=[...html.matchAll(/data-jump="[^:"]+:([^"]+)"/g)].map(x=>x[1]).filter(x=>!realIds.has(x));if(missing.length)throw Error('Broken jump links '+missing.slice(0,10));
if((html.match(/class="cn-recall"/g)||[]).length!==140)throw Error('Missing recall blocks');
writeFileSync(file,html);console.log('CN Learn pass: '+count+' mapped lessons, 140 recall blocks, '+Object.keys(extra).length+' supplements, 4 mastery checklists. Jump targets checked.');
