import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const r=JSON.parse(fs.readFileSync('dist/process-registry.json','utf8'));
assert.equal(r.length,9);
assert.deepEqual(r.map(x=>x.sessionId),['MG-01','MG-02','MG-03','MG-04','MG-05','MG-06','MG-08','MG-09','MG-10']);
for(const g of r){
 const html=fs.readFileSync('dist/'+g.url,'utf8');
 assert(html.includes(g.sessionId));assert(html.includes(g.name));assert(!html.includes('__CORE__'));assert(!html.includes('__GAME__'));
 assert(!/<script[^>]*src\s*=/i.test(html),'standalone script required');
 assert(!/<link[^>]*rel=["']stylesheet/i.test(html),'standalone style required');
 const js=html.match(/<script>([\s\S]+)<\/script>/)[1];new vm.Script(js);assert(js.includes('mythicforge:processresult'));assert(!js.includes('localStorage'));assert(!js.includes('sessionStorage'));
 assert(fs.readFileSync('dist/index.html','utf8').includes('href="'+g.url+'"'));
}
console.log('9 independent HTML scripts parse; routes, registry, result contract, no shared save state passed.');
