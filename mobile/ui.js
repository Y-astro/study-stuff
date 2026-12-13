function mobileUI(){
 const mq=matchMedia('(max-width:760px)'),header=document.querySelector('header.bar'),nav=header?.querySelector('.tabs');if(!header||!nav)return;
 let initialized=false,frame=0;
 function sync(){if(!mq.matches)return;document.documentElement.style.setProperty('--atlas-mobile-header',Math.ceil(header.getBoundingClientRect().height)+'px');const active=nav.querySelector('button.on');if(active){const a=active.getBoundingClientRect(),n=nav.getBoundingClientRect();if(a.left<n.left+4)nav.scrollLeft+=a.left-n.left-4;else if(a.right>n.right-4)nav.scrollLeft+=a.right-n.right+4}
 for(const b of document.querySelectorAll('.mobile-toc-toggle')){const a=b.nextElementSibling?.querySelector('a.cur');const label=a?'Contents · '+a.textContent.trim():'Contents · choose a topic';if(b.firstElementChild.textContent!==label)b.firstElementChild.textContent=label}}
 function queue(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync()})}
 function init(){if(!mq.matches)return;if(!initialized){initialized=true;
 const obs=new MutationObserver(queue);obs.observe(nav,{subtree:true,attributes:true,attributeFilter:['class']});
 for(const toc of document.querySelectorAll('.view .layout > .toc')){if(!toc.id)toc.id='mobile-toc-'+toc.closest('.view').id;const b=document.createElement('button');b.type='button';b.className='mobile-toc-toggle';b.setAttribute('aria-controls',toc.id);const label=document.createElement('span');label.textContent='Contents · choose a topic';b.append(label);toc.before(b);
 function open(v){toc.dataset.mobileOpen=String(v);b.setAttribute('aria-expanded',String(v))}open(false);b.addEventListener('click',()=>{if(mq.matches)open(toc.dataset.mobileOpen!=='true')});toc.addEventListener('click',e=>{if(mq.matches&&e.target.closest('a[data-t]'))open(false)},true);obs.observe(toc,{subtree:true,childList:true,attributes:true,attributeFilter:['class']})}
 for(const svg of document.querySelectorAll('.u1-diagram svg,.u2-figure svg')){const w=svg.viewBox?.baseVal?.width;if(Number.isFinite(w)&&w>0)svg.style.setProperty('--atlas-diagram-min',w<=420?'0px':Math.min(950,Math.ceil(w*.75))+'px')}
 if(typeof ResizeObserver==='function')new ResizeObserver(queue).observe(header);window.addEventListener('resize',queue,{passive:true})}queue()}
 if(mq.addEventListener)mq.addEventListener('change',init);else mq.addListener(init);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init()
}
mobileUI();
