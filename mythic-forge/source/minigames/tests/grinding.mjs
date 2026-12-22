import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const globals={clamp:(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),mean:a=>a.reduce((x,y)=>x+y,0)/a.length};
vm.createContext(globals);
vm.runInContext(fs.readFileSync('src/games/grinding.js','utf8')+';Object.assign(globalThis,{g:GAME,grindZone,grindCenter,grindStep,grindScore});',globals);
const {g,grindZone,grindCenter,grindStep,grindScore}=globals;
const s=g.reset();assert(grindScore(s,g)<100);
for(let i=0;i<5;i++){
 assert.equal(grindZone(grindCenter(i)),i);
 s.pos=grindCenter(i);s.holding=true;
 grindStep(s,g,(77-s.values[i])/g.wearRate);
 assert(Math.abs(s.values[i]-77)<1e-8);
 s.holding=false;grindStep(s,g,3);assert.equal(s.heat,0);
}
assert.equal(grindScore(s,g),100);assert(s.peak<g.heatLimit);assert.equal(s.overheat,0);
for(const p of [{x:40,y:90},{x:160,y:20},{x:270,y:90},{x:160,y:130}])assert.equal(grindZone(p),-1);
s.holding=true;s.pos={x:20,y:20};s.heat=30;grindStep(s,g,.5);assert.equal(s.heat,14);assert(s.values.every(v=>Math.abs(v-77)<1e-8));
s.pos=grindCenter(1);grindStep(s,g,10);assert.equal(s.values[1],100);assert.equal(s.heat,100);assert(s.overheat>0);assert(grindScore(s,g)<100);
s.values.fill(77);assert(grindScore(s,g)<100);
console.log('Grinding: separate zones, cooling, perfect targets, excess work, overheat accumulation passed.');
