import {readFileSync,writeFileSync} from 'node:fs';
const path='public/index.html';
let html=readFileSync(path,'utf8');
const data=JSON.parse(readFileSync('audit/numericals/unit2.json','utf8'));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const colors=['#4fd6c8','#f4b860','#b9a2ff','#ff7a93','#c6e66b'];
const figure=(title,body)=>'<figure class="cn-solve-figure cn-u2-figure">'+body+'<figcaption>'+esc(title)+'</figcaption></figure>';
function flow(items){return '<div class="cn-solve-flow">'+items.map((s,i)=>(i?'<span class="cn-solve-arrow" aria-hidden="true">→</span>':'')+'<span class="cn-solve-node">'+esc(s)+'</span>').join('')+'</div>'}
function bars(title,unit,rows){const max=Math.max(...rows.map(r=>r[1]));return figure(title,'<div class="cn-u2-bars">'+rows.map(([name,v],i)=>'<div class="cn-u2-bar"><span>'+esc(name)+'</span><div class="cn-u2-track"><i style="width:'+100*v/max+'%;--u2-c:'+colors[i%colors.length]+'"></i></div><strong>'+esc(Number(v.toFixed(5)))+' '+esc(unit)+'</strong></div>').join('')+'</div>')}
function strip(title,rows,total,unit){return figure(title,'<div class="cn-u2-strip" role="img" aria-label="'+esc(rows.map(r=>r[0]+' '+r[1]+' '+unit).join(', '))+'">'+rows.map(([label,v],i)=>'<div style="flex:'+v+';--u2-c:'+colors[i%colors.length]+'" title="'+esc(label)+' · '+v+' '+esc(unit)+'"></div>').join('')+'</div><div class="cn-u2-legend">'+rows.map(([label,v],i)=>'<span><i style="--u2-c:'+colors[i%colors.length]+'"></i>'+esc(label)+' · '+v+' '+esc(unit)+'</span>').join('')+'</div><small>Total '+total+' '+esc(unit)+' · proportional widths</small>')}
function ladder(title,left,right,events){return figure(title,'<div class="cn-u2-ladder"><div class="cn-u2-endpoints"><strong>'+esc(left)+'</strong><strong>'+esc(right)+'</strong></div>'+events.map(([dir,label])=>'<div class="cn-u2-message '+(dir==='L'?'to-left':'to-right')+'"><span>'+esc(label)+'</span><i aria-hidden="true"></i></div>').join('')+'</div>')}
function packets(title,rows){return figure(title,'<div class="cn-u2-packets">'+rows.map(([label,cells])=>'<div class="cn-u2-packet-row"><strong>'+esc(label)+'</strong><div>'+cells.map(([n,state])=>'<span class="cn-u2-packet '+state+'">'+esc(n)+'</span>').join('')+'</div></div>').join('')+'</div><div class="cn-u2-legend"><span>✓ accepted / retried</span><span>× lost / discarded</span><span>• buffered</span></div>')}
const B=(title,unit,rows)=>()=>bars(title,unit,rows),S=(title,rows,total,unit)=>()=>strip(title,rows,total,unit),L=(title,left,right,events)=>()=>ladder(title,left,right,events),P=(title,rows)=>()=>packets(title,rows);
const visual={
'005':B('Three lookup paths','ms',[['Cold cache',82],['Cached referrals',40],['Full cache hit',4]]),
'006':S('Requests split into hit and miss paths',[['Hits (3 ms each)',75],['Misses (83 ms each)',25]],100,'%'),
'009':B('Distribution-time constraints','s',[['CS server upload',2000],['Peer download',300],['P2P server injection',200],['P2P total upload',750]]),
'010':B('Slowest download dominates both models','s',[['CS server upload',160],['P2P injection',40],['P2P aggregate',106.66667],['Slowest download',400]]),
'011':B('All bounds at the minimum peer rate','s',[['Server injection',300],['Peer download',240],['Aggregate upload',600]]),
'012':S('IPv4 datagram byte layout',[['IP header',20],['UDP header',8],['UDP payload',32]],60,'B'),
'015':()=>strip('IPv4 payload budget',[['IPv4 header',20],['UDP',8],['Data',1472]],1500,'B')+strip('IPv6 payload budget',[['IPv6 header',40],['UDP',8],['Data',1452]],1500,'B'),
'016':()=>strip('Second receive call',[['Delivered',32],['Discarded',18]],50,'B'),
'023':S('Checksum input, including arithmetic padding',[['Pseudo-header',12],['UDP header',8],['Payload',3],['Pad',1]],24,'B'),
'024':S('Stop-and-wait cycle; serialization is almost invisible at this scale',[['Data serialization',0.008],['Forward propagation',15],['ACK return',15]],30.008,'ms'),
'025':S('Three-packet send burst versus first ACK',[['P1',0.008],['P2',0.008],['P3',0.008],['Wait',29.984]],30.008,'ms'),
'027':S('Window of six occupies 384 ms',[['P1',64],['P2',64],['P3',64],['P4',64],['P5',64],['P6',64]],384,'ms'),
'029':S('Complete cycle with ACK serialization',[['Data',4],['Forward propagation',8],['Processing',0.4],['ACK',1.6],['Return propagation',8]],22,'ms'),
'032':P('GBN: packet 3 is discarded after the gap',[['Original',[['0 ✓','ok'],['1 ✓','ok'],['2 ×','bad'],['3 ×','bad']]],['Retry',[['2 ✓','ok'],['3 ✓','ok']]]]),
'033':P('SR: retain later packets until the gap closes',[['Original',[['0 ✓','ok'],['1 ✓','ok'],['2 ×','bad'],['3 •','held'],['4 •','held']]],['Retry',[['2 ✓','ok']]],['Deliver',[['2 ✓','ok'],['3 ✓','ok'],['4 ✓','ok']]]]),
'034':P('All data arrives; later cumulative ACK covers ACK2',[['Data',[['0 ✓','ok'],['1 ✓','ok'],['2 ✓','ok'],['3 ✓','ok'],['4 ✓','ok'],['5 ✓','ok']]],['ACKs',[['0 ✓','ok'],['1 ✓','ok'],['2 ×','bad'],['3 ✓','ok'],['4 ✓','ok'],['5 ✓','ok']]]]),
'035':P('Receiver window stays at base 2 until packet 2 arrives',[['After 3',[['2 ×','bad'],['3 •','held'],['4','empty'],['5','empty']]],['After 4',[['2 ×','bad'],['3 •','held'],['4 •','held'],['5','empty']]],['After 5',[['2 ×','bad'],['3 •','held'],['4 •','held'],['5 •','held']]],['After 2',[['2 ✓','ok'],['3 ✓','ok'],['4 ✓','ok'],['5 ✓','ok']]]]),
'036':P('Three isolated batches; only the last packet of each needs retry',[['Batch 1',[['1 ✓','ok'],['2 ✓','ok'],['3 ✓','ok'],['4 ×','bad'],['4 ✓','ok']]],['Batch 2',[['5 ✓','ok'],['6 ✓','ok'],['7 ✓','ok'],['8 ×','bad'],['8 ✓','ok']]],['Batch 3',[['9 ✓','ok'],['10 ✓','ok'],['11 ✓','ok'],['12 ×','bad'],['12 ✓','ok']]]]),
'037':P('Same original loss, different retry sets',[['GBN original',[['1–4 ✓','ok'],['5 ×','bad'],['6–9 ×','bad'],['10 ×','bad']]],['GBN retry',[['5–10 ✓','ok']]],['SR original',[['1–4 ✓','ok'],['5 ×','bad'],['6–9 •','held'],['10 ×','bad']]],['SR retry',[['5 ✓','ok'],['10 ✓','ok']]]]),
'038':()=>strip('GBN sequence space',[['Sender window',15],['Spare label',1]],16,'labels')+strip('SR sequence space',[['Current window',8],['Other window',8]],16,'labels'),
'040':S('Byte sequence range',[['Bytes 100–124',25]],25,'B'),
'041':P('Cumulative ACK holds at 120 until missing bytes return',[['Arrivals',[['100 ✓','ok'],['120 ×','bad'],['140 •','held'],['160 •','held'],['180 •','held']]],['Retry',[['120 ✓','ok']]],['ACK progression',[['120','held'],['120','held'],['120','held'],['120','held'],['200 ✓','ok']]]]),
'042':L('Telnet echo; independent sequence spaces','Host A','Host B',[['R','Seq 42 · ACK 79 · Len 1'],['L','Seq 79 · ACK 43 · Len 1'],['R','Seq 43 · ACK 80 · Len 0']]),
'043':S('TCP segment byte layout',[['Fixed header',20],['Options/padding',12],['Payload',68]],100,'B'),
'044':S('File segmentation',[['Six full payloads',8688],['Last payload',1312]],10000,'B'),
'045':S('Forty bytes crossing the sequence-number boundary',[['4294967280–4294967295',16],['0–23',24]],40,'B'),
'047':B('Timeout after each successive RTT sample','ms',[['112 ms sample',144],['140 ms sample',158.75],['110 ms sample',158.1875],['90 ms sample 1',171.3125],['90 ms sample 2',177.384765625]]),
'049':B('Raw timeout comparison','ms',[['Course convention',170],['RFC-style convention',175]]),
'050':S('Receive buffer occupancy',[['Unread data',4500],['Free space',3500]],8000,'B'),
'051':S('Effective sender window',[['Outstanding',6],['New allowance',2]],8,'MSS'),
'052':B('Advertised window and path requirement','B',[['Unscaled',65535],['Shift 2 max',262140],['Required BDP',500000],['Shift 3 max',524280]]),
'053':S('Advertised byte range [5000,8000)',[['Outstanding 5000–6199',1200],['Available 6200–7999',1800]],3000,'B'),
'055':S('Buffer after application read',[['Occupied',2596],['Free',1500]],4096,'B'),
'056':L('TCP three-way handshake','Client','Server',[['R','SYN · Seq 1000'],['L','SYN-ACK · Seq 5000 · ACK 1001'],['R','ACK · Seq 1001 · ACK 5001']]),
'057':L('Data plus FIN and the two-way close','Host A','Host B',[['R','Seq 8000 · ACK 9000 · 200 B + FIN'],['L','Seq 9000 · ACK 8201'],['L','FIN · Seq 9000 · ACK 8201'],['R','Seq 8201 · ACK 9001']]),
'058':S('First response latency only',[['TCP setup',80],['Request/response RTT',80],['Response serialization',15]],175,'ms')
};
const css='<style id="cn-unit2-numerics-css">.cn-u2-bars{display:grid;gap:10px}.cn-u2-bar{display:grid;grid-template-columns:minmax(100px,1fr) minmax(85px,2fr) minmax(75px,auto);gap:12px;align-items:center;font-size:13px}.cn-u2-track{height:20px;background:var(--panel2);border:1px solid var(--line);border-radius:5px;overflow:hidden}.cn-u2-track i,.cn-u2-strip>div{display:block;height:100%;background:color-mix(in srgb,var(--u2-c) 40%,var(--panel));border:1px solid var(--u2-c);min-width:0}.cn-u2-strip{display:flex;height:32px;border-radius:7px;overflow:hidden;outline:1px solid var(--line)}.cn-u2-legend{display:flex;flex-wrap:wrap;gap:8px 16px;margin-top:12px;font-size:13px;color:var(--ink2)}.cn-u2-legend span{display:inline-flex;align-items:center;gap:6px}.cn-u2-legend i{width:12px;height:12px;border-radius:3px;background:color-mix(in srgb,var(--u2-c) 40%,var(--panel));border:1px solid var(--u2-c)}.cn-u2-ladder{position:relative;max-width:680px;margin:auto;padding-bottom:12px}.cn-u2-endpoints{display:flex;justify-content:space-between;border-bottom:1px solid var(--line);padding:5px}.cn-u2-message{display:flex;flex-direction:column;align-items:center;margin:14px 4%;border-left:2px solid var(--line);border-right:2px solid var(--line);padding:6px 12px 12px;text-align:center;font-size:14px}.cn-u2-message i{width:100%;height:2px;background:var(--teal);position:relative;margin-top:6px}.cn-u2-message i:after{content:"";position:absolute;right:0;top:-4px;border-left:8px solid var(--teal);border-top:5px solid transparent;border-bottom:5px solid transparent}.cn-u2-message.to-left i:after{right:auto;left:0;transform:rotate(180deg)}.cn-u2-packet-row{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:9px 0}.cn-u2-packet-row>strong{min-width:110px;font-size:13px}.cn-u2-packet-row>div{display:flex;gap:5px;flex-wrap:wrap}.cn-u2-packet{padding:6px 9px;border:1px solid var(--line);border-radius:5px;font:600 13px var(--mono);background:var(--panel2)}.cn-u2-packet.ok{border-color:var(--teal);background:rgba(79,214,200,.14)}.cn-u2-packet.bad{border-color:var(--rose);background:rgba(255,122,147,.14)}.cn-u2-packet.held{border-color:var(--amber);background:rgba(244,184,96,.14)}.cn-light .cn-u2-packet.ok{background:#dceee2;border-color:#477d62}.cn-light .cn-u2-packet.bad{background:#f3dce2;border-color:#a36b75}.cn-light .cn-u2-packet.held{background:#f4e8cf;border-color:#9c7841}.cn-light .cn-u2-track i,.cn-light .cn-u2-strip>div,.cn-light .cn-u2-legend i{background:color-mix(in srgb,var(--u2-c) 27%,#fffdf7)}@media(max-width:600px){.cn-u2-bar{grid-template-columns:1fr 1fr;gap:4px}.cn-u2-bar .cn-u2-track{grid-column:1/-1;grid-row:auto}.cn-u2-bar strong{text-align:right}}</style>';
if(html.includes('id="cn-unit2-numerics-css"'))throw Error('Already applied');
html=html.replace('</head>',()=>css+'</head>');
let count=0;const seen=new Set();
html=html.replace(/<article class="prob cn-num"[^>]*id="CN2NUM(\d{3})"[^>]*>[\s\S]*?<\/article>/g,(a,id)=>{
 const d=data[id];if(!d||seen.has(id)||!d.rows.length||!d.flow.length)throw Error('Missing Unit 2 '+id);seen.add(id);
 const old=a.match(/<ol class="steps">[\s\S]*?<\/ol>/);if(!old)throw Error('Missing original workings '+id);
 a=a.replace(/<figure[^>]*class="num-diagram"[^>]*>[\s\S]*?<\/figure>/g,'');
 const diagram=visual[id]?visual[id]():figure('Conceptual trace · not to scale',flow(d.flow));
 const table='<div class="tw cn-solve-table"><table><thead><tr><th scope="col">Quantity / event</th><th scope="col">Working / result</th></tr></thead><tbody>'+d.rows.map(([k,v])=>'<tr><th scope="row">'+esc(k)+'</th><td>'+esc(v)+'</td></tr>').join('')+'</tbody></table></div>';
 const block='<div class="cn-solve-v2 cn-u2-worked"><h4>Understand the problem</h4><p>'+esc(d.intro)+'</p><h4>Trace the situation</h4>'+diagram+'<h4>Work through the calculation</h4>'+table+'<p>'+esc(d.end)+'</p></div>';
 a=a.replace(old[0],()=>block).replace('<div class="sh">Complete worked solution</div>','<div class="sh">Worked solution · reasoning and visual trace</div>');
 count++;return a;
});
if(count!==58||Object.keys(data).length!==58||seen.size!==58)throw Error('Unit 2 coverage mismatch '+count);
if((html.match(/class="prob cn-num"/g)||[]).length!==302||(html.match(/class="cn-solve-v2"/g)||[]).length!==66||(html.match(/class="cn-solve-v2 cn-u2-worked"/g)||[]).length!==58)throw Error('Numerical regression');
writeFileSync(path,html);
console.log('Unit 2 numericals: '+count+' rewritten solutions, '+Object.keys(visual).length+' specialized visual traces, '+(count-Object.keys(visual).length)+' conceptual flows, '+count+' calculation tables. Unit 1 and all 302 numerical cards preserved.');
