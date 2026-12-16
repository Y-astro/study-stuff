import {readFileSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {labs} from './engine-a.mjs';
import './engine-b.mjs';
import './engine-c.mjs';
const path='public/index.html';let html=readFileSync(path,'utf8');
const one=(a,b)=>{if(html.split(a).length!==2)throw Error('Playground anchor changed: '+a.slice(0,100));html=html.replace(a,()=>b)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ids=new Set(labs.map(l=>l.id));
if(ids.size!==labs.length||labs.length<30)throw Error('Lab registry regression');
let presetCount=0;
for(const l of labs){
 const defaults=Object.fromEntries(l.fields.map(d=>[d.k,d.v]));
 if(!html.includes('id="CN'+l.unit+'L'+String(l.lesson).padStart(2,'0')+'"'))throw Error('Missing theory target '+l.id);
 for(const [name,override] of [['Default',{}],...l.presets]){
  const m=l.run({...defaults,...override});if(!m.metrics.length||!m.steps.length||!m.visual)throw Error('Empty lab result '+l.id+' '+name);JSON.stringify(m);presetCount++;
 }
}
const by=id=>labs.find(l=>l.id===id);
const assert=(condition,label)=>{if(!condition)throw Error('Playground regression: '+label)};
const run=(id,overrides={})=>by(id).run({...Object.fromEntries(by(id).fields.map(d=>[d.k,d.v])),...overrides});
assert(run('arq',{protocol:'Go-Back-N',packets:10,window:10,seqBits:5,lossModel:'Every Nth transmission',lossEvery:5}).metrics[0][1]===18,'ESA GBN every fifth attempt');
assert(run('arq',{protocol:'Selective Repeat',packets:10,window:10,seqBits:5,lossModel:'Every Nth transmission',lossEvery:5}).metrics[0][1]===12,'ESA SR every fifth attempt');
assert(run('arq',{protocol:'Go-Back-N',packets:10,window:10,seqBits:5,lossModel:'First attempts only',loss:'4 9'}).metrics[0][1]===16,'GBN original-only variant');
assert(Math.abs(parseFloat(run('queue',{rate:1.8,bits:7300,arrival:76}).metrics[1][1])-1.8069)<.002,'ESA queue estimate');
assert(run('path',{rates:'10 10 10',distances:'0 0 0',bits:10000,packets:3}).metrics[1][1]==='5 ms','equal-link pipeline');
assert(run('link').metrics[2][1]==='100,000 bits','link BDP');
assert(run('crc',{data:'1101',generator:'101',flips:''}).metrics[0][1]==='10','CRC correction');
assert(run('checksum',{words:'FFFF FFFF 1234'}).metrics[0][1]==='0xEDCB','checksum carry');
assert(run('fragment').rows.filter(r=>r[0]===2).length===8,'IPv4 re-fragmentation');
assert(run('subnet',{cidr:'123.56.77.32/29',children:1}).metrics[2][1]==='123.56.77.39','subnet broadcast');
assert(run('vlsm',{mode:'Exact aggregation'}).rows[0][0]==='200.10.4.0/22','exact CIDR aggregation');
assert(run('dijkstra').secondary.rows.find(r=>r[0]==='z')[1]==='4','Dijkstra distance');
assert(run('dv').rows.at(-1).at(-1)==='4','distance vector convergence');
assert(run('parity',{flips:'1,1 1,3 3,1 3,3'}).metrics[2][1]==='None','four-corner parity');
assert(run('ethernet').metrics[2][1]==='81.25%','unequal backoff windows');
assert(run('frame').metrics[3][1]===4,'switch tree port count');
assert(run('ipv6').metrics[1][1]==='2001:db8:acad::/48','IPv6 mask');
assert(run('wifi').metrics[1][1]==='9.9 Mb/s','wireless goodput');
assert(run('journey').metrics[1][1]==='474 ms','cold web timing');
assert(run('handshake').metrics[1][1]===1502,'TCP sequence');
assert(run('sdn').rows[0][4]==='drop','SDN priority');
assert(run('natflow').rows[1][2]==='138.76.29.7:5002','NAT port translation');
const fragment='<div class="pg-shell" id="pg-shell"><div class="pg-kicker" id="pg-count"></div><div class="pg-filter"><button type="button" class="pg-btn" data-pg-unit="all" aria-pressed="true">All units</button>'+[1,2,3,4].map(u=>'<button type="button" class="pg-btn" data-pg-unit="'+u+'" aria-pressed="false">Unit '+u+'</button>').join('')+'<input id="pg-search" type="search" placeholder="Find a simulator…" aria-label="Search labs"><span class="pg-status" id="pg-filter-count"></span></div><div class="pg-catalog" id="pg-catalog" aria-label="Available simulations"></div><div class="pg-workspace"><div class="pg-panel"><div id="pg-lab-tag" class="pg-kicker"></div><h2 id="pg-lab-title"></h2><p id="pg-lab-desc"></p><div class="pg-context" id="pg-context" hidden></div><div class="pg-actions"><a id="pg-theory" href="#learn">Theory →</a><a id="pg-formula" href="#formulas">Formulas →</a></div><h3>Experiment inputs</h3><label class="pg-field"><span>Example preset</span><select id="pg-preset"></select></label><div class="pg-fields" id="pg-fields"></div><div class="pg-actions"><button type="button" class="pg-btn pg-primary" id="pg-run">Run simulation</button><button type="button" class="pg-btn" id="pg-reset">Reset inputs</button><label><input type="checkbox" id="pg-live" checked> Live update</label></div><div class="pg-status" id="pg-status" aria-live="polite"></div></div><div class="pg-panel"><div class="pg-kicker">Computed results · trace and reasoning</div><div class="pg-error" id="pg-error" role="alert" hidden></div><div id="pg-output"><div class="pg-metrics" id="pg-metrics"></div><div class="pg-actions"><button type="button" class="pg-btn" id="pg-pin">Pin current result</button><button type="button" class="pg-btn" id="pg-clear" hidden>Clear baseline</button><button type="button" class="pg-btn" id="pg-copy">Copy calculation</button><button type="button" class="pg-btn" id="pg-download">Download trace</button></div><div id="pg-compare-result"></div><h3>Simulation trace</h3><div class="pg-controls"><button type="button" class="pg-btn" id="pg-first" aria-label="First step">|‹</button><button type="button" class="pg-btn" id="pg-prev" aria-label="Previous step">‹ Back</button><button type="button" class="pg-btn pg-primary" id="pg-play">Play</button><button type="button" class="pg-btn" id="pg-next">Next ›</button><button type="button" class="pg-btn" id="pg-last" aria-label="Last step">›|</button><select id="pg-speed" aria-label="Playback speed"><option value="1400">0.5× speed</option><option value="700" selected>1× speed</option><option value="350">2× speed</option><option value="150">Fast</option></select></div><div class="pg-seek"><input type="range" id="pg-seek" min="0" max="1" value="0" aria-label="Trace position"><span id="pg-step-count"></span></div><p class="pg-reason" id="pg-reason"></p><div class="pg-visual" id="pg-visual"></div><details id="pg-trace" open><summary>Calculation table / full results</summary><div id="pg-table"></div></details><details id="pg-workings"><summary>All calculation steps</summary><ol id="pg-steps" class="pg-steps"></ol></details><p class="pg-note" id="pg-note"></p></div></div></div></div>';
one('<p>Reserved for interactive network simulations and a dynamic numerical assistant.</p></div></div></section>','<p>Change the given values, run network experiments and inspect the reasoning. Use the lab beside your numericals to explore what changes when the inputs change.</p></div>'+fragment+'</div></section>');
const families=[
['Transmission & propagation','link'],['Queueing & congestion','queue'],['Multi-hop delay & pipelining','path'],['Circuit & packet switching','circuit'],['Throughput & bandwidth-delay product','link'],['Encapsulation & overhead','overhead'],['HTTP timing','http'],['HTTP messages & TLS','http'],['Web caching','cache'],
['DNS & application protocols','dns'],['P2P distribution','p2p'],['Ports, sockets & UDP length','ports'],['UDP checksum','checksum'],['Stop-and-wait & pipelining','arq'],['Go-Back-N & Selective Repeat','arq'],['TCP headers & sequence numbers','tcp'],['TCP RTT & timeout','rtt'],['TCP flow control','tcp'],['TCP connection management','handshake'],
['Congestion control & TCP windows','congestion'],['Tahoe, Reno & recovery traces','congestion'],['CUBIC, AIMD & QUIC timing','cubic'],['Forwarding & router capacity','fabric'],['IPv4 headers & fragmentation','fragment'],['IPv4 addressing & subnet masks','subnet'],['FLSM, VLSM & aggregation','vlsm'],['NAT & port translation','nat'],['SDN, OpenFlow & P4','sdn'],['Data center, Clos & fat-tree','datacenter'],['Multicast distribution','multicast'],
['DHCP, ICMP & traceroute','dhcp'],['IPv6 addressing & prefixes','ipv6'],['IPv6 packets & transition','ipv6'],['Link-state routing (Dijkstra)','dijkstra'],['Distance-vector routing (Bellman-Ford)','dv'],['Parity & error correction','parity'],['Internet checksum','checksum'],['CRC & polynomial division','crc'],['CSMA/CD & multiple access','ethernet'],['ARP & Ethernet switching','switch'],['VLANs & integrated web timing','frame'],['Physical layer & WLAN','signals']];
const map=new Map(families);let linked=0;
html=html.replace(/<article class="prob cn-num"[^>]*id="(CN[1-4]NUM\d{3})"[^>]*>[\s\S]*?<\/article>/g,(card,id)=>{
 const family=card.match(/data-family="([^"]+)"/)?.[1].replace(/&amp;/g,'&');let lab=map.get(family);if(!ids.has(lab))throw Error('Unmapped numerical family '+family);
 const header=card.match(/<header\b[\s\S]*?<\/header>/)?.[0]||'';const q=header.toLowerCase();
 if(family==='Forwarding & router capacity'&&/prefix|forwarding table/.test(q))lab='forward';
 if(family==='CUBIC, AIMD & QUIC timing'&&/quic|tls/.test(q))lab='http';
 if(family==='IPv6 packets & transition'&&/fragment/.test(q))lab='fragment';
 if(family==='Physical layer & WLAN'&&/wi.fi|channel scan|wlan|wireless/.test(q))lab='wifi';
 if(family==='VLANs & integrated web timing'&&/web|http/.test(q))lab='journey';
 if(family==='NAT & port translation'&&/mapping|translation|tuple/.test(q)&&!/capacity|ports needed|number of/.test(q))lab='natflow';
 if(family==='ARP & Ethernet switching'&&/arp|subnet/.test(q))lab='journey';
 if(family==='SDN, OpenFlow & P4'&&/counter|throughput|rate/.test(q))lab='nat';
 if(family==='VLANs & integrated web timing'&&/forward|broadcast|trunk/.test(q))lab='switch';
 if(family==='ARP & Ethernet switching'&&/frame|port count|throughput|switches/.test(q))lab='frame';
 const anchor=card.indexOf('</header>');if(anchor<0)throw Error('Missing problem header '+id);linked++;const link='<div class="cn-pg-link-wrap"><a class="cn-pg-link" href="#playground" data-go="playground" data-pg-open="'+lab+'" data-pg-question="'+id+'">Open related simulator ↗</a></div>';
 return card.slice(0,anchor+9)+link+card.slice(anchor+9);
});
if(linked!==302)throw Error('Numerical links '+linked);
// Add an OS-style home entry; use fresh SVG identifiers when cloning.
const start=html.indexOf('<button class="card" data-go="formulas"'),end=html.indexOf('</button>',start)+9;
if(start<0||end<9)throw Error('Home formulas card absent');
let homeCard=html.slice(start,end).replace('data-go="formulas"','data-go="playground"').replaceAll('glilac','gcnpg').replaceAll('slilac','scnpg').replaceAll('plilac','pcnpg').replaceAll('#b9a2ff','#4fd6c8').replaceAll('185,162,255','79,214,200').replace('#26184a','#163837').replace('#4b3591,#150d2b','#286e78,#151525').replace('LINER NOTES · CN ·','PLAYGROUND · CN ·').replace(/\d+ formula cards/,labs.length+' interactive labs').replace('>04<','>05<').replace('Liner notes','Interactive lab').replace('Formula sheet','Network Playground').replace('Offline formulas with assumptions and links to theory.','Simulate networks, change numerical inputs and compare outcomes.');
html=html.slice(0,end)+homeCard+html.slice(end);
const style=readFileSync('playground/style.css','utf8');
one('</head>','<style id="cn-playground-css">'+style+'</style></head>');
const sourceA=readFileSync('playground/engine-a.mjs','utf8').replace(/^export /gm,'');
const sourceBC=['engine-b.mjs','engine-c.mjs'].map(file=>'{\n'+readFileSync('playground/'+file,'utf8').replace(/^import .*;\n/gm,'')+'\n}').join('\n');
const js='(function(){\n'+sourceA+'\n'+sourceBC+'\n'+readFileSync('playground/ui.js','utf8')+'\n})();';
new Script(js);
one('</body>','<script id="cn-playground-script">'+js+'</script></body>');
writeFileSync(path,html);
console.log('CN Playground: '+labs.length+' working labs; '+presetCount+' defaults/presets executed; 22 numerical assertions passed; '+linked+' linked numerical cards; client JS syntax verified.');
