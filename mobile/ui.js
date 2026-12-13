function atlasTopicDone(section,id,progress,learnDone,sourceDone){
 if(!id)return false;
 if(section==='learn'){
   if(learnDone && typeof learnDone==='object'&&!Array.isArray(learnDone))return !!learnDone[id];
   return !!sourceDone;
 }
 if(['practice','sure','formulas','pyqs'].includes(section))return progress?.completed(section+'.'+id.replace(/-in-lesson$/,''))===true;
 return !!sourceDone;
}
function mobileUI(){
 const mq=matchMedia('(max-width:760px)'),header=document.querySelector('header.bar'),nav=header?.querySelector('.tabs');if(!header||!nav)return;
 let initialized=false,frame=0,trigger,drawer,list,source=null;
 const root=document.documentElement;
 const activeToc=()=>document.querySelector('.view.on .layout > .toc');
 function paintCompletion(){
   if(!source||!list)return;
   const section=source.closest('.view')?.id.slice(2),P=window.OSProgress;
   const learnDone=section==='learn'?P?.read('legacy.osatlas.mfaids-template.u1.done',null):null;
   for(const a of list.querySelectorAll('a[data-t]')){
     const id=a.dataset.t;
     const done=!a.classList.contains('u')&&atlasTopicDone(section,id,P,learnDone,a.dataset.sourceDone==='true');
     a.classList.toggle('mobile-topic-done',done);
     const check=a.querySelector('.mobile-toc-check');
     if(check)check.hidden=!done;
     if(done)a.setAttribute('aria-label',a.querySelector('.mobile-toc-label').textContent+', completed');else a.removeAttribute('aria-label');
   }
 }
 function closeDrawer(){if(drawer?.open)drawer.close();root.classList.remove('atlas-toc-open');trigger?.setAttribute('aria-expanded','false');source=null;}
 function sync(){if(!mq.matches){closeDrawer();if(trigger)trigger.hidden=true;return}root.style.setProperty('--atlas-mobile-header',Math.ceil(header.getBoundingClientRect().height)+'px');const active=nav.querySelector('button.on');if(active){const a=active.getBoundingClientRect(),n=nav.getBoundingClientRect();if(a.left<n.left+4)nav.scrollLeft+=a.left-n.left-4;else if(a.right>n.right-4)nav.scrollLeft+=a.right-n.right+4}
 const toc=activeToc();if(trigger)trigger.hidden=!toc;
 if(drawer?.open){if(toc!==source)closeDrawer();else paintCompletion();}
 }
 function queue(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync()})}
 function openDrawer(){const toc=activeToc();if(!mq.matches||!toc||drawer.open)return;source=toc;list.replaceChildren();for(const a of toc.querySelectorAll('a[data-t]')){const copy=a.cloneNode(true);copy.removeAttribute('id');copy.dataset.sourceDone=String(!!copy.querySelector('.dn'));copy.querySelectorAll('.dn').forEach(n=>n.remove());const label=document.createElement('span');label.className='mobile-toc-label';label.textContent=copy.textContent.trim();const check=document.createElement('span');check.className='mobile-toc-check';check.textContent='✓';check.setAttribute('aria-hidden','true');check.hidden=true;copy.replaceChildren(label,check);if(copy.classList.contains('cur'))copy.setAttribute('aria-current','location');list.append(copy)}paintCompletion();
 root.classList.add('atlas-toc-open');try{drawer.showModal()}catch(e){root.classList.remove('atlas-toc-open');source=null;return}trigger.setAttribute('aria-expanded','true');const current=list.querySelector('a.cur');if(current)list.scrollTop=Math.max(0,current.offsetTop-list.offsetTop-list.clientHeight/3);else list.scrollTop=0;
 }
 function init(){if(!mq.matches){sync();return}if(!initialized){initialized=true;
 trigger=document.createElement('button');trigger.type='button';trigger.id='mobile-toc-button';trigger.setAttribute('aria-label','Open topic menu');trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls','mobile-toc-drawer');trigger.setAttribute('aria-expanded','false');trigger.hidden=true;trigger.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
 drawer=document.createElement('dialog');drawer.id='mobile-toc-drawer';drawer.setAttribute('aria-labelledby','mobile-toc-title');const head=document.createElement('div');head.className='mobile-toc-head';const title=document.createElement('h2');title.id='mobile-toc-title';title.textContent='Topics';const close=document.createElement('button');close.type='button';close.className='mobile-toc-close';close.setAttribute('aria-label','Close topic menu');close.textContent='×';head.append(title,close);list=document.createElement('nav');list.className='mobile-toc-list';list.setAttribute('aria-label','Topics in current section');drawer.append(head,list);document.body.append(trigger,drawer);
 trigger.addEventListener('click',openDrawer);close.addEventListener('click',closeDrawer);drawer.addEventListener('cancel',e=>{e.preventDefault();closeDrawer()});drawer.addEventListener('close',()=>{if(!drawer.open){root.classList.remove('atlas-toc-open');trigger.setAttribute('aria-expanded','false');source=null}});
 drawer.addEventListener('click',e=>{if(e.target===drawer){const r=drawer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDrawer()}});
 list.addEventListener('click',e=>{const a=e.target.closest('a[data-t]');if(!a)return;e.preventDefault();const original=[...source?.querySelectorAll('a[data-t]')||[]].find(x=>x.dataset.t===a.dataset.t);closeDrawer();original?.click()});
 const obs=new MutationObserver(queue);obs.observe(nav,{subtree:true,attributes:true,attributeFilter:['class']});for(const v of document.querySelectorAll('.view'))obs.observe(v,{attributes:true,attributeFilter:['class']});
 for(const toc of document.querySelectorAll('.view .layout > .toc')){toc.dataset.mobileDrawerSource='true';obs.observe(toc,{childList:true,subtree:true});}window.addEventListener('storage',queue);
 for(const svg of document.querySelectorAll('.u1-diagram svg,.u2-figure svg')){const w=svg.viewBox?.baseVal?.width;if(Number.isFinite(w)&&w>0)svg.style.setProperty('--atlas-diagram-min',w<=420?'0px':Math.min(950,Math.ceil(w*.75))+'px')}
 if(typeof ResizeObserver==='function')new ResizeObserver(queue).observe(header);window.addEventListener('resize',queue,{passive:true})}sync()}
 if(mq.addEventListener)mq.addEventListener('change',init);else mq.addListener(init);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init()
}
mobileUI();
