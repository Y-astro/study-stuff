// Run after node build.mjs. Uses the actual built Exam Centre data and UI allocation
// functions, with no DOM or third-party dependency.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
const html=readFileSync('public/index.html','utf8');
const ui=readFileSync('exam/ui.js','utf8');
const script=html.match(/<script id="cn-exam-script">\(function\(\)\{const DATA=([\s\S]*?);\n'use strict';/);
assert(script,'built Exam Centre data');
const D=JSON.parse(script[1]), Q=new Map(D.bank.map(q=>[q.id,q]));
const fns=ui.slice(ui.indexOf('function shuffled('),ui.indexOf('const total='));
const allocate=runInNewContext(fns+'\npaperIds',{D,Q,Math});
for(let i=0;i<1000;i++){
 const ids=allocate('current');
 assert.equal(new Set(ids).size,ids.length);
 const marks=[0,0,0,0];
 for(const id of ids){const q=Q.get(id);assert(q&&!q.codeRequired&&!q.missingFigure);marks[q.unit-1]+=q.marks}
 assert.deepEqual(marks,[25,25,25,25]);
}
for(const p of D.papers)assert.equal(allocate(p.id).reduce((n,id)=>n+Q.get(id).marks,0),100);
assert.equal(D.bank.filter(q=>q.codeRequired).length,2);
assert.equal((html.match(/class="prob cn-num"/g)||[]).length,302);
assert.equal((html.match(/class="pq-question"/g)||[]).length,173);
assert.equal((html.match(/class="cn-recall"/g)||[]).length,140);
for(const id of ['CN2L13','CN2L14','CN2NUM037','CN4L13','CN4NUM072','CN3L05','CN1L06']){
 assert(html.includes('id="'+id+'"'),id+' missing');
}
for(const x of ['Current ESA · 100 marks / 4 × 25','Exact lecture numerical · GBN versus SR','Header protection','ARP TTL / expiry','ESA prescribed average-delay estimate','Current ESA · 4 × 25, no code','Historical code-writing requirement excluded'])assert(html.includes(x),x);
console.log('ESA regression: 1,000 randomized current mocks each 25+25+25+25, no code/missing-figure questions; 11 archival papers still 100 marks; original inventories and correction markers retained.');
