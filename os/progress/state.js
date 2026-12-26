/* Profile-scoped browser persistence; no server identity or authentication. */
function createProgressStorage(storage, session, now=()=>Date.now()){
  const ns='osatlas.progress.v2.', legacy=['osatlas.mfaids-template.u1.done','osatlas.programming-lab.v1'];
  let failed=false;
  function get(k,fallback=null){try{const v=storage.getItem(k);return v===null?fallback:JSON.parse(v)}catch(e){failed=true;return fallback}}
  function put(k,v){try{storage.setItem(k,JSON.stringify(v));return true}catch(e){failed=true;return false}}
  const safeId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x);
  function profiles(){const list=get(ns+'profiles',[]);const valid=Array.isArray(list)?list.filter(x=>x&&safeId(x.id)&&typeof x.name==='string'&&x.name.trim()&&x.name.length<=60):[];if(!valid.some(x=>x.id==='default'))valid.unshift({id:'default',name:'My progress'});return valid.filter((p,i,a)=>a.findIndex(x=>x.id===p.id)===i)}
  let id;try{id=session.getItem(ns+'active')}catch(e){}if(!profiles().some(p=>p.id===id))id=get(ns+'active','default');if(!profiles().some(p=>p.id===id))id='default';
  try{session.setItem(ns+'active',id)}catch(e){}
  const prefix=ns+id+'.';
  function key(k){return prefix+'legacy.'+k}
  if(id==='default'){for(const k of legacy){try{if(storage.getItem(key(k))===null){const value=storage.getItem(k);if(value!==null)storage.setItem(key(k),value)}}catch(e){failed=true}}}
  function read(k,fallback=null){return get(prefix+k,fallback)}
  function write(k,v){return put(prefix+k,v)}
  function select(p){if(!profiles().some(x=>x.id===p))return false;if(!put(ns+'active',p))return false;try{session.setItem(ns+'active',p)}catch(e){}return true}
  function add(name){name=String(name).trim().slice(0,60);if(!name)return null;const list=profiles();if(list.length>=30)return null;let p={id:'p'+now().toString(36)+'-'+Math.random().toString(36).slice(2,10),name};return put(ns+'profiles',[...list,p])?p:null}
  function rename(name){name=String(name).trim().slice(0,60);if(!name)return false;return put(ns+'profiles',profiles().map(p=>p.id===id?{...p,name}:p))}
  function completed(k){return read('done.'+k,false)===true}
  function complete(k,v){return write('done.'+k,!!v)}
  return {id,key,read,write,profiles,select,add,rename,completed,complete,failed:()=>failed};
}
(function(){let local,session;try{local=window.localStorage}catch(e){local={getItem(){return null},setItem(){throw Error('Storage unavailable')}}}try{session=window.sessionStorage}catch(e){session={getItem(){return null},setItem(){}}}window.OSProgress=createProgressStorage(local,session);})();
