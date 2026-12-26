import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
const path='public/index.html';let html=readFileSync(path,'utf8');
function once(s,needle,replacement){if(s.split(needle).length!==2)throw Error('Unexpected progress anchor: '+needle.slice(0,120));return s.replace(needle,()=>replacement)}
const sub=(a,b)=>html=once(html,a,b);
sub('</head>','<link rel="stylesheet" href="/progress/style.css"><script src="/progress/state.js"></script></head>');
sub('</main>','</main><script src="/progress/ui.js"></script>');
// Isolate legacy checkmarks without discarding existing default-profile data.
sub("localStorage.getItem('osatlas.mfaids-template.u1.'+k)","localStorage.getItem(window.OSProgress.key('osatlas.mfaids-template.u1.'+k))");
sub("localStorage.setItem('osatlas.mfaids-template.u1.'+k,JSON.stringify(v))","localStorage.setItem(window.OSProgress.key('osatlas.mfaids-template.u1.'+k),JSON.stringify(v))");
sub("key='osatlas.programming-lab.v1'","key=window.OSProgress.key('osatlas.programming-lab.v1')");
sub("done[l.id]=!done[l.id];store.set('done',done)","done=store.get('done')||{};done[l.id]=!done[l.id];store.set('done',done)");
sub("done[b.dataset.labDone]=b.checked;try{localStorage.setItem(key,JSON.stringify(done))}","try{done=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch(e){}done[b.dataset.labDone]=b.checked;try{localStorage.setItem(key,JSON.stringify(done))}");
// Restore code selection without stealing keyboard focus or changing the page scroll.
sub("card.dataset.lrReady='true';select(","card.osProgressRestoreLine=(n,y)=>{select(Math.max(0,Math.min(rows.length-1,Math.round(n)-1)),false,false);pre.scrollTop=y;};card.dataset.lrReady='true';select(");
// Save before hiding a view. Direct links to a lesson/card take precedence over saved scroll.
sub("function go(name,push){if(!document.getElementById('v-'+name))name='home';cur=name;","function go(name,push,explicitTarget){if(!document.getElementById('v-'+name))name='home';window.OSProgress.beforeRoute(cur,name);cur=name;");
sub("window.scrollTo(0,0);spy();}","window.OSProgress.afterRoute(name,!!explicitTarget);spy();}");
sub("go(view,false);if(push!==false)","go(view,false,true);if(push!==false)");
sub("routeHash(location.hash,false);\n})();","routeHash(window.OSProgress.resumeHash(location.hash),false);\n})();");
// Avoid numeric navigation shortcuts while selecting a form option or using a dialog.
sub("if(e.target.closest('input,textarea'))return;","if(e.target.closest('input,textarea,select,dialog,[contenteditable]'))return;");
mkdirSync('public/progress',{recursive:true});
for(const file of ['state.js','ui.js','style.css'])copyFileSync('progress/'+file,'public/progress/'+file);
writeFileSync(path,html);
// Preserve all six simulator workloads, trace position per module, and scratchpad drafts.
const pg='public/playground/ui.js';let js=readFileSync(pg,'utf8');
const psub=(a,b)=>js=once(js,a,b);
psub("  const palette=['#69d9ce'",`  const store=window.OSProgress, saved=store?.read('playground',{})||{};
  let positions={}, pgRestoring=true;
  for(const [k,c] of Object.entries(configs)){
    for(const [id,,type,options] of c.fields){const val=saved.inputs?.[k]?.[id];if(typeof val==='string'&&val.length<=6000&&(type!=='select'||options.includes(val)))inputs[k][id]=val;}
    if(Number.isInteger(saved.positions?.[k])&&saved.positions[k]>=0)positions[k]=saved.positions[k];
  }
  if(typeof saved.kind==='string'&&Object.hasOwn(configs,saved.kind))kind=saved.kind;
  function pgPersist(){if(pgRestoring||!store)return;positions[kind]=!model||$('dirty').textContent?0:step;store.write('playground',{kind,inputs,positions,speed:$('speed').value,code:$('code').value.slice(0,100000),json:$('json').value.slice(0,50000)});}
  function pgResume(){const wanted=positions[kind]||0;pgRestoring=true;fields();run(false);if(model)jump(wanted);pgRestoring=false;pgPersist();}
  const palette=['#69d9ce'`);
psub("$('dirty').textContent='Inputs changed — run again to update the trace.'});","$('dirty').textContent='Inputs changed — run again to update the trace.';pgPersist()});");
psub("if(model.detail){$('detail').append(make('h3','',model.detail.title),table(model.detail.headers,model.detail.rows))}}","if(model.detail){$('detail').append(make('h3','',model.detail.title),table(model.detail.headers,model.detail.rows))}pgPersist()}");
psub("$('compare-result').replaceChildren()}}\n  function jump", "$('compare-result').replaceChildren();pgPersist()}}\n  function jump");
psub("updateFields();stop();kind=b.dataset.pgModule;fields();run(false)","updateFields();stop();pgPersist();kind=b.dataset.pgModule;pgResume()");
psub("$('scratch').open=true}catch(e){error(e.message)}}","$('scratch').open=true;pgPersist()}catch(e){error(e.message)}}");
psub("  fields();run(false);\n}",`  if(typeof saved.code==='string')$('code').value=saved.code.slice(0,100000);
  if(typeof saved.json==='string')$('json').value=saved.json.slice(0,50000);
  if([...$('speed').options].some(o=>o.value===saved.speed))$('speed').value=saved.speed;
  for(const id of ['code','json'])$(id).addEventListener('input',pgPersist);
  $('speed').addEventListener('change',pgPersist);
  window.addEventListener('pagehide',pgPersist);
  pgResume();
}`);
writeFileSync(pg,js);
console.log('Profile-scoped progress integrated: completion, resume, view scroll, filters, code selection, simulator inputs and trace positions');
