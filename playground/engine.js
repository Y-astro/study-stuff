/* OS Atlas · deterministic client-side simulator engine */
function osSim(kind, a) {
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}, sum=x=>x.reduce((s,n)=>s+n,0), num=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
  const vec=(x,y)=>x.map((v,i)=>v+y[i]), sub=(x,y)=>x.map((v,i)=>v-y[i]), le=(x,y)=>x.every((v,i)=>v<=y[i]);
  const unique=x=>new Set(x).size===x.length, fmt=x=>'('+x.join(', ')+')';
  const result=(title,headers,rows,notes,metrics,extra={})=>({title,headers,rows,notes,metrics,...extra});
  if(kind==='cpu'){
    const {processes,algorithm,quantum}=a, p=processes.map((x,i)=>({...x,i,left:x.burst,first:null,ct:null}));
    assert(p.length>0&&p.length<=24&&unique(p.map(x=>x.id)),'Use 1–24 uniquely named processes.');
    assert(p.every(x=>num(x.arrival,0,500)&&num(x.burst,1,500)&&num(x.priority,0,9999))&&sum(p.map(x=>x.burst))<=3000,'Arrival 0–500, burst 1–500, priority 0–9999; total burst ≤ 3000.');
    assert(['FCFS','SJF','SRTF','Priority','Priority preemptive','RR'].includes(algorithm),'Invalid CPU policy.');
    if(algorithm==='RR')assert(num(quantum,1,500),'Quantum must be 1–500.');
    const timeline=[],rows=[],notes=[]; let t=0,done=0, q=[], current=null, slice=0, lastArrival=-1;
    const sorted=p.slice().sort((x,y)=>x.arrival-y.arrival||x.i-y.i);
    function arrivals(){while(lastArrival+1<sorted.length&&sorted[lastArrival+1].arrival<=t){const x=sorted[++lastArrival];if(algorithm==='RR')q.push(x)}}
    function segment(id,start,end,reason,ready){let prev=timeline.at(-1);if(prev&&prev.id===id&&prev.end===start&&algorithm!=='RR'){prev.end=end;rows.at(-1)[2]=end;return}timeline.push({id,start,end});rows.push([id,start,end,ready||'—',reason]);notes.push(reason)}
    while(done<p.length){
      arrivals(); const ready=p.filter(x=>x.arrival<=t&&x.left>0);
      if(!ready.length){let end=Math.min(...p.filter(x=>x.left>0).map(x=>x.arrival));segment('Idle',t,end,'No arrived process is ready.','—');t=end;current=null;continue}
      let run;
      if(algorithm==='RR'){if(!current){run=q.shift();slice=0}else run=current}
      else if(current&&['FCFS','SJF','Priority'].includes(algorithm))run=current;
      else {let cmp=(x,y)=>x.arrival-y.arrival||x.i-y.i;
        if(algorithm==='SJF')cmp=(x,y)=>x.burst-y.burst||x.arrival-y.arrival||x.i-y.i;
        if(algorithm==='SRTF')cmp=(x,y)=>x.left-y.left||(x===current?-1:y===current?1:0)||x.arrival-y.arrival||x.i-y.i;
        if(algorithm.startsWith('Priority'))cmp=(x,y)=>x.priority-y.priority||(x===current?-1:y===current?1:0)||x.arrival-y.arrival||x.i-y.i;
        run=ready.slice().sort(cmp)[0];
      }
      assert(run,'Ready queue inconsistency.');
      if(run.first===null)run.first=t;
      const start=t, readyLabel=(algorithm==='RR'?[run,...q]:ready).map(x=>x.id+':'+x.left).join(', ');
      let length=algorithm==='RR'?Math.min(quantum,run.left):['FCFS','SJF','Priority'].includes(algorithm)?run.left:1;
      let reason=algorithm==='RR'?`Dispatch ${run.id} for up to ${quantum} units; remaining before dispatch = ${run.left}.`:algorithm==='FCFS'?`${run.id} is earliest in ready order.`:algorithm==='SJF'?`${run.id} has shortest available burst (${run.burst}).`:algorithm==='SRTF'?`${run.id} has shortest remaining time (${run.left}); keep running on ties.`:`${run.id} has highest ready priority (lower number = higher).`;
      current=run;run.left-=length;t+=length;segment(run.id,start,t,reason,readyLabel);
      if(run.left===0){run.ct=t;done++;current=null;arrivals()}
      else if(algorithm==='RR'){arrivals();q.push(run);current=null}
    }
    const stats=p.map(x=>[x.id,x.arrival,x.burst,x.priority,x.first,x.ct,x.ct-x.arrival,x.ct-x.arrival-x.burst,x.first-x.arrival]);
    const n=p.length,busy=sum(p.map(x=>x.burst)), avg=i=>(sum(stats.map(x=>x[i]))/n).toFixed(2);
    return result(algorithm+' CPU scheduling',['CPU','Start','End','Ready / remaining at start','Decision'],rows,notes,[['Avg waiting',avg(7)],['Avg turnaround',avg(6)],['Avg response',avg(8)],['CPU utilization',(100*busy/t).toFixed(1)+'%'],['Throughput',(n/t).toFixed(3)],['Finish time',t]],{timeline,detail:{title:'Per-process results · TAT = CT − AT; WT = TAT − BT; RT = ST − AT',headers:['Process','AT','BT','Priority','ST','CT','TAT','WT','RT'],rows:stats}});
  }
  if(kind==='pages'){
    const {refs,frames,algorithm}=a;assert(refs.length>0&&refs.length<=80&&refs.every(x=>num(x,0,9999)),'Enter 1–80 nonnegative integer page references.');assert(num(frames,1,12),'Frames must be 1–12.');assert(['FIFO','LRU','OPT','Clock'].includes(algorithm),'Invalid replacement policy.');
    const f=Array(frames).fill(null),last=Array(frames).fill(-1),bits=Array(frames).fill(0),queue=[];let hand=0,faults=0;const rows=[],notes=[],states=[];
    refs.forEach((x,i)=>{let idx=f.indexOf(x),victim='—',reason='',hit=idx>=0;if(hit){reason=`Page ${x} is already in frame ${idx}.`;last[idx]=i;bits[idx]=1}else{faults++;let free=f.indexOf(null);
      if(algorithm==='Clock'){const cleared=[];while(f[hand]!==null&&bits[hand]===1){cleared.push(hand);bits[hand]=0;hand=(hand+1)%frames}idx=hand;reason=cleared.length?'Clear reference bits in frames '+cleared.join(', ')+'; choose frame '+idx+'.':'Clock hand chooses frame '+idx+'.';hand=(hand+1)%frames}
      else if(free>=0){idx=free;reason='Use empty frame '+idx+'.'}
      else if(algorithm==='FIFO'){idx=queue.shift();reason='Evict the earliest loaded page '+f[idx]+'.'}
      else if(algorithm==='LRU'){idx=last.indexOf(Math.min(...last));reason='Evict least recently referenced page '+f[idx]+'.'}
      else{const next=f.map(v=>{let j=refs.indexOf(v,i+1);return j<0?Infinity:j});idx=next.indexOf(Math.max(...next));reason='Future uses: '+f.map((v,j)=>v+'→'+(next[j]===Infinity?'never':next[j]+1)).join(', ')+'; choose '+f[idx]+'.'}
      if(f[idx]!==null)victim=f[idx];f[idx]=x;last[idx]=i;bits[idx]=1;if(algorithm==='FIFO')queue.push(idx);
    }const snapshot=f.slice();states.push({ref:x,frames:snapshot,bits:bits.slice(),hand,hit,victim,index:idx});rows.push([i+1,x,...snapshot.map((v,j)=>v===null?'—':algorithm==='Clock'?v+' ('+bits[j]+')':v),hit?'Hit':'Fault',victim,algorithm==='Clock'?hand:'—']);notes.push(reason)});
    return result(algorithm+' page replacement',['#','Ref',...f.map((_,i)=>'F'+i),'Result','Victim','Hand'],rows,notes,[['Page faults',faults],['Hits',refs.length-faults],['Fault rate',(100*faults/refs.length).toFixed(1)+'%'],['Evictions',states.filter(x=>x.victim!=='—').length]],{states,frameCount:frames});
  }
  if(kind==='disk'){
    const {requests,head,max,direction,algorithm}=a;assert(num(max,1,99999)&&num(head,0,max)&&requests.length>0&&requests.length<=80&&requests.every(x=>num(x,0,max)),'Use 1–80 requests and valid cylinder numbers (0 through last cylinder).');assert(['FCFS','SSTF','SCAN','C-SCAN','LOOK','C-LOOK'].includes(algorithm),'Invalid disk policy.');
    let cur=head,total=0;const rows=[],notes=[],path=[{x:head,type:'Start'}],pending=requests.map((x,i)=>({x,i}));
    const move=(x,type,why)=>{let d=Math.abs(x-cur);total+=d;rows.push([cur,x,d,total,type]);notes.push(why);path.push({x,type});cur=x};
    if(algorithm==='FCFS')pending.forEach(v=>move(v.x,'Request','Serve in original queue order.'));
    else if(algorithm==='SSTF'){while(pending.length){pending.sort((a,b)=>Math.abs(a.x-cur)-Math.abs(b.x-cur)||a.x-b.x||a.i-b.i);let v=pending.shift();move(v.x,'Request','Choose closest pending request: '+v.x+'.')}}
    else{const up=direction==='up',sort=(xs,dir)=>xs.sort((a,b)=>dir?a.x-b.x||a.i-b.i:b.x-a.x||a.i-b.i),eq=pending.filter(x=>x.x===head),higher=pending.filter(x=>x.x>head),lower=pending.filter(x=>x.x<head),first=sort(up?higher:lower,up),other=up?lower:higher;
      eq.forEach(v=>move(v.x,'Request','Request at current head; no seek.'));
      first.forEach(v=>move(v.x,'Request','Serve in initial sweep direction.'));
      if(other.length){if(algorithm==='SCAN'||algorithm==='C-SCAN')move(up?max:0,'Boundary','Continue to physical end before changing sweep.');
        if(algorithm==='C-SCAN')move(up?0:max,'Wrap','Circular wrap counts toward physical movement.');
        if(algorithm==='C-LOOK'){const rest=sort(other,up);let v=rest.shift();move(v.x,'Wrap / request','Jump to furthest pending request at the opposite end.');rest.forEach(v=>move(v.x,'Request','Continue circular sweep.'))}
        else sort(other,algorithm==='C-SCAN'?up:!up).forEach(v=>move(v.x,'Request','Serve remaining requests.'));
      }
    }
    return result(algorithm+' disk scheduling',['From','To','Distance','Cumulative','Type'],rows,notes,[['Total movement',total],['Average / request',(total/requests.length).toFixed(2)],['Requests served',requests.length]],{path,max});
  }
  if(kind==='memory'){
    const {holes,processes,algorithm}=a;assert(holes.length>0&&holes.length<=24&&holes.every(x=>num(x,1,1000000))&&processes.length>0&&processes.length<=30&&processes.every(x=>num(x,1,1000000)),'Use positive integer sizes, 1–24 holes and 1–30 processes.');assert(['First fit','Best fit','Worst fit'].includes(algorithm),'Invalid placement policy.');
    const free=holes.slice(),alloc=holes.map(()=>[]),rows=[],notes=[],states=[];let failed=0;
    processes.forEach((size,i)=>{let candidates=free.map((v,j)=>({v,j})).filter(o=>o.v>=size);if(algorithm==='Best fit')candidates.sort((x,y)=>x.v-y.v||x.j-y.j);if(algorithm==='Worst fit')candidates.sort((x,y)=>y.v-x.v||x.j-y.j);
      let hit=candidates[0];if(hit){free[hit.j]-=size;alloc[hit.j].push({id:'P'+(i+1),size});notes.push(`Place P${i+1} (${size}) in hole ${hit.j+1}; ${hit.v} − ${size} = ${free[hit.j]} free.`)}else{failed++;notes.push(`No single remaining hole fits P${i+1} (${size}). Total free ${sum(free)}.`)}
      rows.push(['P'+(i+1),size,hit?'H'+(hit.j+1):'Not allocated',...free]);states.push({holes:holes.map((size,j)=>({size,free:free[j],alloc:alloc[j].map(x=>({...x}))}))});
    });
    return result(algorithm+' variable-partition allocation',['Process','Size','Placement',...holes.map((_,i)=>'H'+(i+1)+' free')],rows,notes,[['Allocated',processes.length-failed],['Not allocated',failed],['Free space',sum(free)],['Largest hole',Math.max(...free)]],{memoryStates:states});
  }
  if(kind==='banker'){
    let {processes,available,request}=a;const n=available.length;assert(n>0&&n<=8&&available.every(x=>num(x,0,100000))&&processes.length>0&&processes.length<=24&&unique(processes.map(x=>x.id)),'Use 1–8 resource types and 1–24 unique processes.');assert(processes.every(x=>x.allocation.length===n&&x.max.length===n&&x.allocation.every(v=>num(v,0,100000))&&x.max.every(v=>num(v,0,100000))&&le(x.allocation,x.max)),'Allocation and Max must match resource count; Allocation ≤ Max.');
    processes=processes.map(x=>({...x,allocation:x.allocation.slice(),need:sub(x.max,x.allocation)}));available=available.slice();let prefix='';
    if(request){const p=processes.find(x=>x.id===request.id),v=request.values;assert(p&&v.length===n&&v.every(x=>num(x,0,100000)),'Invalid request process or vector.');if(!le(v,p.need)||!le(v,available))return result('Request denied',['Process','Request','Need','Available'],[[p.id,fmt(v),fmt(p.need),fmt(available)]],['Request must not exceed Need or Available. State unchanged.'],[['Request','Denied']],{});available=sub(available,v);p.allocation=vec(p.allocation,v);p.need=sub(p.need,v);prefix='Tentatively allocate '+fmt(v)+' to '+p.id+'. '}
    const workStart=available.slice();let work=available.slice(),remaining=processes.slice(),rows=[],notes=[],seq=[];
    while(remaining.length){const k=remaining.findIndex(p=>le(p.need,work));if(k<0){rows.push(['—','—',fmt(work),'—',fmt(work),'No eligible process']);notes.push('No unfinished process has Need ≤ Work: '+remaining.map(x=>x.id+' need '+fmt(x.need)).join('; ')+'.');break}const p=remaining.splice(k,1)[0],before=work;work=vec(work,p.allocation);seq.push(p.id);rows.push([p.id,fmt(p.need),fmt(before),fmt(p.allocation),fmt(work),'Finish']);notes.push(p.id+': Need '+fmt(p.need)+' ≤ Work '+fmt(before)+', release '+fmt(p.allocation)+'.')}
    const safe=!remaining.length;return result((safe?'Safe':'Unsafe')+' state'+(request?' · request '+(safe?'granted':'rolled back'):''),['Process','Need','Work before','Release','Work after','Decision'],rows,notes,[['State',safe?'Safe':'Unsafe'],['Safe sequence',safe?seq.join(' → '):'None'],['Initial work',fmt(workStart)],['Final work',fmt(work)]],{intro:prefix+(request&&!safe?'Unsafe tentative allocation: restore original state.':''),detail:{title:'Need = Max − Allocation (evaluated state)',headers:['Process','Allocation','Max','Need'],rows:processes.map(x=>[x.id,fmt(x.allocation),fmt(x.max),fmt(x.need)])}});
  }
  if(kind==='sync'){
    const {capacity,ops}=a;assert(num(capacity,1,20)&&ops.length>0&&ops.length<=80&&ops.every(x=>['P','C'].includes(x)),'Capacity 1–20; use P/C operations (up to 80).');
    let buf=[],next=1,blocked=0;const rows=[],notes=[],states=[];
    ops.forEach((op,i)=>{let before=buf.length,why,ok;if(op==='P'){ok=before<capacity;if(ok){buf.push(next++);why='wait(empty), acquire mutex, insert item, release mutex, signal(full).'}else why='empty = 0: producer blocks before taking mutex.'}else{ok=before>0;if(ok){let x=buf.shift();why='wait(full), acquire mutex, remove item '+x+', release mutex, signal(empty).'}else why='full = 0: consumer blocks before taking mutex.'}if(!ok)blocked++;rows.push([i+1,op==='P'?'Produce':'Consume',ok?'Completed':'Would block',buf.join(', ')||'Empty',capacity-buf.length,buf.length,1]);notes.push(why+(ok?'':' Retry this operation later; the attempted operation makes no state change.'));states.push({buffer:buf.slice(),capacity,ok,op})});
    return result('Bounded buffer · semaphore simulator',['#','Operation','Outcome','Buffer','empty','full','mutex'],rows,notes,[['Items in buffer',buf.length],['Blocked attempts',blocked],['Completed',ops.length-blocked],['Capacity',capacity]],{bufferStates:states,intro:'Each click/attempt represents one whole critical-section operation. Blocked attempts are not queued automatically; append a later P or C to retry.'});
  }
  throw Error('Unknown simulator.');
}
